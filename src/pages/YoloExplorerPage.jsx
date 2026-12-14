import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RefreshCw,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  Maximize2,
  AlertTriangle,
  Sliders,
} from 'lucide-react';
import YoloDiagramSVG from '../components/YoloDiagramSVG';
import ExplanationPanel from '../components/ExplanationPanel';
import SurgicalSceneCanvas from '../components/SurgicalSceneCanvas';
import {
  YOLO_STAGES_ORDER,
  YOLO_STAGE_LABELS,
  getYoloComponentData,
} from '../data/yoloArchitectureData';

// Sample candidate detections before NMS (demonstrates overlapping proposals around instruments)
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
  const [isPlaying, setIsPlaying] = useState(true);
  const [replayKey, setReplayKey] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [showOverview, setShowOverview] = useState(false);

  // Interactive NMS controls
  const [confThresh, setConfThresh] = useState(0.25);
  const [iouThresh, setIouThresh] = useState(0.45);

  const activeStageId = YOLO_STAGES_ORDER[stageIndex];
  const componentMap = useMemo(() => getYoloComponentData(version), [version]);
  const activeData = componentMap[activeStageId];

  const nmsEvaluated = useMemo(
    () => runInteractiveNMS(RAW_CANDIDATES, confThresh, iouThresh),
    [confThresh, iouThresh]
  );

  const retainedFinalBoxes = useMemo(
    () => nmsEvaluated.filter((b) => b.status === 'retained'),
    [nmsEvaluated]
  );

  // Determine what to overlay on the live SurgicalSceneCanvas inspector
  const canvasProps = useMemo(() => {
    if (activeStageId === 'input_preprocess') {
      return { showPreprocessGrid: true };
    }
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
    if (activeStageId === 'nms_postprocess') {
      return { candidateBoxes: nmsEvaluated };
    }
    if (activeStageId === 'final_output') {
      return { finalBoxes: retainedFinalBoxes };
    }
    return {};
  }, [activeStageId, nmsEvaluated, retainedFinalBoxes]);

  const handlePrev = () => {
    setStageIndex((i) => Math.max(0, i - 1));
    setIsPlaying(true);
  };

  const handleNext = () => {
    setStageIndex((i) => Math.min(YOLO_STAGES_ORDER.length - 1, i + 1));
    setIsPlaying(true);
  };

  const handleReplay = () => {
    setReplayKey((k) => k + 1);
    setIsPlaying(true);
  };

  const handleReset = () => {
    setStageIndex(0);
    setZoom(1);
    setReplayKey((k) => k + 1);
    setIsPlaying(true);
    setShowOverview(false);
  };

  const handleSelectStage = (id) => {
    const idx = YOLO_STAGES_ORDER.indexOf(id);
    if (idx !== -1) {
      setStageIndex(idx);
      setIsPlaying(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Control & Version Header */}
      <div className="lab-panel p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-slate-100">
              YOLO Architecture Explorer
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
              PRESENTER CONTROLLED
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Manually step through feature extraction, PAN-FPN multi-scale fusion, decoupled heads, and Greedy NMS. Click any block directly.
          </p>
        </div>

        {/* Version Switcher + Mandatory Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Model Version Selector */}
          <div className="inline-flex rounded border border-[#2C426B] bg-[#060A13] p-0.5 mr-1">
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

          <button
            type="button"
            onClick={handlePrev}
            disabled={stageIndex === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium bg-[#10192B] border border-[#2C426B] text-slate-200 hover:bg-[#162138] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={stageIndex === YOLO_STAGES_ORDER.length - 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-[#060A13] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs bg-[#10192B] border border-[#2C426B] text-slate-200 hover:bg-[#162138]"
            title="Play or pause stage flow animation (never auto-advances)"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs bg-[#10192B] border border-[#2C426B] text-slate-200 hover:bg-[#162138]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Replay
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs bg-[#10192B] border border-[#2C426B] text-slate-200 hover:bg-[#162138]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={() => setShowOverview((o) => !o)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs border ${
              showOverview
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-[#10192B] border-[#2C426B] text-slate-200 hover:bg-[#162138]'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Overview
          </button>
        </div>
      </div>

      {/* Stage Progress Indicator */}
      <div className="lab-panel px-3 py-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          {YOLO_STAGES_ORDER.map((id, idx) => {
            const active = idx === stageIndex;
            const passed = idx < stageIndex;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectStage(id)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-all border ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-semibold'
                    : passed
                    ? 'bg-[#10192B] border-cyan-500/30 text-slate-300 hover:border-cyan-400'
                    : 'bg-[#060A13] border-[#1E2D4A] text-slate-500 hover:text-slate-300'
                }`}
              >
                {YOLO_STAGE_LABELS[id]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Architecture Overview Modal/Banner if toggled */}
      {showOverview && (
        <div className="lab-panel p-4 border-cyan-500/40 bg-[#0B1220] space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300">
              Architecture Overview — {version === 'yolo11' ? 'YOLO11' : 'YOLOv8'} End-to-End Inference Pipeline
            </h2>
            <button
              type="button"
              onClick={() => setShowOverview(false)}
              className="text-xs text-slate-400 hover:text-white font-mono"
            >
              [Close]
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
            <div className="lab-subpanel p-2.5">
              <div className="font-mono text-cyan-300 font-semibold mb-1">1. Input</div>
              <div className="text-slate-400">Letterbox resize & normalize RGB frame to 640×640×3 tensor.</div>
            </div>
            <div className="lab-subpanel p-2.5">
              <div className="font-mono text-blue-300 font-semibold mb-1">2. Backbone</div>
              <div className="text-slate-400">
                {version === 'yolo11'
                  ? 'C3k2 feature extraction across P3–P5, SPPF multi-scale pooling, and C2PSA attention.'
                  : 'C2f CSP bottlenecks across P3–P5 followed by SPPF multi-receptive-field pooling.'}
              </div>
            </div>
            <div className="lab-subpanel p-2.5">
              <div className="font-mono text-violet-300 font-semibold mb-1">3. Neck (PAN-FPN)</div>
              <div className="text-slate-400">Bidirectional top-down semantic fusion + bottom-up localization paths.</div>
            </div>
            <div className="lab-subpanel p-2.5">
              <div className="font-mono text-orange-300 font-semibold mb-1">4. Decoupled Head</div>
              <div className="text-slate-400">
                {version === 'yolo11'
                  ? 'Anchor-free DFL box branch + lightweight DWConv classification branch (8,400 cells).'
                  : 'Anchor-free DFL box branch + standard 3×3 classification branch (8,400 cells).'}
              </div>
            </div>
            <div className="lab-subpanel p-2.5">
              <div className="font-mono text-emerald-300 font-semibold mb-1">5. NMS & Output</div>
              <div className="text-slate-400">Confidence threshold + Greedy IoU NMS suppression to return clean boxes.</div>
            </div>
          </div>
        </div>
      )}

      {/* Main Split: Interactive Diagram (left) + Dedicated 7-Part Explanation Panel (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left 8 Columns: Architecture SVG + Live Stage Visualizers */}
        <div className="xl:col-span-8 space-y-4">
          {/* Diagram Toolbar */}
          <div className="lab-panel p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono text-slate-400 flex items-center gap-2">
                <span className="text-cyan-400 font-semibold">INTERACTIVE DIAGRAM</span>
                <span>· Click any block to inspect tensor dimensions & role</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
                  className="p-1 rounded bg-[#10192B] border border-[#1E2D4A] text-slate-300 hover:text-white"
                  title="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono text-slate-400 w-12 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
                  className="p-1 rounded bg-[#10192B] border border-[#1E2D4A] text-slate-300 hover:text-white"
                  title="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <YoloDiagramSVG
              version={version}
              activeStageId={activeStageId}
              onSelectStage={handleSelectStage}
              isPlaying={isPlaying}
              replayKey={replayKey}
              zoom={zoom}
            />
          </div>

          {/* Stage-Contextual Live Surgical Frame + Interactive NMS Simulator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 lab-panel p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-200">
                  Surgical Scene Stage View · {YOLO_STAGE_LABELS[activeStageId]}
                </h3>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  ILLUSTRATIVE VISUALIZATION
                </span>
              </div>
              <SurgicalSceneCanvas
                width={520}
                height={310}
                {...canvasProps}
                className="w-full h-auto"
              />
              <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-[#060A13] p-2 rounded border border-[#1E2D4A]">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Feature-map overlays and candidate boxes above are conceptual illustrations demonstrating spatial scale (`80×80`, `40×40`, `20×20`) and NMS filtering—not raw activations from a live model weight file.
                </span>
              </div>
            </div>

            {/* Interactive NMS Controls & Live Table */}
            <div className="lg:col-span-5 lab-panel p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  Interactive NMS Inspector
                </h3>
                <span className="text-[10px] font-mono text-slate-400">
                  {retainedFinalBoxes.length} / {RAW_CANDIDATES.length} Kept
                </span>
              </div>

              <div className="space-y-2.5 lab-subpanel p-2.5">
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
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-mono mb-1">
                    <span className="text-slate-300">IoU NMS Threshold (τ)</span>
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
                  />
                </div>
              </div>

              {/* Candidate Box Audit List */}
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
                      conf {(b.conf * 100).toFixed(0)}%
                      {b.status === 'suppressed' && (
                        <span className="text-rose-400 ml-1.5">IoU {b.iouWithBest.toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-[11px] text-slate-400 leading-snug">
                Unlike YOLO, <strong className="text-violet-300">RT-DETR</strong> removes this entire NMS tuning step via 1-to-1 bipartite set prediction.
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Mandatory 7-Section Explanation Panel */}
        <div className="xl:col-span-4 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)]">
          <ExplanationPanel data={activeData} accent="cyan" />
        </div>
      </div>
    </div>
  );
}
