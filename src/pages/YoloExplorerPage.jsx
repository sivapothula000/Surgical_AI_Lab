import React, { useMemo, useState } from 'react';
import { Sliders } from 'lucide-react';
import YoloDiagramSVG from '../components/YoloDiagramSVG';
import OriginalInputImagePanel from '../components/OriginalInputImagePanel';
import StageExplorerControls from '../components/StageExplorerControls';
import { YOLO_STAGES_ORDER } from '../data/yoloArchitectureData';

const YOLO_SHORT_LABELS = {
  input_preprocess: 'Input',
  backbone_stem: 'Stem',
  backbone_p3: 'P3',
  backbone_p4: 'P4',
  backbone_p5_sppf: 'P5 + SPPF',
  neck_fpn_topdown: 'Top-Down FPN',
  neck_pan_bottomup: 'Bottom-Up PAN',
  head_decoupled: 'Decoupled Head',
  nms_postprocess: 'NMS',
  final_output: 'Output',
};

function getYoloStageTheory(stageId, version) {
  const isV11 = version === 'yolo11';
  const theories = {
    input_preprocess:
      'The original surgical frame is letterbox-resized and pixel-normalized into a 640 × 640 × 3 input tensor.',
    backbone_stem:
      'Early stride-2 convolutions extract basic metallic edge gradients and halve spatial resolution quickly.',
    backbone_p3: isV11
      ? 'Backbone C3k2 blocks at P3 generate high-resolution 80 × 80 feature maps to preserve fine instrument tips.'
      : 'Backbone C2f blocks at P3 generate high-resolution 80 × 80 feature maps to preserve fine instrument tips.',
    backbone_p4: isV11
      ? 'Backbone C3k2 layers downsample features to 40 × 40 (P4) to capture mid-scale jaw hinges and instrument collars.'
      : 'Backbone C2f layers downsample features to 40 × 40 (P4) to capture mid-scale jaw hinges and instrument collars.',
    backbone_p5_sppf: isV11
      ? 'At P5 (20 × 20), SPPF pools multi-receptive-field context and C2PSA applies spatial attention onto salient instrument regions.'
      : 'At P5 (20 × 20), SPPF pools features across multiple receptive fields to encode full-instrument semantic context.',
    neck_fpn_topdown: isV11
      ? 'The top-down FPN pathway upsamples P5 semantics and fuses them through C3k2 with P4 and P3 so fine grids inherit class context.'
      : 'The top-down FPN pathway upsamples P5 semantics and fuses them through C2f with P4 and P3 so fine grids inherit class context.',
    neck_pan_bottomup: isV11
      ? 'The bottom-up PAN pathway sends crisp P3 spatial edges upward through C3k2 fusion for accurate bounding-box borders.'
      : 'The bottom-up PAN pathway sends crisp P3 spatial edges upward through C2f fusion for accurate bounding-box borders.',
    head_decoupled: isV11
      ? 'Decoupled anchor-free heads separately predict bounding boxes and class scores across three scales using depthwise separable convolutions (DWConv) in classification.'
      : 'Decoupled anchor-free heads separately predict bounding-box distances and class probabilities across 80 × 80, 40 × 40, and 20 × 20 grids.',
    nms_postprocess:
      'Non-Maximum Suppression (NMS) removes low-confidence candidates and suppresses redundant overlapping boxes per class using IoU overlap.',
    final_output:
      'Remaining post-NMS detections are mapped back to the original surgical frame coordinates with instrument labels and confidence scores.',
  };
  return theories[stageId] || '';
}

