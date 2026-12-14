import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  StepForward,
  Gauge,
  Hash,
  BookOpen,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  SAMPLE_PATCH_6X6,
  CNN_KERNELS,
  CNN_STAGES,
  ARCHITECTURE_DISTINCTIONS,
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

const SPEEDS = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
];

export default function CnnExplorerPage() {
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [stepByStep, setStepByStep] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showNumbers, setShowNumbers] = useState(true);
  const [showExplanations, setShowExplanations] = useState(true);
  const [explanationDetail, setExplanationDetail] = useState('short'); // 'short' | 'detailed'

  // Stage-specific interactive state
  const [activeChannel, setActiveChannel] = useState('GRAY');
  const [kernelId, setKernelId] = useState('vertical');
  const [kernelStep, setKernelStep] = useState(0);
  const [reluProgress, setReluProgress] = useState(16);
  const [reluReplayTick, setReluReplayTick] = useState(false);
  const [poolStep, setPoolStep] = useState(0);
  const [hierarchyIndex, setHierarchyIndex] = useState(0);

  // Deterministic math outputs synced with selected kernel
  const convResult = useMemo(
    () => convolveValid(SAMPLE_PATCH_6X6, CNN_KERNELS[kernelId].weights),
    [kernelId]
  );
  const reluMap = useMemo(() => applyRelu(convResult.output), [convResult]);
  const poolResult = useMemo(() => maxPool2x2(reluMap), [reluMap]);

  const currentStage = CNN_STAGES[stageIndex];

  // Auto-play progression loop (never runs if paused)
  useEffect(() => {
    if (!isPlaying) return undefined;

    let delay = 2200 / speed;
    if (stageIndex === 1) delay = 620 / speed;
    else if (stageIndex === 2) delay = 180 / speed;
    else if (stageIndex === 3) delay = 850 / speed;
    else if (stageIndex === 4) delay = 1200 / speed;

    const timer = setTimeout(() => {
      if (stageIndex === 0) {
        if (stepByStep) {
          setIsPlaying(false);
        } else {
          setKernelStep(0);
          setStageIndex(1);
        }
        return;
      }

      if (stageIndex === 1) {
        if (kernelStep < 15) {
          setKernelStep((k) => k + 1);
        } else if (stepByStep) {
          setIsPlaying(false);
        } else {
          setReluProgress(0);
          setStageIndex(2);
        }
        return;
      }

      if (stageIndex === 2) {
        if (reluProgress < 16) {
          setReluProgress((p) => p + 1);
        } else if (stepByStep) {
          setIsPlaying(false);
        } else {
          setPoolStep(0);
          setStageIndex(3);
        }
        return;
      }

      if (stageIndex === 3) {
        if (poolStep < 3) {
          setPoolStep((p) => p + 1);
        } else if (stepByStep) {
          setIsPlaying(false);
        } else {
          setHierarchyIndex(0);
          setStageIndex(4);
        }
        return;
      }

      if (stageIndex === 4) {
        if (hierarchyIndex < 3) {
          setHierarchyIndex((h) => h + 1);
        } else if (stepByStep) {
          setIsPlaying(false);
        } else {
          setStageIndex(5);
        }
        return;
      }

      // Stage 5 ends playback cleanly
      setIsPlaying(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, stageIndex, kernelStep, reluProgress, poolStep, hierarchyIndex, speed, stepByStep]);

  // One-shot sweep animation when user clicks "Replay Negative Clip Sweep" in ReLU stage
  useEffect(() => {
    if (!reluReplayTick) return undefined;
    if (reluProgress >= 16) {
      setReluReplayTick(false);
      return undefined;
    }
    const t = setTimeout(() => setReluProgress((p) => p + 1), 130 / speed);
    return () => clearTimeout(t);
  }, [reluReplayTick, reluProgress, speed]);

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
        // Restart from stage 0 if user hits Play at the end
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

  const handleRestart = () => {
    setIsPlaying(false);
    setReluReplayTick(false);
    setStageIndex(0);
    setActiveChannel('GRAY');
    setKernelStep(0);
    setReluProgress(16);
    setPoolStep(0);
    setHierarchyIndex(0);
  };

  const handleSelectKernel = (id) => {
    setKernelId(id);
    setKernelStep(0);
    if (stageIndex === 2) setReluProgress(16);
  };

  const handleStepForwardSub = () => {
    setIsPlaying(false);
    if (stageIndex === 1) {
      if (kernelStep < 15) setKernelStep((k) => k + 1);
      else goToStage(2);
    } else if (stageIndex === 2) {
      if (reluProgress < 16) setReluProgress((p) => Math.min(16, p + 4));
      else goToStage(3);
    } else if (stageIndex === 3) {
      if (poolStep < 3) setPoolStep((p) => p + 1);
      else goToStage(4);
    } else if (stageIndex === 4) {
      if (hierarchyIndex < 3) setHierarchyIndex((h) => h + 1);
      else goToStage(5);
    } else if (stageIndex < 5) {
      goToStage(stageIndex + 1);
    }
  };

  const progressPct = ((stageIndex + 1) / CNN_STAGES.length) * 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <Layers className="w-3.5 h-3.5" />
            Educational Foundations · Interactive CNN Pipeline
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">
            Interactive CNN: From Pixels to Features
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Explore how Convolutional Neural Networks transform raw image pixels into hierarchical visual representations that power modern computer vision systems.
          </p>
        </div>

        <div className="shrink-0 rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 max-w-sm">
          <div className="font-mono font-semibold flex items-center gap-1.5 text-amber-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            Simplified Educational Model
          </div>
          <p className="text-[11px] text-amber-200/85 mt-0.5 leading-snug">
            Illustrates core CNN mechanics—not an exact diagram of YOLO11, YOLOv8, or RT-DETR.
          </p>
        </div>
      </div>

      {/* Interactive Controls Bar */}
      <div className="lab-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Primary transport controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => goToStage(stageIndex - 1)}
              disabled={stageIndex === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold border transition-colors ${
                isPlaying
                  ? 'bg-orange-500/20 border-orange-500/50 text-orange-200 hover:bg-orange-500/30'
                  : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200 hover:bg-cyan-500/30'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => goToStage(stageIndex + 1)}
              disabled={stageIndex === CNN_STAGES.length - 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border border-slate-700 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>

            <button
              type="button"
              onClick={() => {
                setStepByStep((s) => !s);
                setIsPlaying(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
                stepByStep
                  ? 'bg-violet-500/20 border-violet-500/50 text-violet-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <StepForward className="w-3.5 h-3.5" />
              Step-by-Step: {stepByStep ? 'ON' : 'OFF'}
            </button>

            {stepByStep && (
              <button
                type="button"
                onClick={handleStepForwardSub}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono bg-blue-500/20 border border-blue-500/50 text-blue-200 hover:bg-blue-500/30 transition-colors"
              >
                <StepForward className="w-3.5 h-3.5" />
                Advance Step
              </button>
            )}
          </div>

          {/* Speed & Visibility Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1">
              <Gauge className="w-3.5 h-3.5 text-slate-400 mr-1" />
              <span className="text-[11px] font-mono text-slate-400 mr-1">Speed:</span>
              {SPEEDS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSpeed(s.value)}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors ${
                    speed === s.value
                      ? 'bg-cyan-500/25 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowNumbers((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono border transition-colors ${
                showNumbers
                  ? 'bg-slate-800 border-cyan-500/40 text-cyan-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Hash className="w-3.5 h-3.5" />
              {showNumbers ? 'Hide Numbers' : 'Show Numbers'}
            </button>

            <button
              type="button"
              onClick={() => setShowExplanations((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono border transition-colors ${
                showExplanations
                  ? 'bg-slate-800 border-blue-500/40 text-blue-200'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {showExplanations ? 'Hide Explanations' : 'Show Explanations'}
            </button>
          </div>
        </div>

        {/* Progress Bar & Clickable 6-Stage Stepper */}
        <div className="space-y-2.5">
          <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35 }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {CNN_STAGES.map((st, idx) => {
              const active = idx === stageIndex;
              const visited = idx < stageIndex;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => goToStage(idx)}
                  className={`text-left px-2.5 py-2 rounded border transition-all ${
                    active
                      ? 'bg-cyan-500/15 border-cyan-400/60 text-cyan-200 shadow-sm'
                      : visited
                        ? 'bg-slate-900/90 border-slate-700 text-slate-200 hover:border-slate-500'
                        : 'bg-slate-950/70 border-slate-800/90 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-[10px] font-mono uppercase opacity-80">
                    Stage {st.stepNumber} / 6
                  </div>
                  <div className="text-xs font-semibold truncate mt-0.5">{st.title}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Visualization + Explanation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${showExplanations ? 'lg:col-span-8' : 'lg:col-span-12'} lab-panel p-5 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
                Stage {currentStage.stepNumber} of {CNN_STAGES.length}
              </div>
              <h2 className="text-lg font-bold text-slate-100">{currentStage.title}</h2>
              <p className="text-xs text-slate-400">{currentStage.subtitle}</p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
              {currentStage.tensorSummary}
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
                  onSelectKernel={handleSelectKernel}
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
        </div>

        {/* Stage Explanation Panel */}
        {showExplanations && (
          <aside className="lg:col-span-4 lab-panel p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Stage Explanation
              </div>
              <div className="inline-flex rounded border border-slate-700 bg-slate-900 p-0.5 text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => setExplanationDetail('short')}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    explanationDetail === 'short'
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Short
                </button>
                <button
                  type="button"
                  onClick={() => setExplanationDetail('detailed')}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    explanationDetail === 'detailed'
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Detailed
                </button>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <p className="text-slate-200 leading-relaxed">{currentStage.shortExplanation}</p>

              {explanationDetail === 'detailed' && (
                <div className="space-y-4 pt-2 border-t border-slate-800/80 text-xs">
                  <div>
                    <h4 className="font-mono uppercase tracking-wider text-cyan-300 mb-1.5">
                      How It Works
                    </h4>
                    <ul className="space-y-1.5 text-slate-300">
                      {currentStage.detailedExplanation.howItWorks.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="text-cyan-400 mt-0.5">•</span>
                          <span className="leading-relaxed">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-mono uppercase tracking-wider text-blue-300 mb-1">
                      Why Is It Important?
                    </h4>
                    <p className="text-slate-300 leading-relaxed">
                      {currentStage.detailedExplanation.whyImportant}
                    </p>
                  </div>

                  <div className="rounded border border-slate-800 bg-slate-950/80 p-3">
                    <h4 className="font-mono uppercase tracking-wider text-emerald-300 mb-1">
                      Surgical Vision Note
                    </h4>
                    <p className="text-slate-300 leading-relaxed">
                      {currentStage.detailedExplanation.surgicalNote}
                    </p>
                  </div>
                </div>
              )}

              {explanationDetail === 'short' && (
                <button
                  type="button"
                  onClick={() => setExplanationDetail('detailed')}
                  className="text-xs font-mono text-cyan-400 hover:text-cyan-300 underline underline-offset-4"
                >
                  Expand detailed explanation & surgical note
                </button>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Scientific Accuracy Comparison Strip */}
      <section className="lab-panel p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">
            Scientific Accuracy: Educational CNN vs Production Surgical Detectors
          </h3>
          <span className="text-xs font-mono text-slate-400">
            Clear distinction between conceptual basics & modern architectures
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {ARCHITECTURE_DISTINCTIONS.map((item) => (
            <div key={item.name} className="lab-subpanel p-3.5 space-y-2">
              <span
                className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded border ${item.color}`}
              >
                {item.tag}
              </span>
              <div className="text-sm font-semibold text-slate-100">{item.name}</div>
              <p className="text-xs text-slate-400 leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
