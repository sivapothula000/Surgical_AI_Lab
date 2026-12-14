import React, { useState } from 'react';
import { X, Compass, MousePointerClick, ArrowRightLeft, Layers, ChevronRight, ChevronLeft } from 'lucide-react';

const TOUR_STEPS = [
  {
    title: '1. Recommended Learning Path',
    icon: Compass,
    accent: 'text-emerald-300',
    description:
      'Use the top navigation bar (or Overview cards) to move in sequence: start at CNN Explorer for feature basics, then YOLO Explorer, then RT-DETR Explorer.',
    bullets: [
      'CNN Explorer: Pixels, 3×3 convolution kernels, ReLU, and pooling.',
      'YOLO & RT-DETR Explorers: Complete end-to-end surgical instrument detection pipelines.',
      'Metrics Lab & Experiments: Understand IoU/mAP formulas vs imported model runs.',
    ],
  },
  {
    title: '2. Click Any Highlighted Block',
    icon: MousePointerClick,
    accent: 'text-cyan-300',
    description:
      'Every architecture diagram is interactive. Click directly on any block in the diagram—or use Previous stage / Next stage—to step through the pipeline.',
    bullets: [
      'Active stages glow and show their exact Stage number (e.g., Stage 3 of 7).',
      'Watch the surgical frame preview update simultaneously for that stage.',
    ],
  },
  {
    title: '3. Read Visual Input → Output First',
    icon: ArrowRightLeft,
    accent: 'text-violet-300',
    description:
      'Each stage starts with a single-sentence Purpose and its visual Input → Output transformation. Need deeper math? Click "Technical detail (optional)" only when wanted.',
    bullets: [
      'Basic: 1-sentence plain-English role.',
      'Visual: Live canvas / heatmap / box refinement updates.',
      'Technical detail: Hidden by default so screens stay clean.',
    ],
  },
  {
    title: '4. Illustrative vs Experimental Data',
    icon: Layers,
    accent: 'text-amber-300',
    description:
      'Learning diagrams and synthetic bounding boxes are always labeled ILLUSTRATIVE. Genuine project metrics live only on the Experiments page once imported.',
    bullets: [
      'ILLUSTRATIVE: Educational examples teaching architecture mechanics.',
      'PENDING / EXPERIMENTAL: Real Kaggle validation exports on the Experiments tab.',
    ],
  },
];

export default function GuidedTourModal({ isOpen, onClose }) {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const current = TOUR_STEPS[step];
  const Icon = current.icon;
  const isLast = step === TOUR_STEPS.length - 1;

  const finishTour = () => {
    try {
      localStorage.setItem('surgical_ai_lab_tour_done', '1');
    } catch {
      // ignore storage errors
    }
    setStep(0);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="How to Explore Surgical AI Lab"
    >
      <div className="lab-panel max-w-lg w-full border-cyan-500/40 overflow-hidden shadow-2xl">
        <div className="px-5 py-3.5 border-b border-[#1E2D4A] bg-[#10192B] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 uppercase tracking-wider">
            <Compass className="w-4 h-4" />
            How to Explore · Step {step + 1} of {TOUR_STEPS.length}
          </div>
          <button
            type="button"
            onClick={finishTour}
            className="text-slate-400 hover:text-white p-1 rounded"
            aria-label="Close guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded bg-[#10192B] border border-[#1E2D4A]">
              <Icon className={`w-5 h-5 ${current.accent}`} />
            </div>
            <h2 className="text-base font-bold text-slate-100">{current.title}</h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{current.description}</p>

          <ul className="space-y-2 lab-subpanel p-3.5 text-xs text-slate-300">
            {current.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>

          {/* Progress Dots */}
          <div className="flex items-center justify-between pt-2 border-t border-[#1E2D4A]">
            <div className="flex items-center gap-1.5">
              {TOUR_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Tour step ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === step ? 'w-6 bg-cyan-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs border border-[#2C426B] bg-[#10192B] text-slate-300 hover:text-white"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishTour}
                  className="px-3 py-1.5 rounded text-xs text-slate-400 hover:text-slate-200"
                >
                  Skip tour
                </button>
              )}

              {!isLast ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-[#060A13]"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishTour}
                  className="px-4 py-1.5 rounded text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-[#060A13]"
                >
                  Start Exploring
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