// Illustrative candidate boxes calibrated to frame tools for Decoupled Head, NMS, and Final stages
const RAW_CANDIDATES = [
  { id: 'g1', x: 0.34, y: 0.34, w: 0.22, h: 0.21, label: 'Grasper', conf: 0.94, color: '#22D3EE' },
  { id: 'g2', x: 0.35, y: 0.35, w: 0.22, h: 0.20, label: 'Grasper', conf: 0.87, color: '#22D3EE' },
  { id: 'g3', x: 0.32, y: 0.33, w: 0.23, h: 0.22, label: 'Grasper', conf: 0.76, color: '#22D3EE' },
  { id: 'h1', x: 0.55, y: 0.48, w: 0.08, h: 0.14, label: 'Hook', conf: 0.92, color: '#F97316' },
  { id: 'h2', x: 0.56, y: 0.49, w: 0.08, h: 0.13, label: 'Hook', conf: 0.81, color: '#F97316' },
  { id: 'g4', x: 0.48, y: 0.08, w: 0.13, h: 0.17, label: 'Grasper', conf: 0.89, color: '#22D3EE' },
  { id: 'g5', x: 0.49, y: 0.09, w: 0.12, h: 0.16, label: 'Grasper', conf: 0.71, color: '#22D3EE' },
  { id: 'n1', x: 0.15, y: 0.20, w: 0.09, h: 0.09, label: 'Hook', conf: 0.21, color: '#F97316' },
];

function computeBoxIoU(a, b) {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w);
  const y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = a.w * a.h + b.w * b.h - inter;
  return union > 0 ? inter / union : 0;
}

function runInteractiveNMS(boxes, confThreshold, iouThreshold) {
  const filtered = boxes
    .filter((b) => b.conf >= confThreshold)
    .sort((a, b) => b.conf - a.conf);

  const kept = [];
  const results = [];

  for (const box of filtered) {
    let isSuppressed = false;
    let maxIoU = 0;

    for (const k of kept) {
      if (k.label === box.label) {
        const iou = computeBoxIoU(k, box);
        if (iou > maxIoU) maxIoU = iou;
        if (iou > iouThreshold) {
          isSuppressed = true;
          break;
        }
      }
    }

    if (isSuppressed) {
      results.push({ ...box, status: 'suppressed', iouWithBest: maxIoU });
    } else {
      kept.push(box);
      results.push({ ...box, status: 'retained', iouWithBest: 0 });
    }
  }
  return results;
}

