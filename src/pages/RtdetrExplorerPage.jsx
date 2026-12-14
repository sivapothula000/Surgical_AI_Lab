import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import RtdetrDiagramSVG from '../components/RtdetrDiagramSVG';
import OriginalInputImagePanel from '../components/OriginalInputImagePanel';
import StageExplorerControls from '../components/StageExplorerControls';
import {
  RTDETR_STAGES_ORDER,
  RTDETR_SHORT_LABELS,
} from '../data/rtdetrArchitectureData';

const RTDETR_THEORY_SENTENCES = {
  rtdetr_input:
    'The original laparoscopic frame is resized and pixel-normalized into a 640 × 640 × 3 tensor before entering the backbone.',
  rtdetr_backbone:
    'A multi-scale CNN backbone (such as HGNetv2 or ResNet) extracts hierarchical feature maps at S3 (80 × 80), S4 (40 × 40), and S5 (20 × 20).',
  rtdetr_aifi:
    'AIFI (Attention-based Intra-scale Feature Interaction) applies self-attention only to the deepest S5 (20 × 20) feature map to model global scene relationships efficiently.',
  rtdetr_ccfm:
    'CCFM (Cross-Scale Feature Fusion Module) fuses attention-enriched S5 features with finer S4 and S3 maps via convolutional RepC3 blocks into unified encoder memory.',
  rtdetr_query_selection:
    'Uncertainty-minimal query selection picks the top 300 encoder tokens with minimal discrepancy between localization and classification predictions to initialize object queries.',
  rtdetr_decoder:
    'A 6-layer Transformer decoder iteratively refines the 300 object queries using self-attention and deformable cross-attention across multi-scale encoder memory.',
  rtdetr_final:
    'Because RT-DETR is trained end-to-end as a set predictor with one-to-one Hungarian bipartite matching, it filters final decoded set predictions directly by confidence score without NMS.',
};

// Illustrative synthetic query progression across decoder layers L1 -> L6
function getDecoderLayerState(layer) {
  const tightness = (layer - 1) / 5;
  return [
    { label: 'Q#12 Grasper (Illustrative)', conf: 0.72 + tightness * 0.23, offsetPx: Math.round((1 - tightness) * 14) },
    { label: 'Q#47 Hook (Illustrative)', conf: 0.68 + tightness * 0.25, offsetPx: Math.round((1 - tightness) * 11) },
    { label: 'Q#109 Scissors (Illustrative)', conf: 0.64 + tightness * 0.26, offsetPx: Math.round((1 - tightness) * 13) },
    { label: 'Q#204 Background / Low Score', conf: Math.max(0.05, 0.34 - tightness * 0.28), offsetPx: Math.round((1 - tightness) * 18) },
  ];
}

export default function RtdetrExplorerPage() {
  const [stageIndex, setStageIndex] = useState(0);
  const [customImageUrl, setCustomImageUrl] = useState(null);
  const [decoderLayer, setDecoderLayer] = useState(6);

  const activeStageId = RTDETR_STAGES_ORDER[stageIndex];
  const isDecoderStage = activeStageId === 'rtdetr_decoder';

  const stagesMeta = useMemo(
    () => RTDETR_STAGES_ORDER.map((id) => ({ id, shortLabel: RTDETR_SHORT_LABELS[id] })),
    []
  );

  const decoderRows = useMemo(() => getDecoderLayerState(decoderLayer), [decoderLayer]);

  const stageEffect = useMemo(
    () => ({
      model: 'rtdetr',
      stageId: activeStageId,
      decoderLayer,
    }),
    [activeStageId, decoderLayer]
  );

  const handleSelectStage = (id) => {
    const idx = RTDETR_STAGES_ORDER.indexOf(id);
    if (idx !== -1) setStageIndex(idx);
  };

  return (
    <div className="space-y-4">
      <StageExplorerControls
        title="RT-DETR Architecture Explorer"
        subtitle="Educational visualization of an end-to-end NMS-free Transformer detector. Architecture visualization is available; dataset training is Future Work."
        badgeText="EDUCATIONAL · NMS-FREE SET PREDICTION"
        badgeTone="violet"
        stages={stagesMeta}
        stageIndex={stageIndex}
        onSelectStageIndex={setStageIndex}
        onPrev={() => setStageIndex((i) => Math.max(0, i - 1))}
        onNext={() => setStageIndex((i) => Math.min(RTDETR_STAGES_ORDER.length - 1, i + 1))}
      />

      {/* TOP VISUALIZATION ROW: [ Architecture Diagram ] | [ Original Input Image ] */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 lab-panel p-3.5 space-y-2 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <span>
              <span className="text-violet-400 font-semibold">RT-DETR ARCHITECTURE DIAGRAM</span> · Click any stage block
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE ARCHITECTURE
            </span>
          </div>

          <RtdetrDiagramSVG
            activeStageId={activeStageId}
            onSelectStage={handleSelectStage}
            isPlaying={true}
            zoom={1}
            decoderLayer={decoderLayer}
          />
        </div>

        <div className="lg:col-span-4">
          <OriginalInputImagePanel
            customImageUrl={customImageUrl}
            onUploadImage={setCustomImageUrl}
            onResetImage={() => setCustomImageUrl(null)}
            model="rtdetr"
            activeStageId={activeStageId}
            decoderLayer={decoderLayer}
            stageEffect={stageEffect}
          />
        </div>
      </div>

      {/* BELOW BOTH PANELS: Concise Active Stage Theory Sentence */}
      <div className="lab-panel p-4 border-l-2 border-l-violet-400 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <span className="text-violet-300 font-semibold uppercase tracking-wider">
            Stage {stageIndex + 1} of {RTDETR_STAGES_ORDER.length} · {RTDETR_SHORT_LABELS[activeStageId]}
          </span>
          <span className="text-slate-400">
            RT-DETR (CVPR 2024 Educational View)
          </span>
        </div>
        <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
          {RTDETR_THEORY_SENTENCES[activeStageId]}
        </p>
      </div>

      {/* Decoder Refinement Slider: shown ONLY when Transformer Decoder stage is selected */}
      {isDecoderStage && (
        <section className="lab-panel p-4 space-y-3 border-violet-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Decoder Layer Refinement (L1 → L6) · Layer {decoderLayer} / 6
            </h2>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE QUERY REFINEMENT
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="lab-subpanel p-3 space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-300">
                <span>Inspect Decoder Layer</span>
                <span className="text-violet-300 font-semibold">L{decoderLayer}</span>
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
              <p className="text-[11px] text-slate-400 pt-1">
                End-to-end set prediction trained with one-to-one Hungarian bipartite matching enables NMS-free output (unlike YOLO post-processing).
              </p>
            </div>

            <div className="border border-[#1E2D4A] rounded bg-[#060A13] divide-y divide-[#1E2D4A] text-[11px] font-mono">
              {decoderRows.map((r) => (
                <div key={r.label} className="px-3 py-1.5 flex items-center justify-between">
                  <span className="text-slate-200">{r.label}</span>
                  <span className="text-slate-400">
                    conf {(r.conf * 100).toFixed(0)}% · Δbox ±{r.offsetPx}px
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
