import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Cpu } from 'lucide-react';

/**
 * Clean progressive-disclosure side panel for selected architecture components.
 * Default view stays compact for beginners (Name, Purpose, Input -> Output, Key detail),
 * while optional technical detail expands on demand.
 */
export default function CompactStagePanel({
  stageNumber,
  totalStages,
  componentName,
  fullTerm, // optional abbreviation expansion, e.g. "Attention-based Feature Interaction"
  purpose,
  inputLabel,
  outputLabel,
  keyDetail,
  technicalDetail, // optional string or { equation, note }
  accent = 'cyan', // 'cyan' | 'violet' | 'emerald'
  statusLabel = 'ILLUSTRATIVE',
}) {
  const [expanded, setExpanded] = useState(false);

  const accentClasses = {
    cyan: {
      borderLeft: 'border-l-cyan-400',
      icon: 'text-cyan-400',
      tag: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    },
    violet: {
      borderLeft: 'border-l-violet-400',
      icon: 'text-violet-400',
      tag: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
    },
    emerald: {
      borderLeft: 'border-l-emerald-400',
      icon: 'text-emerald-400',
      tag: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    },
  }[accent] || {
    borderLeft: 'border-l-cyan-400',
    icon: 'text-cyan-400',
    tag: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
  };

  return (
    <aside className="lab-panel overflow-hidden flex flex-col">
      {/* Selected Component Header */}
      <div className={`px-4 py-3 border-b border-[#1E2D4A] bg-[#10192B] border-l-2 ${accentClasses.borderLeft}`}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Stage {stageNumber} of {totalStages}
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
            {statusLabel}
          </span>
        </div>
        <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2 leading-snug">
          <Cpu className={`w-4 h-4 shrink-0 ${accentClasses.icon}`} />
          <span>{componentName}</span>
        </h2>
        {fullTerm && (
          <div className="text-[11px] font-mono text-slate-400 mt-0.5 pl-6">
            {fullTerm}
          </div>
        )}
      </div>

      {/* Compact Core Body */}
      <div className="p-4 space-y-3.5 text-xs">
        {/* Purpose */}
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
            Purpose
          </div>
          <p className="text-sm text-slate-100 leading-relaxed">{purpose}</p>
        </div>

        {/* Visual Input -> Output */}
        <div className="lab-subpanel p-3 space-y-2">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Visual Input → Output
          </div>
          <div className="grid grid-cols-[1fr,auto,1fr] items-center gap-2 font-mono text-[11px]">
            <div className="p-2 rounded bg-[#060A13] border border-[#1E2D4A]">
              <div className="text-[9px] text-slate-500 uppercase mb-0.5">Input</div>
              <div className="text-cyan-300 break-words">{inputLabel}</div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
            <div className="p-2 rounded bg-[#060A13] border border-[#1E2D4A]">
              <div className="text-[9px] text-slate-500 uppercase mb-0.5">Output</div>
              <div className="text-orange-300 break-words">{outputLabel}</div>
            </div>
          </div>
        </div>

        {/* Single Key Detail */}
        {keyDetail && (
          <div className="rounded bg-[#0B1220] border border-[#1E2D4A] px-3 py-2.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 block mb-0.5">
              Key detail
            </span>
            <p className="text-slate-300 leading-relaxed">{keyDetail}</p>
          </div>
        )}

        {/* Progressive Disclosure: Optional Technical Detail */}
        {technicalDetail && (
          <div className="border border-[#1E2D4A] rounded bg-[#060A13]/70 overflow-hidden">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-[#10192B] transition-colors"
            >
              <span className="text-[11px] font-mono text-slate-300">
                Technical detail (optional)
              </span>
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
            {expanded && (
              <div className="px-3 pb-3 pt-2 border-t border-[#1E2D4A] space-y-2 text-[11px] text-slate-300">
                {typeof technicalDetail === 'string' ? (
                  <p className="leading-relaxed">{technicalDetail}</p>
                ) : (
                  <>
                    {technicalDetail.equation && (
                      <div className="p-2 rounded bg-[#0B1220] border border-[#2C426B] font-mono text-cyan-200 overflow-x-auto">
                        {technicalDetail.equation}
                      </div>
                    )}
                    {technicalDetail.note && (
                      <p className="leading-relaxed">{technicalDetail.note}</p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
