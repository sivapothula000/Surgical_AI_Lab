import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Cpu,
  Network,
  Sliders,
  BarChart3,
  BookOpen,
  ArrowRight,
  Layers,
  Eye,
  Zap,
  ShieldAlert,
} from 'lucide-react';
import SurgicalSceneCanvas from '../components/SurgicalSceneCanvas';

const SAMPLE_FINAL_BOXES = [
  { x: 0.28, y: 0.40, w: 0.16, h: 0.18, label: 'Grasper', conf: 0.942, color: '#22D3EE' },
  { x: 0.54, y: 0.32, w: 0.14, h: 0.17, label: 'Hook', conf: 0.918, color: '#F97316' },
  { x: 0.49, y: 0.56, w: 0.15, h: 0.17, label: 'Scissors', conf: 0.886, color: '#A78BFA' },
];

const CHALLENGES = [
  {
    title: 'Specular Highlights & Wet Tissue',
    desc: 'Laparoscopic light sources reflect intensely off saline, blood, and metallic shafts, creating false edge gradients.',
    icon: Eye,
    accent: 'text-cyan-400',
  },
  {
    title: 'Surgical Smoke & Motion Blur',
    desc: 'Electrocautery plumes obscure distal instrument tips while rapid camera panning degrades fine spatial features.',
    icon: ShieldAlert,
    accent: 'text-orange-400',
  },
  {
    title: 'Bifurcated Articulated Jaws',
    desc: 'Open scissors and Maryland graspers split into thin prongs that standard pooling layers can merge or miss.',
    icon: Layers,
    accent: 'text-violet-400',
  },
  {
    title: 'Real-Time Intraoperative Latency',
    desc: 'Clinical decision support requires high frame rates (>30 FPS) alongside tight localization accuracy.',
    icon: Zap,
    accent: 'text-emerald-400',
  },
];

const MODULES = [
  {
    to: '/cnn',
    title: 'Interactive CNN: From Pixels to Features',
    badge: 'CNN Foundations',
    desc: 'Explore how Convolutional Neural Networks transform raw image pixels into hierarchical visual representations through kernels, ReLU, and pooling.',
    icon: Layers,
    border: 'hover:border-emerald-500/60',
    color: 'text-emerald-400',
  },
  {
    to: '/yolo',
    title: 'YOLO Architecture Explorer',
    badge: 'YOLOv8 & YOLO11',
    desc: 'Step-by-step interactive walkthrough of CNN backbone feature extraction, PAN-FPN neck fusion, decoupled anchor-free head, and Non-Maximum Suppression.',
    icon: Cpu,
    border: 'hover:border-cyan-500/60',
    color: 'text-cyan-400',
  },
  {
    to: '/rtdetr',
    title: 'RT-DETR Architecture Explorer',
    badge: 'CVPR 2024 · NMS-Free',
    desc: 'Explore AIFI intra-scale self-attention, CCFM cross-scale fusion, uncertainty-minimal query selection, and iterative transformer decoder refinement.',
    icon: Network,
    border: 'hover:border-violet-500/60',
    color: 'text-violet-400',
  },
  {
    to: '/metrics',
    title: 'Evaluation Metrics Laboratory',
    badge: 'Interactive Math',
    desc: 'Manipulate bounding boxes to compute IoU in real time, tune NMS thresholds, and inspect Precision, Recall, PR curves, and mAP@0.5:0.95.',
    icon: Sliders,
    border: 'hover:border-blue-500/60',
    color: 'text-blue-400',
  },
  {
    to: '/experiments',
    title: 'Experiment Results & Gallery',
    badge: 'Kaggle Import Ready',
    desc: 'Compare YOLOv8, YOLO11, and RT-DETR across precision, recall, mAP, FPS, and surgical robustness augmentations via JSON/CSV export ingestion.',
    icon: BarChart3,
    border: 'hover:border-orange-500/60',
    color: 'text-orange-400',
  },
  {
    to: '/papers',
    title: 'Research Papers & References',
    badge: '3 Core Studies',
    desc: 'Structured synthesis of RT-DETR (CVPR 2024), DBH-YOLO (IJCARS 2024), and Enhancing YOLO for Laparoscopic Tools (IJCARS 2025).',
    icon: BookOpen,
    border: 'hover:border-emerald-500/60',
    color: 'text-emerald-400',
  },
];

