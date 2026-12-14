import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import RtdetrDiagramSVG from '../components/RtdetrDiagramSVG';
import CompactStagePanel from '../components/CompactStagePanel';
import StageExplorerControls from '../components/StageExplorerControls';
import SurgicalSceneCanvas from '../components/SurgicalSceneCanvas';
import {
  RTDETR_STAGES_ORDER,
  RTDETR_SHORT_LABELS,
  RTDETR_COMPONENT_DATA,
} from '../data/rtdetrArchitectureData';

const FULL_TERMS = {
  rtdetr_aifi: 'AIFI — Attention-based Intra-scale Feature Interaction',
  rtdetr_ccfm: 'CCFM — Cross-Scale Feature Fusion Module',
  rtdetr_final: 'NMS-Free — Direct Set Prediction without Non-Maximum Suppression',
};

const KEY_DETAILS = {
  rtdetr_input: 'Normalized 640 × 640 × 3 tensors keep tool aspect proportions consistent.',
  rtdetr_backbone: 'Only S3, S4, and S5 pyramid taps are passed into the Hybrid Encoder.',
  rtdetr_aifi: 'Self-attention runs only on S5 (400 tokens), skipping S3/S4 to stay real-time.',
  rtdetr_ccfm: 'RepC3 convolutional blocks fuse global S5 context with fine S3 spatial detail.',
  rtdetr_query_selection: 'Picks top 300 encoder tokens with minimal class-vs-box uncertainty mismatch.',
  rtdetr_decoder: 'End-to-end set prediction trained with 1-to-1 Hungarian matching avoids external NMS.',
  rtdetr_final: 'Simple confidence filtering returns final instrument boxes directly.',
};

const VISUAL_CAPTIONS = {
  rtdetr_input: {
    lookingAt: 'Illustrative laparoscopic frame overlaid with normalized 640 × 640 input grid.',
    changes: 'No boxes yet — raw RGB pixels are scaled for the CNN backbone.',
  },
  rtdetr_backbone: {
    lookingAt: 'Illustrative S4 (40 × 40) convolutional feature map emphasis.',
    changes: 'Edges and mid-level tool contours are extracted from raw pixels.',
  },
  rtdetr_aifi: {
    lookingAt: 'Illustrative S5 (20 × 20) semantic grid after global self-attention.',
    changes: 'Distant tool segments exchange context across the full scene.',
  },
  rtdetr_ccfm: {
    lookingAt: 'Illustrative fused high-resolution S3 (80 × 80) + global S5 representation.',
    changes: 'Fine instrument tips regain crisp boundaries alongside global class context.',
  },
  rtdetr_query_selection: {
    lookingAt: 'Illustrative top-ranked object query anchor points on the scene.',
    changes: 'High-certainty tool locations are selected as starting anchors for the decoder.',
  },
  rtdetr_decoder: {
    lookingAt: 'Illustrative query bounding boxes evolving across decoder layers L1 → L6.',
    changes: 'Move the L1–L6 slider to see synthetic boxes tighten as confidence stabilizes.',
  },
  rtdetr_final: {
    lookingAt: 'Illustrative final NMS-free detection boxes above confidence threshold.',
    changes: 'One box per detected surgical instrument directly from set prediction.',
  },
};

// Illustrative synthetic query evolution across decoder layers L1 -> L6
function getDecoderLayerState(layer) {
  const tightness = (layer - 1) / 5;
  const boxes = [
    {
      x: 0.28 - (1 - tightness) * 0.03,
      y: 0.40 - (1 - tightness) * 0.03,
      w: 0.16 + (1 - tightness) * 0.06,
      h: 0.18 + (1 - tightness) * 0.06,
      label: 'Q#12 Grasper',
      conf: 0.72 + tightness * 0.23,
      status: 'retained',
      color: '#22D3EE',
    },
    {
      x: 0.54 - (1 - tightness) * 0.025,
      y: 0.32 - (1 - tightness) * 0.02,
      w: 0.14 + (1 - tightness) * 0.05,
      h: 0.17 + (1 - tightness) * 0.05,
      label: 'Q#47 Hook',
      conf: 0.68 + tightness * 0.25,
      status: 'retained',
      color: '#F97316',
    },
    {
      x: 0.49 - (1 - tightness) * 0.02,
      y: 0.56 - (1 - tightness) * 0.025,
      w: 0.15 + (1 - tightness) * 0.05,
      h: 0.17 + (1 - tightness) * 0.05,
      label: 'Q#109 Scissors',
      conf: 0.64 + tightness * 0.26,
      status: 'retained',
      color: '#A78BFA',
    },
  ];

  // Unmatched background/low-confidence query fading across layers (illustrative)
  if (layer <= 3) {
    boxes.push({
      x: 0.56,
      y: 0.34,
      w: 0.15,
      h: 0.16,
      label: 'Q#118 Unmatched',
      conf: 0.52 - tightness * 0.45,
      status: 'suppressed',
      color: '#F43F5E',
    });
  }

  return boxes;
}

