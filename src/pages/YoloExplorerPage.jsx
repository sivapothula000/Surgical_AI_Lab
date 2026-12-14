import React, { useMemo, useState } from 'react';
import { Sliders } from 'lucide-react';
import YoloDiagramSVG from '../components/YoloDiagramSVG';
import CompactStagePanel from '../components/CompactStagePanel';
import StageExplorerControls from '../components/StageExplorerControls';
import SurgicalSceneCanvas from '../components/SurgicalSceneCanvas';
import {
  YOLO_STAGES_ORDER,
  getYoloComponentData,
} from '../data/yoloArchitectureData';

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

const FULL_TERMS = {
  backbone_p5_sppf: 'SPPF — Spatial Pyramid Pooling Fast · C2PSA — Partial Spatial Attention (YOLO11)',
  neck_fpn_topdown: 'FPN — Feature Pyramid Network (Top-Down Semantics)',
  neck_pan_bottomup: 'PAN — Path Aggregation Network (Bottom-Up Localization)',
  head_decoupled: 'DFL — Distribution Focal Loss · DWConv — Depthwise Separable Conv (YOLO11)',
  nms_postprocess: 'NMS — Non-Maximum Suppression · IoU — Intersection over Union',
};

// Illustrative overlapping candidate proposals before NMS
const RAW_CANDIDATES = [
  { id: 'g1', x: 0.28, y: 0.40, w: 0.16, h: 0.18, label: 'Grasper', conf: 0.94, color: '#22D3EE' },
  { id: 'g2', x: 0.29, y: 0.41, w: 0.16, h: 0.17, label: 'Grasper', conf: 0.87, color: '#22D3EE' },
  { id: 'g3', x: 0.26, y: 0.39, w: 0.17, h: 0.18, label: 'Grasper', conf: 0.76, color: '#22D3EE' },
  { id: 'h1', x: 0.54, y: 0.32, w: 0.14, h: 0.17, label: 'Hook', conf: 0.92, color: '#F97316' },
  { id: 'h2', x: 0.55, y: 0.33, w: 0.14, h: 0.16, label: 'Hook', conf: 0.81, color: '#F97316' },
  { id: 's1', x: 0.49, y: 0.56, w: 0.15, h: 0.17, label: 'Scissors', conf: 0.89, color: '#A78BFA' },
  { id: 's2', x: 0.50, y: 0.57, w: 0.15, h: 0.16, label: 'Scissors', conf: 0.71, color: '#A78BFA' },
  { id: 'n1', x: 0.12, y: 0.22, w: 0.09, h: 0.09, label: 'Hook', conf: 0.21, color: '#F97316' },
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
    let suppressedBy = null;
    let maxIoU = 0;

    for (const k of kept) {
      if (k.label === box.label) {
        const iou = computeBoxIoU(k, box);
        if (iou > maxIoU) maxIoU = iou;
        if (iou > iouThreshold) {
          isSuppressed = true;
          suppressedBy = k.id;
          break;
        }
      }
    }

    if (isSuppressed) {
      results.push({ ...box, status: 'suppressed', iouWithBest: maxIoU, suppressedBy });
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
  const [confThresh, setConfThresh] = useState(0.25);
  const [iouThresh, setIouThresh] = useState(0.45);

  const activeStageId = YOLO_STAGES_ORDER[stageIndex];
  const componentMap = useMemo(() => getYoloComponentData(version), [version]);
  const activeData = componentMap[activeStageId];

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

  const canvasProps = useMemo(() => {
    if (activeStageId === 'input_preprocess') return { showPreprocessGrid: true };
    if (['backbone_stem', 'backbone_p3'].includes(activeStageId)) {
      return { showFeatureOverlay: true, featureScale: 'p3' };
    }
    if (['backbone_p4', 'neck_fpn_topdown'].includes(activeStageId)) {
      return { showFeatureOverlay: true, featureScale: 'p4' };
    }
    if (['backbone_p5_sppf', 'neck_pan_bottomup'].includes(activeStageId)) {
      return { showFeatureOverlay: true, featureScale: 'p5' };
    }
    if (activeStageId === 'head_decoupled') {
      return {
        candidateBoxes: RAW_CANDIDATES.filter((b) => b.conf >= 0.25).map((b) => ({
          ...b,
          status: 'candidate',
        })),
      };
    }
    if (activeStageId === 'nms_postprocess') return { candidateBoxes: nmsEvaluated };
    if (activeStageId === 'final_output') return { finalBoxes: retainedFinalBoxes };
    return {};
  }, [activeStageId, nmsEvaluated, retainedFinalBoxes]);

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

  const stageCaption = {
    input_preprocess: ['Normalized 640 × 640 letterbox frame.', 'Preserves instrument aspect ratio before feature extraction.'],
    backbone_stem: ['Early stride-2 edge extraction.', 'Halves spatial dimensions quickly to build low-level contours.'],
    backbone_p3: ['High-resolution 80 × 80 feature scale.', 'Retains fine scissor blades and narrow instrument tips.'],
    backbone_p4: ['Mid-resolution 40 × 40 feature scale.', 'Captures tool collars, hinges, and medium instrument jaws.'],
    backbone_p5_sppf: ['Coarse 20 × 20 semantic scale.', version === 'yolo11' ? 'C2PSA adds spatial attention on salient instruments.' : 'SPPF aggregates multi-receptive-field scene context.'],
    neck_fpn_topdown: ['Top-down semantic fusion (P5 → P4 → P3).', 'Transfers tool class identity down to fine pixel grids.'],
    neck_pan_bottomup: ['Bottom-up localization fusion (N3 → N4 → N5).', 'Brings sharp boundary edges back up to larger detection heads.'],
    head_decoupled: ['Dense candidate predictions from 8,400 grid cells.', 'Separate classification & box branches generate multiple overlapping boxes.'],
    nms_postprocess: ['Interactive Greedy NMS suppression.', 'Adjust Confidence and IoU thresholds to keep one box per instrument.'],
    final_output: ['Final filtered surgical instrument boxes.', 'Surviving detections mapped back to original frame coordinates.'],
  }[activeStageId];

  return (
    <div className="space-y-4">
      <StageExplorerControls
        title="YOLO Architecture Explorer"
        subtitle="Single-stage CNN object detector combining multi-scale backbone extraction, PAN-FPN fusion, decoupled heads, and NMS."
        badgeText={version === 'yolo11' ? 'YOLO11 ARCHITECTURE' : 'YOLOv8 ARCHITECTURE'}
        badgeTone="cyan"
        stages={stagesMeta}
        stageIndex={stageIndex}
        onSelectStageIndex={setStageIndex}
        onPrev={() => setStageIndex((i) => Math.max(0, i - 1))}
        onNext={() => setStageIndex((i) => Math.min(YOLO_STAGES_ORDER.length - 1, i + 1))}
        rightControls={versionSwitcher}
      />

      {/* Main Layout: Dominant Diagram + Stage Preview & NMS | Compact Explanation */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 space-y-4">
          {/* Interactive SVG Diagram */}
          <div className="lab-panel p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>
                <span className="text-cyan-400 font-semibold">ARCHITECTURE DIAGRAM</span> · Click any block to jump to that stage
              </span>
              <span className="text-slate-500">
                {version === 'yolo11' ? 'C3k2 · C2PSA · DWConv' : 'C2f · SPPF · Conv3×3'}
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

          {/* Visual Demonstration + Interactive NMS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 lab-panel p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-200">
                  Stage View · {YOLO_SHORT_LABELS[activeStageId]}
                </h3>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  ILLUSTRATIVE
                </span>
              </div>

              <SurgicalSceneCanvas
                width={520}
                height={300}
                {...canvasProps}
                className="w-full h-auto rounded border border-[#1E2D4A]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-[#060A13] p-2.5 rounded border border-[#1E2D4A]">
                <div>
                  <span className="font-mono text-[10px] text-cyan-400 uppercase block">What you see</span>
                  <span className="text-slate-300">{stageCaption[0]}</span>
                </div>
                <div>
                  <span className="font-mono text-[10px] text-emerald-400 uppercase block">Key effect</span>
                  <span className="text-slate-300">{stageCaption[1]}</span>
                </div>
              </div>
            </div>

            {/* Interactive NMS Simulator */}
            <div className="lg:col-span-5 lab-panel p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  Interactive NMS Filter
                </h3>
                <span className="text-[10px] font-mono text-slate-400">
                  {retainedFinalBoxes.length} / {RAW_CANDIDATES.length} Kept
                </span>
              </div>

              <div className="space-y-2.5 lab-subpanel p-3">
                <div>
                  <div className="flex justify-between text-[11px] font-mono mb-1">
                    <span className="text-slate-300">Confidence Threshold</span>
                    <span className="text-cyan-300">{confThresh.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.10"
                    max="0.90"
                    step="0.05"
                    value={confThresh}
                    onChange={(e) => {
                      setConfThresh(parseFloat(e.target.value));
                      if (activeStageId !== 'nms_postprocess') handleSelectStage('nms_postprocess');
                    }}
                    className="w-full accent-cyan-400"
                    aria-label="YOLO confidence threshold"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-mono mb-1">
                    <span className="text-slate-300">IoU NMS Threshold</span>
                    <span className="text-orange-300">{iouThresh.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.10"
                    max="0.95"
                    step="0.05"
                    value={iouThresh}
                    onChange={(e) => {
                      setIouThresh(parseFloat(e.target.value));
                      if (activeStageId !== 'nms_postprocess') handleSelectStage('nms_postprocess');
                    }}
                    className="w-full accent-orange-400"
                    aria-label="YOLO IoU threshold"
                  />
                </div>
              </div>

              <div className="max-h-44 overflow-y-auto border border-[#1E2D4A] rounded bg-[#060A13] divide-y divide-[#1E2D4A] text-[11px] font-mono">
                {nmsEvaluated.map((b) => (
                  <div key={b.id} className="px-2.5 py-1.5 flex items-center justify-between gap-2">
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
                    <div className="text-slate-400">
                      {(b.conf * 100).toFixed(0)}%
                      {b.status === 'suppressed' && (
                        <span className="text-rose-400 ml-1.5">IoU {b.iouWithBest.toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Compact Stage Explanation Panel */}
        <div className="xl:col-span-4 xl:sticky xl:top-20">
          <CompactStagePanel
            stageNumber={stageIndex + 1}
            totalStages={YOLO_STAGES_ORDER.length}
            componentName={activeData.componentName}
            fullTerm={FULL_TERMS[activeStageId]}
            purpose={activeData.mainPurpose.replace(/`/g, '').replace(/\*\*/g, '')}
            inputLabel={activeData.inputOutput.input}
            outputLabel={activeData.inputOutput.output}
            keyDetail={activeData.whyImportant.replace(/`/g, '').replace(/\*\*/g, '').replace(/\*/g, '')}
            technicalDetail={{
              equation: activeData.technicalInsight?.equation,
              note: activeData.technicalInsight?.versionDiff?.replace(/`/g, '').replace(/\*\*/g, ''),
            }}
            accent="cyan"
            statusLabel="ILLUSTRATIVE"
          />
        </div>
      </div>
    </div>
  );
}
