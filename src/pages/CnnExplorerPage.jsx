import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Hash, Info } from 'lucide-react';
import StageExplorerControls from '../components/StageExplorerControls';
import CompactStagePanel from '../components/CompactStagePanel';
import {
  SAMPLE_PATCH_6X6,
  CNN_KERNELS,
  CNN_STAGES,
  convolveValid,
  applyRelu,
  maxPool2x2,
} from '../data/cnnExplorerData';
import {
  StageInputView,
  StageConvolutionView,
  StageReluView,
  StagePoolingView,
  StageHierarchyView,
  StageOutputsView,
} from '../components/cnn/CnnStageVisuals';

const CNN_STAGE_IO = {
  input: {
    shortLabel: 'Input Image',
    input: 'Laparoscopic Frame (0–255)',
    output: 'RGB Tensor (640 × 640 × 3)',
    keyDetail: 'Metallic surgical shafts have balanced R/G/B intensities compared to red vascular tissue.',
    caption: ['640 × 640 × 3 RGB surgical image and sampled 6 × 6 patch.', 'Click R, G, B, or Luminance to see raw pixel intensities.'],
  },
  convolution: {
    shortLabel: 'Convolution',
    input: '6 × 6 Pixel Patch',
    output: '4 × 4 Feature Map',
    keyDetail: 'Fixed edge filters shown here are educational examples; real CNNs learn weights from training data.',
    caption: ['Sliding 3 × 3 kernel multiplying and summing overlapping pixels.', 'Switch filters or click any cell in the 4 × 4 map to inspect that step.'],
  },
  relu: {
    shortLabel: 'ReLU Activation',
    fullTerm: 'ReLU — Rectified Linear Unit (max(0, x))',
    input: 'Raw 4 × 4 Feature Map',
    output: 'Non-Negative 4 × 4 Map',
    keyDetail: 'ReLU introduces non-linearity; modern YOLO layers typically use its smooth relative SiLU.',
    caption: ['Comparison between raw signed responses and rectified activations.', 'All negative edge responses clamp cleanly to 0.'],
  },
  pooling: {
    shortLabel: 'Max Pooling',
    input: '4 × 4 Activation Map',
    output: '2 × 2 Pooled Map (Stride 2)',
    keyDetail: 'Keeps only the peak value per 2 × 2 window while cutting spatial coordinates by 75%.',
    caption: ['Non-overlapping 2 × 2 quadrants scanning the rectified grid.', 'Strongest edge peaks survive downsampling; weaker noise is dropped.'],
  },
  hierarchy: {
    shortLabel: 'Hierarchy',
    input: 'Low-Level Edge Maps',
    output: 'Semantic Tool Part Maps',
    keyDetail: 'Stacking layers widens the receptive field from edges to tool jaws and handles.',
    caption: ['Conceptual progression from Layer 1 edges to Layer 4+ structures.', 'Click any layer card to inspect what visual patterns emerge.'],
  },
  outputs: {
    shortLabel: 'Output Maps',
    input: 'Multi-Channel Tensor (C × H × W)',
    output: 'Input to Detector Head',
    keyDetail: 'Classification uses all feature channels together—no single filter detects one named instrument alone.',
    caption: ['Parallel feature channels paired with surgical tool cues.', 'Distinguishes this educational CNN from YOLOv8, YOLO11, and RT-DETR.'],
  },
};

