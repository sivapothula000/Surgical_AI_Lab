import React from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  Network,
  Sliders,
  BarChart3,
  BookOpen,
  ArrowRight,
  Layers,
  HelpCircle,
} from 'lucide-react';
import SurgicalSceneCanvas from '../components/SurgicalSceneCanvas';

const SAMPLE_FINAL_BOXES = [
  { x: 0.28, y: 0.40, w: 0.16, h: 0.18, label: 'Grasper', conf: 0.942, color: '#22D3EE' },
  { x: 0.54, y: 0.32, w: 0.14, h: 0.17, label: 'Hook', conf: 0.918, color: '#F97316' },
  { x: 0.49, y: 0.56, w: 0.15, h: 0.17, label: 'Scissors', conf: 0.886, color: '#A78BFA' },
];

const SEQUENCE_MODULES = [
  {
    step: 1,
    to: '/cnn',
    title: 'CNN Explorer',
    desc: 'Understand how images become visual features.',
    tag: 'START HERE · EDUCATIONAL',
    tagClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    icon: Layers,
    color: 'text-emerald-400',
    border: 'border-emerald-500/40 hover:border-emerald-400',
  },
  {
    step: 2,
    to: '/yolo',
    title: 'YOLO Explorer',
    desc: 'See how instruments are detected using bounding boxes.',
    tag: 'YOLOv8 · YOLO11',
    tagClass: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    icon: Cpu,
    color: 'text-cyan-400',
    border: 'hover:border-cyan-500/60',
  },
  {
    step: 3,
    to: '/rtdetr',
    title: 'RT-DETR Explorer',
    desc: 'Explore transformer-based detection.',
    tag: 'TRANSFORMER · NMS-FREE',
    tagClass: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
    icon: Network,
    color: 'text-violet-400',
    border: 'hover:border-violet-500/60',
  },
  {
    step: 4,
    to: '/metrics',
    title: 'Metrics Lab',
    desc: 'Understand how detection accuracy is measured.',
    tag: 'ILLUSTRATIVE MATH',
    tagClass: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
    icon: Sliders,
    color: 'text-blue-400',
    border: 'hover:border-blue-500/60',
  },
  {
    step: 5,
    to: '/experiments',
    title: 'Experiments',
    desc: 'View independent test-set results for YOLOv8n and YOLO11n, plus RT-DETR future work.',
    tag: 'TEST RESULTS · IMPORT',
    tagClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    icon: BarChart3,
    color: 'text-orange-400',
    border: 'hover:border-orange-500/60',
  },
  {
    step: 6,
    to: '/papers',
    title: 'Papers',
    desc: 'Explore the supporting research.',
    tag: '3 CORE STUDIES',
    tagClass: 'bg-slate-800 text-slate-300 border-slate-700',
    icon: BookOpen,
    color: 'text-slate-300',
    border: 'hover:border-slate-500',
  },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Visualization-Oriented Laboratory Entrance */}
      <section className="lab-panel p-5 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono">
              SURGICAL AI LAB · INTERACTIVE VISUALIZATION
            </span>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 leading-tight">
              Surgical Instrument Detection
              <span className="block text-cyan-400 text-xl sm:text-2xl mt-1">
                From Pixels to Transformer Architectures
              </span>
            </h1>

            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Explore how AI detects surgical instruments. Start with CNN fundamentals, understand YOLO detection, and explore the RT-DETR architecture through interactive visualizations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/cnn"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-[#060A13] font-semibold text-xs transition-colors"
              >
                <Layers className="w-4 h-4" />
                Start Here: CNN Explorer
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-lab-tour'))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded bg-[#10192B] hover:bg-[#162138] text-slate-200 border border-[#2C426B] font-medium text-xs transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                How to Explore
              </button>
            </div>
          </div>

          {/* Single Representative Surgical Visualization */}
          <div className="lg:col-span-5">
            <div className="lab-subpanel p-3 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-400">SURGICAL SCENE EXAMPLE</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  ILLUSTRATIVE
                </span>
              </div>
              <div className="w-full overflow-hidden rounded border border-[#1E2D4A]">
                <SurgicalSceneCanvas
                  width={460}
                  height={270}
                  finalBoxes={SAMPLE_FINAL_BOXES}
                  className="w-full h-auto"
                />
              </div>
              <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span>640 × 640 Input Frame</span>
                <span className="text-slate-300">Grasper · Hook · Scissors</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended 6-Step Exploration Sequence */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono uppercase tracking-wider text-slate-200">
            Recommended Exploration Sequence
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            Follow steps 1 → 6 or jump directly to any module
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SEQUENCE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className={`lab-panel p-4 flex flex-col justify-between transition-all ${mod.border} group`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded bg-[#060A13] border border-[#1E2D4A] flex items-center justify-center font-mono text-xs font-bold text-slate-200">
                        {mod.step}
                      </span>
                      <div className={`p-1.5 rounded bg-[#10192B] border border-[#1E2D4A] ${mod.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${mod.tagClass}`}>
                      {mod.tag}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#1E2D4A] flex items-center justify-between text-[11px] font-mono text-slate-400 group-hover:text-cyan-300">
                  <span>Open {mod.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
