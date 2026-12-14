import React from 'react';
import { BookOpen, ExternalLink, Stethoscope } from 'lucide-react';
import { RESEARCH_PAPERS } from '../data/papersData';

export default function PapersPage() {
  return (
    <div className="space-y-5">
      <div className="lab-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            Research Papers & References
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Core peer-reviewed papers supporting our surgical instrument detection architectures.
          </p>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 self-start sm:self-auto">
          3 CORE STUDIES
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {RESEARCH_PAPERS.map((paper, index) => {
          const badgeStyle =
            paper.accent === 'violet'
              ? 'bg-violet-500/15 text-violet-300 border-violet-500/30'
              : paper.accent === 'orange'
                ? 'bg-orange-500/15 text-orange-300 border-orange-500/30'
                : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';

          return (
            <article key={paper.id} className="lab-panel p-5 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-500">0{index + 1}</span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${badgeStyle}`}>
                      {paper.tag}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-100 leading-snug">
                    {paper.title}
                  </h2>
                  <p className="text-xs text-slate-300">{paper.authors}</p>
                  <p className="text-[11px] font-mono text-slate-400">{paper.venue}</p>
                </div>

                <a
                  href={paper.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#10192B] hover:bg-[#162138] border border-[#2C426B] text-cyan-300 text-xs font-mono shrink-0 self-start"
                >
                  <span>{paper.linkLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="lab-subpanel p-3 flex items-start gap-2.5 text-xs border-l-2 border-l-emerald-500/70">
                <Stethoscope className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-slate-300 leading-relaxed">
                  <strong className="text-emerald-300">Relevance: </strong>
                  {paper.surgicalRelevance}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