export default function CnnExplorerPage() {
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);

  const [activeChannel, setActiveChannel] = useState('GRAY');
  const [kernelId, setKernelId] = useState('vertical');
  const [kernelStep, setKernelStep] = useState(0);
  const [reluProgress, setReluProgress] = useState(16);
  const [reluReplayTick, setReluReplayTick] = useState(false);
  const [poolStep, setPoolStep] = useState(0);
  const [hierarchyIndex, setHierarchyIndex] = useState(0);

  const convResult = useMemo(
    () => convolveValid(SAMPLE_PATCH_6X6, CNN_KERNELS[kernelId].weights),
    [kernelId]
  );
  const reluMap = useMemo(() => applyRelu(convResult.output), [convResult]);
  const poolResult = useMemo(() => maxPool2x2(reluMap), [reluMap]);

  const currentStage = CNN_STAGES[stageIndex];
  const ioMeta = CNN_STAGE_IO[currentStage.id];

  const stagesMeta = useMemo(
    () => CNN_STAGES.map((st) => ({ id: st.id, shortLabel: CNN_STAGE_IO[st.id].shortLabel })),
    []
  );

  // Clean playback loop across stages
  useEffect(() => {
    if (!isPlaying) return undefined;

    let delay = 2000;
    if (stageIndex === 1) delay = 520;
    else if (stageIndex === 2) delay = 160;
    else if (stageIndex === 3) delay = 780;
    else if (stageIndex === 4) delay = 1100;

    const timer = setTimeout(() => {
      if (stageIndex === 0) {
        setKernelStep(0);
        setStageIndex(1);
        return;
      }
      if (stageIndex === 1) {
        if (kernelStep < 15) setKernelStep((k) => k + 1);
        else {
          setReluProgress(0);
          setStageIndex(2);
        }
        return;
      }
      if (stageIndex === 2) {
        if (reluProgress < 16) setReluProgress((p) => p + 1);
        else {
          setPoolStep(0);
          setStageIndex(3);
        }
        return;
      }
      if (stageIndex === 3) {
        if (poolStep < 3) setPoolStep((p) => p + 1);
        else {
          setHierarchyIndex(0);
          setStageIndex(4);
        }
        return;
      }
      if (stageIndex === 4) {
        if (hierarchyIndex < 3) setHierarchyIndex((h) => h + 1);
        else setStageIndex(5);
        return;
      }
      setIsPlaying(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, stageIndex, kernelStep, reluProgress, poolStep, hierarchyIndex]);

  useEffect(() => {
    if (!reluReplayTick) return undefined;
    if (reluProgress >= 16) {
      setReluReplayTick(false);
      return undefined;
    }
    const t = setTimeout(() => setReluProgress((p) => p + 1), 120);
    return () => clearTimeout(t);
  }, [reluReplayTick, reluProgress]);

  const goToStage = (idx) => {
    const clamped = Math.max(0, Math.min(CNN_STAGES.length - 1, idx));
    setIsPlaying(false);
    setReluReplayTick(false);
    setStageIndex(clamped);
    if (clamped === 1 && kernelStep > 15) setKernelStep(0);
    if (clamped === 2) setReluProgress(16);
    if (clamped === 3 && poolStep > 3) setPoolStep(0);
  };

  const handleTogglePlay = () => {
    if (!isPlaying) {
      if (stageIndex === 5) {
        setStageIndex(0);
        setKernelStep(0);
        setPoolStep(0);
        setHierarchyIndex(0);
      } else if (stageIndex === 2 && reluProgress >= 16) {
        setReluProgress(0);
      }
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const playControl = (
    <button
      type="button"
      onClick={handleTogglePlay}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
        isPlaying
          ? 'bg-orange-500/20 border-orange-500/50 text-orange-200 hover:bg-orange-500/30'
          : 'bg-[#10192B] border-[#2C426B] text-emerald-300 hover:border-emerald-400'
      }`}
    >
      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      {isPlaying ? 'Pause' : 'Play'}
    </button>
  );

  const numbersToggle = (
    <button
      type="button"
      onClick={() => setShowNumbers((v) => !v)}
      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono border transition-colors ${
        showNumbers
          ? 'bg-slate-800 border-cyan-500/40 text-cyan-200'
          : 'bg-[#060A13] border-[#1E2D4A] text-slate-400 hover:text-slate-200'
      }`}
    >
      <Hash className="w-3.5 h-3.5" />
      {showNumbers ? 'Numbers On' : 'Numbers Off'}
    </button>
  );

  return (
    <div className="space-y-4">
      <StageExplorerControls
        title="Interactive CNN: From Pixels to Features"
        subtitle="Simplified educational CNN demonstration showing how pixels become hierarchical feature maps (distinct from YOLO11 and RT-DETR)."
        badgeText="EDUCATIONAL CNN · ILLUSTRATIVE"
        badgeTone="emerald"
        stages={stagesMeta}
        stageIndex={stageIndex}
        onSelectStageIndex={goToStage}
        onPrev={() => goToStage(stageIndex - 1)}
        onNext={() => goToStage(stageIndex + 1)}
        rightControls={playControl}
        extraControls={numbersToggle}
      />

      {/* Main Visual Stage + Compact Explanation */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 lab-panel p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-3">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                Stage {currentStage.stepNumber} of {CNN_STAGES.length}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100">{currentStage.title}</h2>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE MATH
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {stageIndex === 0 && (
                <StageInputView
                  showNumbers={showNumbers}
                  activeChannel={activeChannel}
                  onSelectChannel={setActiveChannel}
                />
              )}
              {stageIndex === 1 && (
                <StageConvolutionView
                  kernelId={kernelId}
                  onSelectKernel={(id) => {
                    setKernelId(id);
                    setKernelStep(0);
                  }}
                  kernelStep={kernelStep}
                  onSelectKernelStep={(idx) => {
                    setIsPlaying(false);
                    setKernelStep(idx);
                  }}
                  convResult={convResult}
                  showNumbers={showNumbers}
                  onManualStep={() => {
                    setIsPlaying(false);
                    setKernelStep((k) => (k + 1) % 16);
                  }}
                />
              )}
              {stageIndex === 2 && (
                <StageReluView
                  rawMap={convResult.output}
                  reluMap={reluMap}
                  reluProgress={reluProgress}
                  showNumbers={showNumbers}
                  onToggleReluSweep={() => {
                    setIsPlaying(false);
                    if (reluProgress >= 16) {
                      setReluProgress(0);
                      setReluReplayTick(true);
                    } else {
                      setReluReplayTick(false);
                      setReluProgress(16);
                    }
                  }}
                />
              )}
              {stageIndex === 3 && (
                <StagePoolingView
                  reluMap={reluMap}
                  poolResult={poolResult}
                  poolStep={poolStep}
                  onSelectPoolStep={(idx) => {
                    setIsPlaying(false);
                    setPoolStep(idx);
                  }}
                  showNumbers={showNumbers}
                  onManualPoolStep={() => {
                    setIsPlaying(false);
                    setPoolStep((p) => (p + 1) % 4);
                  }}
                />
              )}
              {stageIndex === 4 && (
                <StageHierarchyView
                  activeLayerIndex={hierarchyIndex}
                  onSelectLayer={(idx) => {
                    setIsPlaying(false);
                    setHierarchyIndex(idx);
                  }}
                />
              )}
              {stageIndex === 5 && <StageOutputsView />}
            </motion.div>
          </AnimatePresence>

          {/* Compact Visual Guidance Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-[#060A13] p-2.5 rounded border border-[#1E2D4A]">
            <div>
              <span className="font-mono text-[10px] text-cyan-400 uppercase block">What you see</span>
              <span className="text-slate-300">{ioMeta.caption[0]}</span>
            </div>
            <div>
              <span className="font-mono text-[10px] text-emerald-400 uppercase block">Interaction</span>
              <span className="text-slate-300">{ioMeta.caption[1]}</span>
            </div>
          </div>
        </div>

        {/* Right Compact Stage Explanation + Educational Note */}
        <div className="xl:col-span-4 xl:sticky xl:top-20 space-y-3">
          <CompactStagePanel
            stageNumber={stageIndex + 1}
            totalStages={CNN_STAGES.length}
            componentName={currentStage.title}
            fullTerm={ioMeta.fullTerm}
            purpose={currentStage.shortExplanation}
            inputLabel={ioMeta.input}
            outputLabel={ioMeta.output}
            keyDetail={ioMeta.keyDetail}
            technicalDetail={{
              equation: currentStage.tensorSummary,
              note: currentStage.detailedExplanation.howItWorks.join(' '),
            }}
            accent="emerald"
            statusLabel="ILLUSTRATIVE"
          />

          <div className="lab-panel p-3.5 flex items-start gap-2 text-[11px] text-slate-400">
            <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-200">Educational Baseline:</strong> This simplified CNN teaches core pixel operations; YOLOv8 (`C2f`), YOLO11 (`C3k2`, `C2PSA`), and RT-DETR (`AIFI`, Transformer Decoder) use multi-scale production blocks.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