export default function YoloExplorerPage() {
  const [version, setVersion] = useState('yolov8');
  const [stageIndex, setStageIndex] = useState(0);
  const [customImageUrl, setCustomImageUrl] = useState(null);
  const [confThresh, setConfThresh] = useState(0.25);
  const [iouThresh, setIouThresh] = useState(0.45);

  const activeStageId = YOLO_STAGES_ORDER[stageIndex];

  const stagesMeta = useMemo(
    () => YOLO_STAGES_ORDER.map((id) => ({ id, shortLabel: YOLO_SHORT_LABELS[id] })),
    []
  );

  const nmsEvaluated = useMemo(
    () => runInteractiveNMS(RAW_CANDIDATES, confThresh, iouThresh),
    [confThresh, iouThresh]
  );

  const retainedFinalBoxes = useMemo(
    () => nmsEvaluated.filter((b) => b.status === 'retained'),
    [nmsEvaluated]
  );

  const stageEffect = useMemo(
    () => ({
      model: version,
      stageId: activeStageId,
      nmsEvaluated,
      finalRetained: retainedFinalBoxes,
      candidatePool: RAW_CANDIDATES.filter((b) => b.conf >= 0.25),
      nmsHash: `${confThresh}-${iouThresh}`,
    }),
    [version, activeStageId, nmsEvaluated, retainedFinalBoxes, confThresh, iouThresh]
  );

  const handleSelectStage = (id) => {
    const idx = YOLO_STAGES_ORDER.indexOf(id);
    if (idx !== -1) setStageIndex(idx);
  };

  const versionSwitcher = (
    <div className="inline-flex rounded border border-[#2C426B] bg-[#060A13] p-0.5">
      {[
        { id: 'yolov8', label: 'YOLOv8 (C2f)' },
        { id: 'yolo11', label: 'YOLO11 (C3k2 + C2PSA)' },
      ].map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => setVersion(v.id)}
          className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
            version === v.id
              ? 'bg-cyan-500 text-[#060A13] font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {v.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <StageExplorerControls
        title="YOLO Architecture Explorer"
        subtitle="Click any block in the architecture diagram or step through stages to see how the input image flows through YOLOv8 and YOLO11."
        badgeText={version === 'yolo11' ? 'YOLO11 · ILLUSTRATIVE' : 'YOLOv8 · ILLUSTRATIVE'}
        badgeTone="cyan"
        stages={stagesMeta}
        stageIndex={stageIndex}
        onSelectStageIndex={setStageIndex}
        onPrev={() => setStageIndex((i) => Math.max(0, i - 1))}
        onNext={() => setStageIndex((i) => Math.min(YOLO_STAGES_ORDER.length - 1, i + 1))}
        rightControls={versionSwitcher}
      />

      {/* TOP VISUALIZATION ROW: [ Architecture Diagram ] | [ Original Input Image ] */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 lab-panel p-3.5 space-y-2 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <span>
              <span className="text-cyan-400 font-semibold">ARCHITECTURE DIAGRAM</span> · Click any stage block
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE ARCHITECTURE
            </span>
          </div>

          <YoloDiagramSVG
            version={version}
            activeStageId={activeStageId}
            onSelectStage={handleSelectStage}
            isPlaying={true}
            zoom={1}
          />
        </div>

        <div className="lg:col-span-4">
          <OriginalInputImagePanel
            customImageUrl={customImageUrl}
            onUploadImage={setCustomImageUrl}
            onResetImage={() => setCustomImageUrl(null)}
            model={version}
            activeStageId={activeStageId}
            stageEffect={stageEffect}
          />
        </div>
      </div>

      {/* BELOW BOTH PANELS: Concise Active Stage Theory Sentence */}
      <div className="lab-panel p-4 border-l-2 border-l-cyan-400 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <span className="text-cyan-300 font-semibold uppercase tracking-wider">
            Stage {stageIndex + 1} of {YOLO_STAGES_ORDER.length} · {YOLO_SHORT_LABELS[activeStageId]}
          </span>
          <span className="text-slate-400">
            {version === 'yolo11' ? 'YOLO11' : 'YOLOv8'}
          </span>
        </div>
        <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
          {getYoloStageTheory(activeStageId, version)}
        </p>
      </div>

      {/* Interactive NMS Simulator (displayed cleanly when NMS stage is active) */}
      {activeStageId === 'nms_postprocess' && (
        <section className="lab-panel p-4 space-y-3 border-emerald-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              Interactive NMS Threshold Explorer ({retainedFinalBoxes.length} / {RAW_CANDIDATES.length} Kept)
            </h2>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE CANDIDATES
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="space-y-3 lab-subpanel p-3">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-300">Confidence Threshold</span>
                  <span className="text-cyan-300">{confThresh.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.90"
                  step="0.05"
                  value={confThresh}
                  onChange={(e) => setConfThresh(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400"
                  aria-label="YOLO confidence threshold"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-300">IoU NMS Threshold</span>
                  <span className="text-orange-300">{iouThresh.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.95"
                  step="0.05"
                  value={iouThresh}
                  onChange={(e) => setIouThresh(parseFloat(e.target.value))}
                  className="w-full accent-orange-400"
                  aria-label="YOLO IoU threshold"
                />
              </div>
            </div>

            <div className="max-h-40 overflow-y-auto border border-[#1E2D4A] rounded bg-[#060A13] divide-y divide-[#1E2D4A] text-[11px] font-mono">
              {nmsEvaluated.map((b) => (
                <div key={b.id} className="px-3 py-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] uppercase ${
                        b.status === 'retained'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {b.status === 'retained' ? 'KEPT' : 'DROP'}
                    </span>
                    <span className="text-slate-200">{b.label}</span>
                  </div>
                  <span className="text-slate-400">
                    {(b.conf * 100).toFixed(0)}%
                    {b.status === 'suppressed' && (
                      <span className="text-rose-400 ml-1.5">IoU {b.iouWithBest.toFixed(2)}</span>
                    )}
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