const SAMPLE_QUERY_POINTS = [
  { x: 0.36, y: 0.49, tag: 'Q#12 (Low U)', color: '#22D3EE' },
  { x: 0.61, y: 0.40, tag: 'Q#47 (Low U)', color: '#F97316' },
  { x: 0.56, y: 0.64, tag: 'Q#109 (Low U)', color: '#A78BFA' },
  { x: 0.22, y: 0.72, tag: 'Q#204 (Bg)', color: '#64748B' },
];

export default function RtdetrExplorerPage() {
  const [stageIndex, setStageIndex] = useState(0);
  const [decoderLayer, setDecoderLayer] = useState(6);

  const activeStageId = RTDETR_STAGES_ORDER[stageIndex];
  const activeData = RTDETR_COMPONENT_DATA[activeStageId];
  const isDecoderStage = activeStageId === 'rtdetr_decoder';

  const stagesMeta = useMemo(
    () => RTDETR_STAGES_ORDER.map((id) => ({ id, shortLabel: RTDETR_SHORT_LABELS[id] })),
    []
  );

  const layerBoxes = useMemo(() => getDecoderLayerState(decoderLayer), [decoderLayer]);

  const canvasProps = useMemo(() => {
    if (activeStageId === 'rtdetr_input') return { showPreprocessGrid: true };
    if (activeStageId === 'rtdetr_backbone') return { showFeatureOverlay: true, featureScale: 'p4' };
    if (activeStageId === 'rtdetr_aifi') return { showFeatureOverlay: true, featureScale: 'p5' };
    if (activeStageId === 'rtdetr_ccfm') return { showFeatureOverlay: true, featureScale: 'p3' };
    if (activeStageId === 'rtdetr_query_selection') return { queryPoints: SAMPLE_QUERY_POINTS };
    if (activeStageId === 'rtdetr_decoder') {
      return { candidateBoxes: layerBoxes, queryPoints: SAMPLE_QUERY_POINTS.slice(0, 3) };
    }
    if (activeStageId === 'rtdetr_final') {
      return {
        finalBoxes: [
          { x: 0.28, y: 0.40, w: 0.16, h: 0.18, label: 'Grasper', conf: 0.951, color: '#22D3EE' },
          { x: 0.54, y: 0.32, w: 0.14, h: 0.17, label: 'Hook', conf: 0.934, color: '#F97316' },
          { x: 0.49, y: 0.56, w: 0.15, h: 0.17, label: 'Scissors', conf: 0.902, color: '#A78BFA' },
        ],
      };
    }
    return {};
  }, [activeStageId, layerBoxes]);

  const handleSelectStage = (id) => {
    const idx = RTDETR_STAGES_ORDER.indexOf(id);
    if (idx !== -1) setStageIndex(idx);
  };

  const caption = VISUAL_CAPTIONS[activeStageId];

  return (
    <div className="space-y-4">
      <StageExplorerControls
        title="RT-DETR Architecture Explorer"
        subtitle="Real-time end-to-end Transformer detector using hybrid multi-scale encoding and 1-to-1 set prediction (NMS-free)."
        badgeText="CVPR 2024 · NMS-FREE"
        badgeTone="violet"
        stages={stagesMeta}
        stageIndex={stageIndex}
        onSelectStageIndex={setStageIndex}
        onPrev={() => setStageIndex((i) => Math.max(0, i - 1))}
        onNext={() => setStageIndex((i) => Math.min(RTDETR_STAGES_ORDER.length - 1, i + 1))}
      />

      {/* Main Layout: Dominant Diagram + Visual Stage Preview | Compact Explanation */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 space-y-4">
          {/* Interactive Architecture SVG */}
          <div className="lab-panel p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>
                <span className="text-violet-400 font-semibold">ARCHITECTURE DIAGRAM</span> · Click any stage block
              </span>
              <span className="text-slate-500">7-Stage Pipeline</span>
            </div>

            <RtdetrDiagramSVG
              activeStageId={activeStageId}
              onSelectStage={handleSelectStage}
              isPlaying={true}
              zoom={1}
              decoderLayer={decoderLayer}
            />
          </div>

          {/* Stage-Specific Visual Demonstration */}
          <div className={`grid grid-cols-1 ${isDecoderStage ? 'lg:grid-cols-12' : ''} gap-4 items-start`}>
            <div className={`${isDecoderStage ? 'lg:col-span-7' : ''} lab-panel p-3.5 space-y-2.5`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-200">
                  Stage View · {RTDETR_SHORT_LABELS[activeStageId]}
                </h3>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  ILLUSTRATIVE
                </span>
              </div>

              <SurgicalSceneCanvas
                width={520}
                height={290}
                {...canvasProps}
                className="w-full h-auto rounded border border-[#1E2D4A]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-[#060A13] p-2.5 rounded border border-[#1E2D4A]">
                <div>
                  <span className="font-mono text-[10px] text-cyan-400 uppercase block">What you see</span>
                  <span className="text-slate-300">{caption.lookingAt}</span>
                </div>
                <div>
                  <span className="font-mono text-[10px] text-violet-400 uppercase block">Stage effect</span>
                  <span className="text-slate-300">{caption.changes}</span>
                </div>
              </div>
            </div>

            {/* Decoder Layer Slider: visible ONLY when Transformer Decoder stage is selected */}
            {isDecoderStage && (
              <div className="lg:col-span-5 lab-panel p-3.5 space-y-3 border-violet-500/30">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Decoder Refinement
                  </h3>
                  <span className="text-[11px] font-mono text-violet-300 font-semibold">
                    Layer {decoderLayer} / 6
                  </span>
                </div>

                <div className="lab-subpanel p-3 space-y-2">
                  <div className="flex justify-between text-[11px] font-mono text-slate-300">
                    <span>Decoder Layer</span>
                    <span className="text-cyan-300">L{decoderLayer}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="6"
                    step="1"
                    value={decoderLayer}
                    onChange={(e) => setDecoderLayer(parseInt(e.target.value, 10))}
                    className="w-full accent-violet-400"
                    aria-label="Transformer decoder layer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    {[1, 2, 3, 4, 5, 6].map((l) => (
                      <span key={l} className={l === decoderLayer ? 'text-violet-300 font-bold' : ''}>
                        L{l}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border border-[#1E2D4A] rounded bg-[#060A13] divide-y divide-[#1E2D4A] text-[11px] font-mono">
                  {layerBoxes.map((b, i) => (
                    <div key={i} className="px-2.5 py-1.5 flex items-center justify-between">
                      <span className={b.status === 'suppressed' ? 'text-rose-400' : 'text-slate-200'}>
                        {b.label}
                      </span>
                      <span className={b.status === 'suppressed' ? 'text-rose-400' : 'text-emerald-300'}>
                        {(b.conf * 100).toFixed(0)}% {b.status === 'suppressed' ? '(low conf)' : ''}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Trained via 1-to-1 Hungarian bipartite matching for set prediction — outputs require no external NMS post-processing. (Synthetic scores for illustration.)
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Compact Stage Explanation Panel */}
        <div className="xl:col-span-4 xl:sticky xl:top-20">
          <CompactStagePanel
            stageNumber={stageIndex + 1}
            totalStages={RTDETR_STAGES_ORDER.length}
            componentName={activeData.componentName}
            fullTerm={FULL_TERMS[activeStageId]}
            purpose={activeData.mainPurpose.replace(/`/g, '').replace(/\*\*/g, '')}
            inputLabel={activeData.inputOutput.input}
            outputLabel={activeData.inputOutput.output}
            keyDetail={KEY_DETAILS[activeStageId]}
            technicalDetail={{
              equation: activeData.technicalInsight?.equation,
              note: activeData.technicalInsight?.details?.replace(/`/g, '').replace(/\*\*/g, ''),
            }}
            accent="violet"
            statusLabel="ILLUSTRATIVE"
          />
        </div>
      </div>
    </div>
  );
}
