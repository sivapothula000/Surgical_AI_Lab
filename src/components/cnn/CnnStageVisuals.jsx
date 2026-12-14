import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Info, Sparkles, StepForward } from 'lucide-react';
import SurgicalSceneCanvas from '../SurgicalSceneCanvas';
import {
  SAMPLE_PATCH_6X6,
  SAMPLE_RGB_6X6,
  CNN_KERNELS,
  HIERARCHY_LEVELS,
  SURGICAL_INSTRUMENTS,
  OUTPUT_FILTER_BANK,
} from '../../data/cnnExplorerData';

// Helper to map intensity to a dark-lab heatmap color
function intensityBg(val, maxAbs = 255, mode = 'gray') {
  if (mode === 'signed') {
    if (val === 0) return 'rgba(30, 41, 59, 0.75)';
    const norm = Math.min(1, Math.abs(val) / Math.max(1, maxAbs));
    if (val > 0) return `rgba(34, 211, 238, ${0.18 + norm * 0.62})`;
    return `rgba(249, 115, 22, ${0.18 + norm * 0.62})`;
  }
  const norm = Math.min(1, Math.max(0, val / maxAbs));
  if (mode === 'R') return `rgba(239, 68, 68, ${0.16 + norm * 0.68})`;
  if (mode === 'G') return `rgba(34, 197, 94, ${0.16 + norm * 0.68})`;
  if (mode === 'B') return `rgba(59, 130, 246, ${0.16 + norm * 0.68})`;
  return `rgba(148, 163, 184, ${0.12 + norm * 0.68})`;
}

