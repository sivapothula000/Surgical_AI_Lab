import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

/**
 * Shared beginner-friendly header and numbered stage stepper used across CNN, YOLO, and RT-DETR Explorers.
 */
export default function StageExplorerControls({
  title,
  subtitle,
  badgeText,
  badgeTone = 'cyan', // 'cyan' | 'violet' | 'emerald'
  stages = [], // array of { id, shortLabel }
  stageIndex,
  onSelectStageIndex,
  onPrev,
  onNext,
  rightControls = null, // optional version toggle or Play/Pause
  extraControls = null, // optional secondary toggle (e.g. Show values)
}) {
  const total = stages.length;
  const isFirst = stageIndex === 0;
  const isLast = stageIndex === total - 1;

  const toneClasses = {
    cyan: {
      badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
      nextBtn: 'bg-cyan-500 hover:bg-cyan-400 text-[#060A13]',
      activePill: 'bg-cyan-500/20 border-cyan-400 text-cyan-100',
      passedPill: 'bg-[#10192B] border-cyan-500/35 text-slate-200',
      bar: 'from-cyan-400 to-blue-400',
    },
    violet: {
      badge: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
      nextBtn: 'bg-violet-500 hover:bg-violet-400 text-white',
      activePill: 'bg-violet-500/20 border-violet-400 text-violet-100',
      passedPill: 'bg-[#10192B] border-violet-500/35 text-slate-200',
      bar: 'from-violet-400 to-cyan-400',
    },
    emerald: {
      badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
      nextBtn: 'bg-emerald-500 hover:bg-emerald-400 text-[#060A13]',
      activePill: 'bg-emerald-500/20 border-emerald-400 text-emerald-100',
      passedPill: 'bg-[#10192B] border-emerald-500/35 text-slate-200',
      bar: 'from-emerald-400 to-cyan-400',
    },
  }[badgeTone] || {
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    nextBtn: 'bg-cyan-500 hover:bg-cyan-400 text-[#060A13]',
    activePill: 'bg-cyan-500/20 border-cyan-400 text-cyan-100',
    passedPill: 'bg-[#10192B] border-cyan-500/35 text-slate-200',
    bar: 'from-cyan-400 to-blue-400',
  };

  const progressPct = total > 0 ? ((stageIndex + 1) / total) * 100 : 0;

  return (
    <div className="lab-panel p-4 space-y-3">
      {/* Top Row: Heading + Consistent Stage Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-cyan-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to overview
            </Link>
            <span className="text-slate-700">·</span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${toneClasses.badge}`}>
              {badgeText}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-100 tracking-tight">{title}</h1>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {rightControls}

          <button
            type="button"
            onClick={onPrev}
            disabled={isFirst}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium bg-[#10192B] border border-[#2C426B] text-slate-200 hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous stage
          </button>

          {extraControls}

          {!isLast ? (
            <button
              type="button"
              onClick={onNext}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${toneClasses.nextBtn}`}
            >
              Next stage
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Pipeline Complete
            </span>
          )}
        </div>
      </div>

      {/* Numbered Stage Strip */}
      <div className="space-y-2 pt-1 border-t border-[#1E2D4A]">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-slate-400">Select a stage to explore</span>
          <span className="text-slate-200 font-semibold">
            Stage {stageIndex + 1} of {total}
            {isLast ? ' · Complete' : ''}
          </span>
        </div>

        <div className="h-1 w-full rounded-full bg-[#060A13] overflow-hidden border border-[#1E2D4A]">
          <div
            className={`h-full bg-gradient-to-r ${toneClasses.bar} transition-all duration-300`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {stages.map((st, idx) => {
            const active = idx === stageIndex;
            const passed = idx < stageIndex;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStageIndex(idx)}
                className={`px-2.5 py-1.5 rounded text-[11px] font-mono whitespace-nowrap border transition-all ${
                  active
                    ? `${toneClasses.activePill} font-semibold shadow-sm`
                    : passed
                      ? toneClasses.passedPill
                      : 'bg-[#060A13] border-[#1E2D4A] text-slate-400 hover:text-slate-200 hover:border-slate-600'
                }`}
              >
                {idx + 1}. {st.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
