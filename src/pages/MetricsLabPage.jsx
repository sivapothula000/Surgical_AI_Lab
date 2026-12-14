import React, { useMemo, useRef, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
} from 'recharts';
import { Sliders, Crosshair, Layers, TrendingUp, Award, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';

const GT_BOX = { x: 140, y: 80, w: 170, h: 120 };

const NMS_LAB_BOXES = [
  { id: 'B1', x: 120, y: 60, w: 140, h: 105, conf: 0.94, label: 'Grasper' },
  { id: 'B2', x: 138, y: 74, w: 142, h: 104, conf: 0.86, label: 'Grasper' },
  { id: 'B3', x: 105, y: 52, w: 135, h: 100, conf: 0.72, label: 'Grasper' },
  { id: 'B4', x: 185, y: 92, w: 125, h: 95, conf: 0.58, label: 'Grasper' },
  { id: 'B5', x: 325, y: 120, w: 115, h: 90, conf: 0.89, label: 'Hook' },
  { id: 'B6', x: 336, y: 128, w: 110, h: 86, conf: 0.67, label: 'Hook' },
  { id: 'B7', x: 48, y: 180, w: 85, h: 65, conf: 0.22, label: 'Scissors' },
];

// Illustrative monotonic PR curve points for pedagogical demonstration
const ILLUSTRATIVE_PR_CURVE = [
  { recall: 0.0, precision: 1.0, conf: 0.95 },
  { recall: 0.15, precision: 0.98, conf: 0.88 },
  { recall: 0.32, precision: 0.96, conf: 0.78 },
  { recall: 0.50, precision: 0.94, conf: 0.68 },
  { recall: 0.66, precision: 0.91, conf: 0.55 },
  { recall: 0.78, precision: 0.86, conf: 0.42 },
  { recall: 0.87, precision: 0.78, conf: 0.30 },
  { recall: 0.93, precision: 0.65, conf: 0.18 },
  { recall: 0.97, precision: 0.45, conf: 0.08 },
];

function computeRectIoU(a, b) {
  const ix1 = Math.max(a.x, b.x);
  const iy1 = Math.max(a.y, b.y);
  const ix2 = Math.min(a.x + a.w, b.x + b.w);
  const iy2 = Math.min(a.y + a.h, b.y + b.h);
  const iw = Math.max(0, ix2 - ix1);
  const ih = Math.max(0, iy2 - iy1);
  const inter = iw * ih;
  const areaA = a.w * a.h;
  const areaB = b.w * b.h;
  const union = areaA + areaB - inter;
  return {
    ix1,
    iy1,
    iw,
    ih,
    inter,
    union,
    iou: union > 0 ? inter / union : 0,
  };
}

export default function MetricsLabPage() {
  // 1. IoU Interactive Box state
  const [predBox, setPredBox] = useState({ x: 175, y: 102, w: 165, h: 118 });
  const [dragMode, setDragMode] = useState(null); // 'move' | 'resize' | null
  const dragOrigin = useRef({ mx: 0, my: 0, box: null });
  const svgRef = useRef(null);

  const iouMetrics = useMemo(() => computeRectIoU(GT_BOX, predBox), [predBox]);

  const handlePointerDown = (e, mode) => {
    e.stopPropagation();
    const rect = svgRef.current.getBoundingClientRect();
    dragOrigin.current = {
      mx: ((e.clientX - rect.left) / rect.width) * 480,
      my: ((e.clientY - rect.top) / rect.height) * 280,
      box: { ...predBox },
    };
    setDragMode(mode);
  };

  const handlePointerMove = (e) => {
    if (!dragMode || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 480;
    const py = ((e.clientY - rect.top) / rect.height) * 280;
    const dx = px - dragOrigin.current.mx;
    const dy = py - dragOrigin.current.my;
    const orig = dragOrigin.current.box;

    if (dragMode === 'move') {
      setPredBox({
        ...orig,
        x: Math.max(10, Math.min(480 - orig.w - 10, Math.round(orig.x + dx))),
        y: Math.max(10, Math.min(280 - orig.h - 10, Math.round(orig.y + dy))),
      });
    } else if (dragMode === 'resize') {
      setPredBox({
        ...orig,
        w: Math.max(40, Math.min(470 - orig.x, Math.round(orig.w + dx))),
        h: Math.max(40, Math.min(270 - orig.y, Math.round(orig.h + dy))),
      });
    }
  };

  const handlePointerUp = () => setDragMode(null);

  // 2. NMS Interactive state
  const [nmsConf, setNmsConf] = useState(0.30);
  const [nmsIoU, setNmsIoU] = useState(0.45);

  const nmsResults = useMemo(() => {
    const sorted = [...NMS_LAB_BOXES].sort((a, b) => b.conf - a.conf);
    const kept = [];
    return sorted.map((b) => {
      if (b.conf < nmsConf) {
        return { ...b, state: 'low_conf', maxIoU: 0 };
      }
      let suppressed = false;
      let maxIoU = 0;
      for (const k of kept) {
        if (k.label === b.label) {
          const { iou } = computeRectIoU(k, b);
          if (iou > maxIoU) maxIoU = iou;
          if (iou > nmsIoU) {
            suppressed = true;
            break;
          }
        }
      }
      if (suppressed) {
        return { ...b, state: 'suppressed', maxIoU };
      }
      kept.push(b);
      return { ...b, state: 'retained', maxIoU: 0 };
    });
  }, [nmsConf, nmsIoU]);

  // 3. Precision / Recall interactive counts
  const [tp, setTp] = useState(42);
  const [fp, setFp] = useState(5);
  const [fn, setFn] = useState(4);

  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  // 4. PR Curve operating point slider
  const [prPointIdx, setPrPointIdx] = useState(4);
  const activePrPoint = ILLUSTRATIVE_PR_CURVE[prPointIdx];

  // 5. Illustrative mAP@0.5:0.95 threshold breakdown
  const [classAPs, setClassAPs] = useState([
    { name: 'Grasper', ap50: 0.94, ap75: 0.86, ap50_95: 0.78 },
    { name: 'Hook', ap50: 0.91, ap75: 0.81, ap50_95: 0.74 },
    { name: 'Scissors', ap50: 0.86, ap75: 0.74, ap50_95: 0.67 },
    { name: 'Clipper', ap50: 0.89, ap75: 0.79, ap50_95: 0.71 },
  ]);

  const meanAP50 = classAPs.reduce((s, c) => s + c.ap50, 0) / classAPs.length;
  const meanAP50_95 = classAPs.reduce((s, c) => s + c.ap50_95, 0) / classAPs.length;

  return (
    <div className="space-y-6">
      <div className="lab-panel p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-slate-100">Evaluation Metrics Laboratory</h1>
            <p className="text-xs text-slate-400">
              Interactive mathematical visualizations for <span className="text-slate-200">IoU</span> (Intersection over Union), <span className="text-slate-200">NMS</span> (Non-Maximum Suppression), Precision/Recall, PR curves, and <span className="text-slate-200">mAP</span> (Mean Average Precision).
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 self-start sm:self-auto">
            ILLUSTRATIVE MATH ONLY
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1E2D4A] text-[11px] font-mono">
          <div className="flex flex-wrap gap-1.5">
            {[
              { href: '#iou', label: '1. IoU' },
              { href: '#nms', label: '2. NMS' },
              { href: '#pr-counts', label: '3. Precision & Recall' },
              { href: '#pr-curve', label: '4. PR Curve' },
              { href: '#map', label: '5. mAP' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-2.5 py-1 rounded bg-[#060A13] border border-[#1E2D4A] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300"
              >
                {item.label}
              </a>
            ))}
          </div>
          <Link to="/experiments" className="text-slate-400 hover:text-cyan-300 underline underline-offset-2">
            View imported Kaggle benchmarks on Experiments →
          </Link>
        </div>
      </div>

      {/* SECTION 1: INTERACTIVE IOU */}
      <section id="iou" className="lab-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-3">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              1. IoU (Intersection over Union)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE
            </span>
            <div className="font-mono text-xs px-2.5 py-1 rounded bg-[#060A13] border border-[#1E2D4A] text-cyan-300">
              IoU = Intersection / Union
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7">
            <svg
              ref={svgRef}
              viewBox="0 0 480 280"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="w-full rounded border border-[#1E2D4A] bg-[#060A13] bg-blueprint-fine select-none touch-none"
            >
              {/* Stylized Surgical Grasper under Ground Truth */}
              <line x1="20" y1="250" x2="175" y2="150" stroke="#475569" strokeWidth="10" strokeLinecap="round" />
              <line x1="175" y1="150" x2="290" y2="122" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" />
              <line x1="175" y1="150" x2="286" y2="164" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />

              {/* Ground Truth Box */}
              <rect
                x={GT_BOX.x}
                y={GT_BOX.y}
                width={GT_BOX.w}
                height={GT_BOX.h}
                fill="rgba(16, 185, 129, 0.14)"
                stroke="#10B981"
                strokeWidth="2"
              />
              <text x={GT_BOX.x + 4} y={GT_BOX.y - 6} fill="#10B981" fontSize="10" fontFamily="JetBrains Mono">
                Ground Truth (Grasper)
              </text>

              {/* Predicted Box (Draggable) */}
              <rect
                x={predBox.x}
                y={predBox.y}
                width={predBox.w}
                height={predBox.h}
                fill="rgba(6, 182, 212, 0.14)"
                stroke="#22D3EE"
                strokeWidth="2"
                className="cursor-move"
                onPointerDown={(e) => handlePointerDown(e, 'move')}
              />
              <text x={predBox.x + 4} y={predBox.y + predBox.h + 13} fill="#22D3EE" fontSize="10" fontFamily="JetBrains Mono">
                Predicted Box (Drag me)
              </text>

              {/* Intersection Shaded Region */}
              {iouMetrics.iw > 0 && iouMetrics.ih > 0 && (
                <rect
                  x={iouMetrics.ix1}
                  y={iouMetrics.iy1}
                  width={iouMetrics.iw}
                  height={iouMetrics.ih}
                  fill="rgba(249, 115, 22, 0.42)"
                  stroke="#F97316"
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                  pointerEvents="none"
                />
              )}

              {/* Bottom-Right Resize Handle */}
              <rect
                x={predBox.x + predBox.w - 7}
                y={predBox.y + predBox.h - 7}
                width="14"
                height="14"
                rx="2"
                fill="#22D3EE"
                stroke="#060A13"
                strokeWidth="1.5"
                className="cursor-nwse-resize"
                onPointerDown={(e) => handlePointerDown(e, 'resize')}
              />
            </svg>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Drag cyan box to move · Drag bottom-right corner handle to resize</span>
              <button
                type="button"
                onClick={() => setPredBox({ x: 175, y: 102, w: 165, h: 118 })}
                className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300"
              >
                <RotateCcw className="w-3 h-3" /> Reset Box
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="grid grid-cols-3 gap-2 font-mono">
              <div className="lab-subpanel p-3">
                <div className="text-[10px] text-orange-300 uppercase">Intersection</div>
                <div className="text-base font-bold text-slate-100 mt-0.5">
                  {Math.round(iouMetrics.inter).toLocaleString()} px²
                </div>
              </div>
              <div className="lab-subpanel p-3">
                <div className="text-[10px] text-blue-300 uppercase">Union</div>
                <div className="text-base font-bold text-slate-100 mt-0.5">
                  {Math.round(iouMetrics.union).toLocaleString()} px²
                </div>
              </div>
              <div className="lab-subpanel p-3 border-cyan-500/40">
                <div className="text-[10px] text-cyan-300 uppercase">Live IoU</div>
                <div className="text-lg font-bold text-cyan-300 mt-0.5">
                  {iouMetrics.iou.toFixed(3)}
                </div>
              </div>
            </div>

            {/* Precision sliders for exact lecture demo */}
            <div className="lab-subpanel p-3 space-y-2 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400 flex justify-between">
                    <span>Pred X</span>
                    <span className="text-slate-200">{predBox.x}px</span>
                  </span>
                  <input
                    type="range"
                    min="20"
                    max="320"
                    value={predBox.x}
                    onChange={(e) => setPredBox((b) => ({ ...b, x: Number(e.target.value) }))}
                    className="w-full accent-cyan-400"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-400 flex justify-between">
                    <span>Pred Y</span>
                    <span className="text-slate-200">{predBox.y}px</span>
                  </span>
                  <input
                    type="range"
                    min="15"
                    max="180"
                    value={predBox.y}
                    onChange={(e) => setPredBox((b) => ({ ...b, y: Number(e.target.value) }))}
                    className="w-full accent-cyan-400"
                  />
                </label>
              </div>
            </div>

            {/* Evaluation Match Verdict */}
            <div className="lab-subpanel p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-400">mAP@0.50 Match (IoU ≥ 0.50):</span>
                <span className={iouMetrics.iou >= 0.5 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                  {iouMetrics.iou >= 0.5 ? 'TRUE POSITIVE' : 'FALSE POSITIVE'}
                </span>
              </div>
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-400">Strict Match (IoU ≥ 0.75):</span>
                <span className={iouMetrics.iou >= 0.75 ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                  {iouMetrics.iou >= 0.75 ? 'PASS (Tight Box)' : 'FAIL (Loose Localization)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: INTERACTIVE NMS */}
      <section id="nms" className="lab-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-orange-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              2. NMS (Non-Maximum Suppression)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Used by YOLO · Not needed in RT-DETR
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6">
            <svg viewBox="0 0 480 270" className="w-full rounded border border-[#1E2D4A] bg-[#060A13] bg-blueprint-fine">
              {nmsResults.map((b) => {
                const color =
                  b.state === 'retained'
                    ? '#10B981'
                    : b.state === 'suppressed'
                    ? '#F43F5E'
                    : '#64748B';
                return (
                  <g key={b.id} opacity={b.state === 'low_conf' ? 0.35 : 1}>
                    <rect
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      fill="none"
                      stroke={color}
                      strokeWidth={b.state === 'retained' ? 2.5 : 1.4}
                      strokeDasharray={b.state === 'retained' ? undefined : '4 3'}
                    />
                    <text x={b.x + 3} y={b.y - 4} fill={color} fontSize="9.5" fontFamily="JetBrains Mono">
                      {b.id} {b.label} {(b.conf * 100).toFixed(0)}%
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lab-subpanel p-3">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-300">Confidence Cutoff</span>
                  <span className="text-cyan-300">{nmsConf.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.90"
                  step="0.05"
                  value={nmsConf}
                  onChange={(e) => setNmsConf(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-300">IoU NMS Threshold</span>
                  <span className="text-orange-300">{nmsIoU.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.95"
                  step="0.05"
                  value={nmsIoU}
                  onChange={(e) => setNmsIoU(parseFloat(e.target.value))}
                  className="w-full accent-orange-400"
                />
              </div>
            </div>

            <div className="border border-[#1E2D4A] rounded bg-[#060A13] divide-y divide-[#1E2D4A] text-xs font-mono">
              {nmsResults.map((b) => (
                <div key={b.id} className="px-3 py-1.5 flex items-center justify-between">
                  <span className="text-slate-200">
                    {b.id} · {b.label} ({(b.conf * 100).toFixed(0)}%)
                  </span>
                  {b.state === 'retained' && (
                    <span className="text-emerald-400">RETAINED</span>
                  )}
                  {b.state === 'suppressed' && (
                    <span className="text-rose-400">SUPPRESSED (IoU {b.maxIoU.toFixed(2)} &gt; {nmsIoU.toFixed(2)})</span>
                  )}
                  {b.state === 'low_conf' && (
                    <span className="text-slate-500">BELOW CONF ({b.conf.toFixed(2)} &lt; {nmsConf.toFixed(2)})</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 & 4: PRECISION / RECALL + PR CURVE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section id="pr-counts" className="lg:col-span-5 lab-panel p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#1E2D4A] pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                3. Precision, Recall & F1-Score
              </h2>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE
            </span>
          </div>

          <div className="space-y-3 lab-subpanel p-3 text-xs font-mono">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-emerald-300">True Positives (TP) — Correctly detected tools</span>
                <span>{tp}</span>
              </div>
              <input type="range" min="0" max="60" value={tp} onChange={(e) => setTp(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-rose-300">False Positives (FP) — Tissue/glare false alarms</span>
                <span>{fp}</span>
              </div>
              <input type="range" min="0" max="30" value={fp} onChange={(e) => setFp(Number(e.target.value))} className="w-full accent-rose-400" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-amber-300">False Negatives (FN) — Missed tools under smoke</span>
                <span>{fn}</span>
              </div>
              <input type="range" min="0" max="30" value={fn} onChange={(e) => setFn(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono">
            <div className="lab-subpanel p-3">
              <div className="text-[10px] text-slate-400">Precision</div>
              <div className="text-base font-bold text-cyan-300">{(precision * 100).toFixed(1)}%</div>
              <div className="text-[9px] text-slate-500 mt-0.5">TP / (TP + FP)</div>
            </div>
            <div className="lab-subpanel p-3">
              <div className="text-[10px] text-slate-400">Recall</div>
              <div className="text-base font-bold text-violet-300">{(recall * 100).toFixed(1)}%</div>
              <div className="text-[9px] text-slate-500 mt-0.5">TP / (TP + FN)</div>
            </div>
            <div className="lab-subpanel p-3">
              <div className="text-[10px] text-slate-400">F1 Score</div>
              <div className="text-base font-bold text-emerald-300">{(f1 * 100).toFixed(1)}%</div>
              <div className="text-[9px] text-slate-500 mt-0.5">2PR / (P + R)</div>
            </div>
          </div>
        </section>

        {/* SECTION 4: PRECISION-RECALL CURVE */}
        <section id="pr-curve" className="lg:col-span-7 lab-panel p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                4. Precision–Recall (PR) Curve
              </h2>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              ILLUSTRATIVE CURVE
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ILLUSTRATIVE_PR_CURVE} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4A" />
                <XAxis dataKey="recall" stroke="#94A3B8" fontSize={11} label={{ value: 'Recall', position: 'insideBottom', offset: -2, fill: '#94A3B8', fontSize: 11 }} />
                <YAxis domain={[0, 1.05]} stroke="#94A3B8" fontSize={11} label={{ value: 'Precision', angle: -90, position: 'insideLeft', fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1220', borderColor: '#2C426B', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="precision" stroke="#22D3EE" fill="rgba(6,182,212,0.18)" strokeWidth={2.5} />
                <ReferenceDot x={activePrPoint.recall} y={activePrPoint.precision} r={6} fill="#F97316" stroke="#fff" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="lab-subpanel p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="text-slate-300">Operating Confidence Cutoff</span>
                <span className="text-orange-300">conf ≥ {activePrPoint.conf.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max={ILLUSTRATIVE_PR_CURVE.length - 1}
                value={prPointIdx}
                onChange={(e) => setPrPointIdx(Number(e.target.value))}
                className="w-full accent-orange-400"
              />
            </div>
            <div className="text-right shrink-0">
              <div className="text-cyan-300">P: {(activePrPoint.precision * 100).toFixed(0)}%</div>
              <div className="text-violet-300">R: {(activePrPoint.recall * 100).toFixed(0)}%</div>
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 5: MEAN AVERAGE PRECISION (mAP) */}
      <section id="map" className="lab-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              5. mAP (Mean Average Precision): AP, mAP@0.5 & mAP@0.5:0.95
            </h2>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
            ILLUSTRATIVE FORMULA DEMO
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="lab-subpanel p-3 space-y-1">
            <div className="font-mono text-cyan-300 font-semibold">AP (Average Precision)</div>
            <p className="text-slate-400">
              Area under the Precision–Recall curve for one class.
            </p>
          </div>
          <div className="lab-subpanel p-3 space-y-1">
            <div className="font-mono text-emerald-300 font-semibold">mAP@0.5</div>
            <p className="text-slate-400">
              Mean AP across classes counted as True Positive at <code className="text-emerald-300">IoU ≥ 0.50</code>.
            </p>
          </div>
          <div className="lab-subpanel p-3 space-y-1">
            <div className="font-mono text-violet-300 font-semibold">mAP@0.5:0.95</div>
            <p className="text-slate-400">
              Averaged across IoU thresholds <code className="text-violet-300">0.50–0.95</code> for box tightness.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-8 overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border border-[#1E2D4A]">
              <thead className="bg-[#060A13] text-slate-400 border-b border-[#1E2D4A]">
                <tr>
                  <th className="px-3 py-2">Instrument Class</th>
                  <th className="px-3 py-2">AP@0.50 (Adjust)</th>
                  <th className="px-3 py-2">AP@0.75</th>
                  <th className="px-3 py-2">AP@0.5:0.95</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2D4A]">
                {classAPs.map((c, idx) => (
                  <tr key={c.name} className="bg-[#0B1220]">
                    <td className="px-3 py-2 text-slate-200">{c.name}</td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0.40"
                          max="0.99"
                          step="0.01"
                          value={c.ap50}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            setClassAPs((prev) =>
                              prev.map((row, rIdx) =>
                                rIdx === idx
                                  ? {
                                      ...row,
                                      ap50: v,
                                      ap75: +(v * 0.9).toFixed(2),
                                      ap50_95: +(v * 0.82).toFixed(2),
                                    }
                                  : row
                              )
                            );
                          }}
                          className="w-24 accent-cyan-400"
                        />
                        <span className="text-cyan-300">{(c.ap50 * 100).toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-slate-300">{(c.ap75 * 100).toFixed(1)}%</td>
                    <td className="px-3 py-2 text-violet-300">{(c.ap50_95 * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3 font-mono">
            <div className="lab-subpanel p-3.5 border-emerald-500/40">
              <div className="text-[10px] text-slate-400 uppercase">Computed mAP@0.5</div>
              <div className="text-xl font-bold text-emerald-300 mt-1">
                {(meanAP50 * 100).toFixed(1)}%
              </div>
            </div>
            <div className="lab-subpanel p-3.5 border-violet-500/40">
              <div className="text-[10px] text-slate-400 uppercase">Computed mAP@0.5:0.95</div>
              <div className="text-xl font-bold text-violet-300 mt-1">
                {(meanAP50_95 * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