const MODEL_MATRIX = [
  {
    model: 'YOLOv8',
    backbone: 'CSPDarknet-inspired with C2f + SPPF',
    neckEncoder: 'PAN-FPN with C2f blocks',
    headDecoder: 'Decoupled Anchor-Free Head + DFL',
    postProc: 'Confidence Filter + Greedy NMS',
    highlight: 'text-cyan-300',
  },
  {
    model: 'YOLO11',
    backbone: 'C3k2 blocks + SPPF + C2PSA spatial attention',
    neckEncoder: 'PAN-FPN with C3k2 feature fusion',
    headDecoder: 'Decoupled Head (DWConv in cls branch)',
    postProc: 'Confidence Filter + Greedy NMS',
    highlight: 'text-blue-300',
  },
  {
    model: 'RT-DETR',
    backbone: 'HGNetv2 / ResNet multi-scale CNN (S3, S4, S5)',
    neckEncoder: 'Hybrid Encoder (AIFI on S5 + CCFM)',
    headDecoder: 'Uncertainty-Minimal Queries + Transformer Decoder',
    postProc: 'End-to-End 1-to-1 Set Output (NMS-Free)',
    highlight: 'text-violet-300',
  },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Hero Research Banner */}
      <section className="lab-panel p-5 sm:p-7 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              ACADEMIC RECITATION · COMPUTER VISION IN MINIMALLY INVASIVE SURGERY
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-slate-50 leading-tight">
              Surgical Instrument Detection:
              <span className="block text-cyan-400 mt-1">
                Internal Architecture & Evaluation Lab
              </span>
            </h1>

            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              An interactive visual companion designed for live academic demonstration. Inspect how single-stage CNN detectors (<strong className="text-slate-100">YOLOv8</strong>, <strong className="text-slate-100">YOLO11</strong>) and real-time detection transformers (<strong className="text-slate-100">RT-DETR</strong>) extract multi-scale features, fuse spatial context, localize articulated surgical instruments, and produce calibrated detections.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/yolo"
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-[#060A13] font-semibold text-xs transition-colors"
              >
                <Cpu className="w-4 h-4" />
                Launch YOLO Explorer
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/rtdetr"
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#10192B] hover:bg-[#162138] text-violet-300 border border-violet-500/40 font-semibold text-xs transition-colors"
              >
                <Network className="w-4 h-4" />
                Launch RT-DETR Explorer
              </Link>
              <Link
                to="/metrics"
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#10192B] hover:bg-[#162138] text-slate-200 border border-[#2C426B] font-medium text-xs transition-colors"
              >
                <Sliders className="w-4 h-4" />
                Metrics Lab
              </Link>
            </div>
          </div>

          {/* Right Live Illustrative Frame Preview */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lab-subpanel p-3"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                <span>ILLUSTRATIVE LAPAROSCOPIC DETECTION VIEW</span>
                <span className="text-emerald-400">3 TOOLS</span>
              </div>
              <div className="w-full overflow-hidden rounded">
                <SurgicalSceneCanvas
                  width={460}
                  height={280}
                  finalBoxes={SAMPLE_FINAL_BOXES}
                  className="w-full h-auto"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Sample synthetic frame for architecture walkthrough</span>
                <span>640 × 640 input tensor</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Clinical Vision Challenges */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono uppercase tracking-wider text-slate-300">
            01 · Why Surgical Instrument Detection Is Challenging
          </h2>
          <span className="text-[11px] font-mono text-slate-500">Laparoscopic Domain Constraints</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CHALLENGES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="lab-panel p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${item.accent}`} />
                  <h3 className="text-xs font-semibold text-slate-100">{item.title}</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Architectural Comparison Table */}
      <section className="lab-panel overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1E2D4A] bg-[#10192B] flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200">
            02 · Evaluated Model Architectures (Paradigm Summary)
          </h2>
          <span className="text-[11px] font-mono text-slate-400">CNN Single-Stage vs Hybrid Transformer</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060A13] text-[11px] font-mono uppercase text-slate-400 border-b border-[#1E2D4A]">
              <tr>
                <th className="px-4 py-2.5">Model</th>
                <th className="px-4 py-2.5">Backbone</th>
                <th className="px-4 py-2.5">Neck / Encoder</th>
                <th className="px-4 py-2.5">Head / Decoder</th>
                <th className="px-4 py-2.5">Post-Processing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]">
              {MODEL_MATRIX.map((row) => (
                <tr key={row.model} className="hover:bg-[#10192B]/60 transition-colors">
                  <td className={`px-4 py-3 font-mono font-semibold ${row.highlight}`}>{row.model}</td>
                  <td className="px-4 py-3 text-slate-300">{row.backbone}</td>
                  <td className="px-4 py-3 text-slate-300">{row.neckEncoder}</td>
                  <td className="px-4 py-3 text-slate-300">{row.headDecoder}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-200">{row.postProc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lab Modules */}
      <section className="space-y-3">
        <h2 className="text-sm font-mono uppercase tracking-wider text-slate-300">
          03 · Interactive Laboratory Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className={`lab-panel p-4 flex flex-col justify-between transition-all ${mod.border} group`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded bg-[#10192B] border border-[#1E2D4A] ${mod.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#10192B] border border-[#1E2D4A] text-slate-400">
                      {mod.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-[#1E2D4A] flex items-center justify-between text-[11px] font-mono text-slate-400 group-hover:text-cyan-300">
                  <span>Open Module</span>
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