// Stage 1: Input Image + RGB Tensor + 6x6 Sample Patch
export function StageInputView({ showNumbers, activeChannel, onSelectChannel }) {
  const channels = [
    { key: 'R', label: 'Red (R)', desc: 'Strong on vascular tissue & specular edges', badge: 'text-red-300 border-red-500/40 bg-red-500/10' },
    { key: 'G', label: 'Green (G)', desc: 'Balanced response on metallic shafts', badge: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10' },
    { key: 'B', label: 'Blue (B)', desc: 'Cool specular sheen along instrument jaws', badge: 'text-blue-300 border-blue-500/40 bg-blue-500/10' },
  ];

  const activeGrid = activeChannel === 'GRAY' ? SAMPLE_PATCH_6X6 : SAMPLE_RGB_6X6[activeChannel];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Laparoscopic input image with highlighted 6x6 sample crop */}
        <div className="xl:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-cyan-300">
              Sample Laparoscopic Frame
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
              Tensor: 640 × 640 × 3
            </span>
          </div>
          <div className="relative rounded-md overflow-hidden border border-slate-700/80 bg-slate-950">
            <SurgicalSceneCanvas
              width={520}
              height={320}
              sceneId="cholecystectomy_01"
              showPreprocessGrid={true}
              className="w-full h-auto block"
            />
            {/* Highlighted zoomed patch box on instrument boundary */}
            <motion.div
              animate={{ opacity: [0.65, 1, 0.65], scale: [1, 1.04, 1] }}
              transition={{ duration: 2.4, repeat: Infinity }}
              className="absolute left-[31%] top-[43%] w-10 h-10 border-2 border-cyan-400 bg-cyan-400/15 shadow-[0_0_16px_rgba(34,211,238,0.45)] pointer-events-none"
            >
              <span className="absolute -top-5 left-0 text-[10px] font-mono bg-slate-950/90 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-500/40 whitespace-nowrap">
                6×6 Patch Sample
              </span>
            </motion.div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Input images enter as <span className="text-slate-200 font-mono">H × W × 3</span> matrices. Each pixel stores three integer values (0–255) for Red, Green, and Blue intensity.
          </p>
        </div>

        {/* RGB Channel Decomposition & Interactive Matrix */}
        <div className="xl:col-span-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
              Inspect 6 × 6 Sample Patch Matrix
            </span>
            <div className="flex flex-wrap gap-1.5">
              {channels.map((ch) => (
                <button
                  key={ch.key}
                  type="button"
                  onClick={() => onSelectChannel(ch.key)}
                  className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                    activeChannel === ch.key
                      ? ch.badge
                      : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ch.key} Channel
                </button>
              ))}
              <button
                type="button"
                onClick={() => onSelectChannel('GRAY')}
                className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                  activeChannel === 'GRAY'
                    ? 'text-cyan-200 border-cyan-500/50 bg-cyan-500/15'
                    : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                Luminance (Gray)
              </button>
            </div>
          </div>

          <div className="lab-subpanel p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div>
              <div className="text-[11px] font-mono text-slate-400 mb-2">
                {activeChannel === 'GRAY'
                  ? 'Grayscale Intensity (Used in Stage 2 Math)'
                  : `${activeChannel} Channel Intensity (0–255)`}
              </div>
              <div className="grid grid-cols-6 gap-1">
                {activeGrid.map((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`${r}-${c}`}
                      style={{
                        backgroundColor: intensityBg(
                          val,
                          255,
                          activeChannel === 'GRAY' ? 'gray' : activeChannel
                        ),
                      }}
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded border border-slate-700/70 flex items-center justify-center font-mono text-xs text-slate-100 font-medium"
                    >
                      {showNumbers ? val : ''}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 3D Tensor conceptual stack */}
            <div className="space-y-2 w-full sm:w-44">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                3-Channel Tensor Stack
              </div>
              {channels.map((ch) => (
                <button
                  key={ch.key}
                  type="button"
                  onClick={() => onSelectChannel(ch.key)}
                  className={`w-full text-left p-2 rounded border transition-all ${
                    activeChannel === ch.key
                      ? `${ch.badge} shadow-sm`
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono font-semibold">
                    <span>{ch.label}</span>
                    <span>640×640</span>
                  </div>
                  <div className="text-[11px] opacity-85 mt-0.5 leading-snug">{ch.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Stage 2: Sliding 3x3 Convolution Kernel + Multiply/Sum Readout + 4x4 Feature Map
export function StageConvolutionView({
  kernelId,
  onSelectKernel,
  kernelStep,
  onSelectKernelStep,
  convResult,
  showNumbers,
  onManualStep,
}) {
  const kernel = CNN_KERNELS[kernelId];
  const current = convResult.steps[kernelStep] || convResult.steps[0];
  const { patchTop, patchLeft, outRow, outCol, products, sum } = current;

  const maxAbsOut = useMemo(() => {
    let m = 1;
    convResult.output.forEach((row) =>
      row.forEach((v) => {
        if (Math.abs(v) > m) m = Math.abs(v);
      })
    );
    return m;
  }, [convResult]);

  return (
    <div className="space-y-5">
      {/* Filter selector + educational disclaimer */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 lab-subpanel p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-slate-400 mr-1">Example Filter:</span>
          {Object.values(CNN_KERNELS).map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => onSelectKernel(k.id)}
              className={`px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
                kernelId === k.id
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onManualStep}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono bg-blue-500/15 text-blue-300 border border-blue-500/40 hover:bg-blue-500/25 transition-colors self-start md:self-auto"
        >
          <StepForward className="w-3.5 h-3.5" />
          Slide Kernel +1 ({kernelStep + 1}/16)
        </button>
      </div>

      <div className="flex items-start gap-2 text-xs text-slate-300 bg-slate-900/70 border border-slate-800 rounded px-3 py-2">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <span>
          <strong className="text-cyan-300">Educational Filter Note:</strong> {kernel.shortDesc}{' '}
          <span className="text-slate-400">{kernel.educationalNote}</span>
        </span>
      </div>

      {/* Main Convolution Triad: 6x6 Input -> 3x3 Kernel -> 4x4 Feature Map */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
        {/* 6x6 Input Grid with animated 3x3 active overlay */}
        <div className="xl:col-span-5 lab-subpanel p-4 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-300 font-semibold">
              Input Patch (6 × 6)
            </span>
            <span className="text-[11px] font-mono text-cyan-300">
              Window: rows {patchTop}–{patchTop + 2}, cols {patchLeft}–{patchLeft + 2}
            </span>
          </div>
          <div className="relative inline-grid grid-cols-6 gap-1">
            {SAMPLE_PATCH_6X6.map((row, r) =>
              row.map((val, c) => {
                const inWindow =
                  r >= patchTop && r < patchTop + 3 && c >= patchLeft && c < patchLeft + 3;
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{ backgroundColor: intensityBg(val, 255, 'gray') }}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded flex items-center justify-center font-mono text-xs transition-all duration-200 ${
                      inWindow
                        ? 'ring-2 ring-cyan-400 text-white font-bold shadow-[0_0_12px_rgba(34,211,238,0.35)] z-10 scale-[1.03]'
                        : 'border border-slate-700/60 text-slate-300 opacity-75'
                    }`}
                  >
                    {showNumbers ? val : ''}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 3x3 Kernel + Elementwise Accumulation */}
        <div className="xl:col-span-3 lab-subpanel p-4 flex flex-col items-center space-y-3">
          <div className="text-xs font-mono text-violet-300 font-semibold">
            3 × 3 Kernel Weights
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {kernel.weights.map((row, r) =>
              row.map((w, c) => (
                <div
                  key={`${r}-${c}`}
                  className={`w-11 h-11 rounded border flex flex-col items-center justify-center font-mono ${
                    w > 0
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                      : w < 0
                        ? 'bg-orange-500/15 border-orange-500/40 text-orange-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  <span className="text-xs font-bold">{w > 0 ? `+${w}` : w}</span>
                  {showNumbers && (
                    <span className="text-[9px] text-slate-400">
                      ×{products[r][c].pixel}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="w-full rounded bg-slate-950/90 border border-slate-800 p-2.5 text-center">
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Multiply & Accumulate → ({outRow}, {outCol})
            </div>
            <div className="text-lg font-mono font-bold mt-0.5 text-cyan-300">
              Σ = {sum}
            </div>
          </div>
        </div>

        {/* 4x4 Resulting Feature Map */}
        <div className="xl:col-span-4 lab-subpanel p-4 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-300 font-semibold">
              Feature Map (4 × 4)
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Click any cell
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {convResult.output.map((row, r) =>
              row.map((val, c) => {
                const idx = r * 4 + c;
                const isComputed = idx <= kernelStep;
                const isActive = idx === kernelStep;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => onSelectKernelStep(idx)}
                    style={{
                      backgroundColor: isComputed
                        ? intensityBg(val, maxAbsOut, 'signed')
                        : 'rgba(15, 23, 42, 0.7)',
                    }}
                    className={`w-12 h-12 rounded font-mono text-xs transition-all border flex items-center justify-center ${
                      isActive
                        ? 'border-cyan-300 ring-2 ring-cyan-400 text-white font-bold scale-105'
                        : isComputed
                          ? 'border-slate-600/80 text-slate-100 hover:border-cyan-400/60'
                          : 'border-slate-800 text-slate-600'
                    }`}
                  >
                    {isComputed ? (showNumbers ? val : '•') : '—'}
                  </button>
                );
              })
            )}
          </div>
          <div className="mt-3 flex items-center gap-4 text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400/70 inline-block" /> Positive response
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-orange-400/70 inline-block" /> Negative response
            </span>
          </div>
        </div>
      </div>

      {/* Exact element-wise equation bar */}
      {showNumbers && (
        <div className="rounded bg-slate-950/90 border border-slate-800 px-3.5 py-2.5 font-mono text-[11px] text-slate-300 overflow-x-auto whitespace-nowrap">
          <span className="text-cyan-400 mr-2">Dot Product ({outRow},{outCol}):</span>
          {products
            .flat()
            .map((p, i) => `(${p.pixel}×${p.weight >= 0 ? p.weight : `(${p.weight})`})${i < 8 ? ' + ' : ''}`)
            .join('')}{' '}
          = <span className="text-cyan-300 font-bold">{sum}</span>
        </div>
      )}
    </div>
  );
}

// Stage 3: ReLU Activation Function (Zeroing Negative Values)
export function StageReluView({ rawMap, reluMap, reluProgress, showNumbers, onToggleReluSweep }) {
  const maxAbs = useMemo(() => {
    let m = 1;
    rawMap.forEach((row) =>
      row.forEach((v) => {
        if (Math.abs(v) > m) m = Math.abs(v);
      })
    );
    return m;
  }, [rawMap]);

  let negativeCount = 0;
  rawMap.forEach((row) =>
    row.forEach((v) => {
      if (v < 0) negativeCount += 1;
    })
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 lab-subpanel p-3.5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-violet-500/15 border border-violet-500/40 text-violet-300">
            ReLU(x) = max(0, x)
          </span>
          <span className="text-xs text-slate-300">
            <span className="text-orange-300 font-mono font-semibold">{negativeCount}</span> negative cells clamped to{' '}
            <span className="text-cyan-300 font-mono font-semibold">0</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleReluSweep}
          className="px-3 py-1.5 rounded text-xs font-mono bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/60 transition-colors"
        >
          {reluProgress >= 16 ? 'Replay Negative Clip Sweep' : 'Apply ReLU to All Cells'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
        {/* Raw Feature Map before ReLU */}
        <div className="md:col-span-5 lab-subpanel p-4 flex flex-col items-center">
          <div className="text-xs font-mono text-slate-300 font-semibold mb-3">
            Raw Feature Map (Pre-ReLU)
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {rawMap.map((row, r) =>
              row.map((val, c) => {
                const idx = r * 4 + c;
                const isActiveCell = idx === reluProgress;
                const isNeg = val < 0;
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{ backgroundColor: intensityBg(val, maxAbs, 'signed') }}
                    className={`w-12 h-12 rounded border font-mono text-xs flex flex-col items-center justify-center transition-all ${
                      isActiveCell
                        ? 'ring-2 ring-cyan-400 border-cyan-300 scale-105'
                        : isNeg
                          ? 'border-orange-500/60 text-orange-200'
                          : 'border-slate-600/80 text-slate-100'
                    }`}
                  >
                    <span>{showNumbers ? val : isNeg ? '−' : '+'}</span>
                    {isNeg && <span className="text-[9px] text-orange-300">&lt; 0</span>}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Center ReLU Transform Graph */}
        <div className="md:col-span-1 flex flex-col items-center justify-center gap-2 py-2">
          <svg viewBox="0 0 80 64" className="w-20 h-16">
            <rect x="2" y="2" width="76" height="60" rx="6" fill="#09101F" stroke="#1E2D4A" />
            <line x1="12" y1="44" x2="68" y2="44" stroke="#334155" strokeWidth="1" />
            <line x1="40" y1="10" x2="40" y2="54" stroke="#334155" strokeWidth="1" />
            <path d="M 14 44 L 40 44 L 64 14" fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <ArrowRight className="w-5 h-5 text-cyan-400 hidden md:block" />
        </div>

        {/* Rectified Activation Map */}
        <div className="md:col-span-5 lab-subpanel p-4 flex flex-col items-center">
          <div className="text-xs font-mono text-cyan-300 font-semibold mb-3">
            Rectified Activation Map (Post-ReLU)
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {reluMap.map((row, r) =>
              row.map((val, c) => {
                const idx = r * 4 + c;
                const applied = idx < reluProgress;
                const rawVal = rawMap[r][c];
                const wasClipped = applied && rawVal < 0;
                const shownVal = applied ? val : rawVal;

                return (
                  <motion.div
                    key={`${r}-${c}`}
                    animate={{ scale: idx === reluProgress - 1 ? [1.08, 1] : 1 }}
                    transition={{ duration: 0.25 }}
                    style={{
                      backgroundColor: wasClipped
                        ? 'rgba(15, 23, 42, 0.92)'
                        : intensityBg(shownVal, maxAbs, 'signed'),
                    }}
                    className={`w-12 h-12 rounded border font-mono text-xs flex flex-col items-center justify-center transition-colors ${
                      wasClipped
                        ? 'border-slate-700 text-slate-500'
                        : 'border-cyan-500/40 text-cyan-100'
                    }`}
                  >
                    <span>{showNumbers ? shownVal : wasClipped ? '0' : '+'}</span>
                    {wasClipped && <span className="text-[9px] text-orange-400/80">→ 0</span>}
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Stage 4: 2x2 Max Pooling Downsampling (4x4 -> 2x2)
export function StagePoolingView({
  reluMap,
  poolResult,
  poolStep,
  onSelectPoolStep,
  showNumbers,
  onManualPoolStep,
}) {
  const current = poolResult.steps[poolStep] || poolResult.steps[0];
  const { windowTop, windowLeft, candidates, maxVal, maxPos } = current;

  const maxAll = useMemo(() => {
    let m = 1;
    reluMap.forEach((row) =>
      row.forEach((v) => {
        if (v > m) m = v;
      })
    );
    return m;
  }, [reluMap]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 lab-subpanel p-3.5">
        <div className="text-xs text-slate-300">
          <span className="font-mono text-blue-300 font-semibold">2 × 2 MaxPool (Stride 2)</span>: extracts peak activation from each 2 × 2 quadrant, cutting spatial size by 75% (16 → 4 cells).
        </div>
        <button
          type="button"
          onClick={onManualPoolStep}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono bg-blue-500/15 text-blue-300 border border-blue-500/40 hover:bg-blue-500/25 transition-colors"
        >
          <StepForward className="w-3.5 h-3.5" />
          Next 2×2 Quadrant ({poolStep + 1}/4)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
        {/* 4x4 Rectified Grid with active 2x2 window */}
        <div className="md:col-span-5 lab-subpanel p-4 flex flex-col items-center">
          <div className="text-xs font-mono text-slate-300 font-semibold mb-3">
            Rectified Map (4 × 4)
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {reluMap.map((row, r) =>
              row.map((val, c) => {
                const inWin =
                  r >= windowTop && r < windowTop + 2 && c >= windowLeft && c < windowLeft + 2;
                const isWinner = r === maxPos.r && c === maxPos.c;
                return (
                  <div
                    key={`${r}-${c}`}
                    style={{ backgroundColor: intensityBg(val, maxAll, 'signed') }}
                    className={`w-12 h-12 rounded font-mono text-xs border flex items-center justify-center transition-all ${
                      isWinner
                        ? 'ring-2 ring-amber-400 border-amber-300 text-amber-200 font-bold scale-105 z-10'
                        : inWin
                          ? 'ring-2 ring-blue-400/80 border-blue-300 text-white'
                          : 'border-slate-700/70 text-slate-400 opacity-70'
                    }`}
                  >
                    {showNumbers ? val : isWinner ? 'MAX' : '·'}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Selection readout */}
        <div className="md:col-span-2 lab-subpanel p-3 text-center space-y-2">
          <div className="text-[10px] font-mono uppercase text-slate-400">
            Quadrant {poolStep + 1} Max
          </div>
          <div className="text-[11px] font-mono text-slate-300">
            max({candidates.map((c) => c.val).join(', ')})
          </div>
          <div className="text-lg font-mono font-bold text-amber-300">= {maxVal}</div>
          <div className="text-[10px] text-slate-400 leading-snug">
            Peak edge feature preserved; weaker clutter dropped
          </div>
        </div>

        {/* 2x2 Pooled Output Grid */}
        <div className="md:col-span-4 lab-subpanel p-4 flex flex-col items-center">
          <div className="text-xs font-mono text-amber-300 font-semibold mb-3">
            Pooled Feature Map (2 × 2)
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {poolResult.output.map((row, r) =>
              row.map((val, c) => {
                const idx = r * 2 + c;
                const isDone = idx <= poolStep;
                const isCurr = idx === poolStep;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => onSelectPoolStep(idx)}
                    style={{
                      backgroundColor: isDone
                        ? intensityBg(val, maxAll, 'signed')
                        : 'rgba(15, 23, 42, 0.7)',
                    }}
                    className={`w-16 h-16 rounded font-mono text-sm border flex items-center justify-center transition-all ${
                      isCurr
                        ? 'ring-2 ring-amber-400 border-amber-300 text-white font-bold scale-105'
                        : isDone
                          ? 'border-slate-600 text-slate-100 hover:border-amber-400/60'
                          : 'border-slate-800 text-slate-600'
                    }`}
                  >
                    {isDone ? (showNumbers ? val : '★') : '—'}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Conceptual SVG glyph inside Stage 5 layers
function HierarchyPatternGlyph({ type }) {
  if (type === 'edges') {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-24 rounded bg-slate-950 border border-slate-800">
        <line x1="18" y1="60" x2="54" y2="12" stroke="#22D3EE" strokeWidth="2.5" />
        <line x1="30" y1="62" x2="66" y2="14" stroke="#22D3EE" strokeWidth="1.5" strokeOpacity="0.65" />
        <line x1="72" y1="18" x2="105" y2="54" stroke="#38BDF8" strokeWidth="2" />
        <line x1="14" y1="36" x2="48" y2="36" stroke="#67E8F9" strokeWidth="1.5" strokeDasharray="4 3" />
      </svg>
    );
  }
  if (type === 'textures') {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-24 rounded bg-slate-950 border border-slate-800">
        {Array.from({ length: 7 }).map((_, i) => (
          <line
            key={i}
            x1={22 + i * 11}
            y1="20"
            x2={28 + i * 11}
            y2="52"
            stroke="#60A5FA"
            strokeWidth="2"
            strokeOpacity="0.85"
          />
        ))}
        <path d="M 16 18 Q 60 6 104 18" fill="none" stroke="#93C5FD" strokeWidth="2" />
        <path d="M 16 54 Q 60 66 104 54" fill="none" stroke="#93C5FD" strokeWidth="1.5" strokeOpacity="0.7" />
      </svg>
    );
  }
  if (type === 'parts') {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-24 rounded bg-slate-950 border border-slate-800">
        {/* Stylized articulated jaw prongs + L-hook silhouette */}
        <path d="M 12 46 L 44 36 L 68 24 M 44 36 L 68 48" fill="none" stroke="#A78BFA" strokeWidth="3" strokeLinecap="round" />
        <circle cx="44" cy="36" r="4" fill="#C4B5FD" />
        <path d="M 80 54 L 96 24 Q 100 16 108 22" fill="none" stroke="#F97316" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" className="w-full h-24 rounded bg-slate-950 border border-slate-800">
      {/* Abstract distributed spatial clusters */}
      <rect x="16" y="16" width="38" height="36" rx="4" fill="#F97316" fillOpacity="0.18" stroke="#F97316" strokeDasharray="3 2" />
      <rect x="64" y="14" width="42" height="44" rx="4" fill="#22D3EE" fillOpacity="0.16" stroke="#22D3EE" strokeDasharray="3 2" />
      <circle cx="35" cy="34" r="8" fill="#FB923C" fillOpacity="0.55" />
      <circle cx="85" cy="36" r="10" fill="#22D3EE" fillOpacity="0.55" />
    </svg>
  );
}

// Stage 5: Deeper Convolution Layers & Hierarchical Feature Progression
export function StageHierarchyView({ activeLayerIndex, onSelectLayer }) {
  const current = HIERARCHY_LEVELS[activeLayerIndex] || HIERARCHY_LEVELS[0];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {HIERARCHY_LEVELS.map((lvl, idx) => {
          const isActive = idx === activeLayerIndex;
          return (
            <button
              key={lvl.layer}
              type="button"
              onClick={() => onSelectLayer(idx)}
              className={`text-left lab-subpanel p-3.5 transition-all border ${
                isActive
                  ? 'border-cyan-400/70 ring-1 ring-cyan-400/40 bg-slate-900/95'
                  : 'border-slate-800 hover:border-slate-700 opacity-85'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-cyan-300">{lvl.layer}</span>
                <span className="text-[10px] font-mono text-slate-400">{lvl.resolution}</span>
              </div>
              <HierarchyPatternGlyph type={lvl.patternType} />
              <div className="mt-2.5 text-sm font-semibold text-slate-100">{lvl.stage}</div>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{lvl.description}</p>
            </button>
          );
        })}
      </div>

      {/* Receptive field intuition bar */}
      <div className="lab-subpanel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-violet-300">
            <Sparkles className="w-3.5 h-3.5" />
            Active Focus: {current.layer} — {current.stage}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            As spatial height and width shrink from early layers to deep layers, channel depth grows (64 → 128 → 256 → 512+). Each deeper neuron integrates information from a wider surgical field of view.
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
          {['Edges', 'Textures', 'Tool Parts', 'Structure'].map((label, i) => (
            <React.Fragment key={label}>
              <span
                className={`px-2 py-1 rounded border ${
                  i === activeLayerIndex
                    ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                {label}
              </span>
              {i < 3 && <ArrowRight className="w-3 h-3 text-slate-600" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

// Conceptual feature-map heat visualization per filter channel (Stage 6)
function FilterMapThumbnail({ mode, color }) {
  return (
    <svg viewBox="0 0 120 74" className="w-full h-24 rounded bg-slate-950 border border-slate-800">
      {mode === 'edges' && (
        <>
          <line x1="16" y1="58" x2="72" y2="24" stroke={color} strokeWidth="2.5" />
          <line x1="20" y1="64" x2="76" y2="30" stroke={color} strokeWidth="1.5" strokeOpacity="0.6" />
          <line x1="88" y1="58" x2="62" y2="22" stroke={color} strokeWidth="2.5" />
        </>
      )}
      {mode === 'specular' && (
        <>
          <ellipse cx="44" cy="40" rx="18" ry="6" transform="rotate(-30 44 40)" fill={color} fillOpacity="0.35" stroke={color} />
          <ellipse cx="76" cy="34" rx="12" ry="4" transform="rotate(42 76 34)" fill={color} fillOpacity="0.35" stroke={color} />
        </>
      )}
      {mode === 'tips' && (
        <>
          <circle cx="72" cy="24" r="11" fill={color} fillOpacity="0.32" stroke={color} />
          <circle cx="62" cy="22" r="8" fill={color} fillOpacity="0.25" stroke={color} />
          <circle cx="80" cy="44" r="9" fill={color} fillOpacity="0.28" stroke={color} />
        </>
      )}
      {mode === 'coarse' && (
        <>
          <rect x="18" y="18" width="46" height="40" rx="6" fill={color} fillOpacity="0.25" stroke={color} />
          <rect x="66" y="16" width="38" height="44" rx="6" fill={color} fillOpacity="0.2" stroke={color} />
        </>
      )}
    </svg>
  );
}

// Stage 6: Final Multi-Channel Feature Maps + Surgical Instrument Connection
export function StageOutputsView() {
  return (
    <div className="space-y-5">
      {/* Multi-channel feature bank */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-300">
            Illustrative Parallel Feature Map Channels (Not Single-Tool Detectors)
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            Combined C × H × W tensor feeds detection heads
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {OUTPUT_FILTER_BANK.map((f) => (
            <div key={f.id} className="lab-subpanel p-3 space-y-2">
              <FilterMapThumbnail mode={f.mode} color={f.color} />
              <div className="text-xs font-mono font-semibold text-slate-100">{f.title}</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{f.focus}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Surgical Instrument Domain Connection */}
      <div className="lab-subpanel p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-300 font-semibold">
            How Distributed Feature Maps Help Distinguish Surgical Instruments
          </span>
          <span className="text-[11px] text-slate-400">
            Classification relies on all feature channels together
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {SURGICAL_INSTRUMENTS.map((tool) => (
            <div
              key={tool.name}
              className="rounded border border-slate-800 bg-slate-950/75 p-3 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-100">{tool.name}</span>
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              </div>
              <ul className="space-y-1 text-[11px] text-slate-300">
                {tool.cues.map((cue) => (
                  <li key={cue} className="flex items-start gap-1.5">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-slate-400 border-t border-slate-800 pt-2 leading-relaxed">
                {tool.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
