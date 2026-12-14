import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Cpu,
  Lightbulb,
  AlertCircle,
  Stethoscope,
  Layers,
  Info,
} from 'lucide-react';

function HighlightTerms({ text }) {
  if (!text) return null;
  // Highlights text wrapped in `backticks` or **bold**
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={idx}
              className="font-mono text-[11px] px-1 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-semibold text-slate-100">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}

export default function ExplanationPanel({ data, accent = 'cyan' }) {
  const [showTechnical, setShowTechnical] = useState(false);

  if (!data) return null;

  const accentStyles = {
    cyan: {
      badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
      borderLeft: 'border-l-cyan-400',
      heading: 'text-cyan-300',
    },
    violet: {
      badge: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
      borderLeft: 'border-l-violet-400',
      heading: 'text-violet-300',
    },
    orange: {
      badge: 'bg-orange-500/10 text-orange-300 border-orange-500/30',
      borderLeft: 'border-l-orange-400',
      heading: 'text-orange-300',
    },
  }[accent] || {
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    borderLeft: 'border-l-cyan-400',
    heading: 'text-cyan-300',
  };

  return (
    <aside className="lab-panel flex flex-col h-full overflow-hidden">
      {/* Header: 1. Component Name */}
      <div className={`px-4 py-3 border-b border-[#1E2D4A] bg-[#10192B] border-l-2 ${accentStyles.borderLeft}`}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Selected Component · Stage {data.stageIndex}
          </span>
          {data.versionTag && (
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${accentStyles.badge}`}>
              {data.versionTag}
            </span>
          )}
        </div>
        <h2 className="text-base font-semibold text-slate-100 leading-snug flex items-center gap-2">
          <Cpu className={`w-4 h-4 shrink-0 ${accentStyles.heading}`} />
          <span>{data.componentName}</span>
        </h2>
      </div>

      {/* Scrollable body */}
      <div className="p-4 space-y-3.5 overflow-y-auto flex-1 text-xs leading-relaxed">
        {/* 2. Main Purpose */}
        <section className="lab-subpanel p-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
            <Info className="w-3 h-3 text-cyan-400" />
            Main Purpose
          </div>
          <p className="text-slate-100 text-[13px] font-medium">
            <HighlightTerms text={data.mainPurpose} />
          </p>
        </section>

        {/* 3. How It Works */}
        <section>
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-blue-400" />
            How It Works
          </div>
          <ul className="space-y-1.5 pl-1">
            {data.howItWorks.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-slate-300">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                <span>
                  <HighlightTerms text={item} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Why Is It Important? */}
        <section className="lab-subpanel p-3 border-l-2 border-l-blue-500/70">
          <div className="text-[10px] font-mono uppercase tracking-wider text-blue-300 mb-1 flex items-center gap-1.5">
            <AlertCircle className="w-3 h-3" />
            Why Is It Important?
          </div>
          <p className="text-slate-300">
            <HighlightTerms text={data.whyImportant} />
          </p>
        </section>

        {/* 5. Simple Example */}
        <section className="lab-subpanel p-3 border-l-2 border-l-emerald-500/70">
          <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 mb-1 flex items-center gap-1.5">
            <Stethoscope className="w-3 h-3" />
            Surgical Example
          </div>
          <p className="text-slate-300">
            <HighlightTerms text={data.simpleExample} />
          </p>
        </section>

        {/* 6. Input -> Output */}
        <section className="lab-subpanel p-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Input → Output Tensor Flow
          </div>
          <div className="grid grid-cols-[1fr,auto,1fr] items-center gap-2 text-[11px] font-mono">
            <div className="p-2 rounded bg-[#060A13] border border-[#1E2D4A] text-slate-300 break-words">
              <div className="text-[9px] text-slate-500 uppercase mb-0.5">Input</div>
              <div className="text-cyan-300">{data.inputOutput.input}</div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="p-2 rounded bg-[#060A13] border border-[#1E2D4A] text-slate-300 break-words">
              <div className="text-[9px] text-slate-500 uppercase mb-0.5">Output</div>
              <div className="text-orange-300">{data.inputOutput.output}</div>
            </div>
          </div>
        </section>

        {/* 7. Technical Insight (Expandable) */}
        {data.technicalInsight && (
          <section className="border border-[#1E2D4A] rounded bg-[#060A13]/70 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowTechnical((prev) => !prev)}
              className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-[#10192B] transition-colors"
            >
              <span className="text-[11px] font-mono uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                Technical Insight (Expand Details)
              </span>
              {showTechnical ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>
            {showTechnical && (
              <div className="px-3 pb-3 pt-1 border-t border-[#1E2D4A] space-y-2 text-[11px] text-slate-300">
                {data.technicalInsight.equation && (
                  <div className="p-2 rounded bg-[#0B1220] border border-violet-500/30 font-mono text-violet-200 overflow-x-auto">
                    {data.technicalInsight.equation}
                  </div>
                )}
                {data.technicalInsight.details && (
                  <p className="text-slate-300">
                    <HighlightTerms text={data.technicalInsight.details} />
                  </p>
                )}
                {data.technicalInsight.versionDiff && (
                  <div className="p-2 rounded bg-[#10192B] border border-[#2C426B] text-slate-300">
                    <span className="font-mono text-[10px] text-amber-300 uppercase block mb-0.5">
                      Implementation Note
                    </span>
                    <HighlightTerms text={data.technicalInsight.versionDiff} />
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </aside>
  );
}
