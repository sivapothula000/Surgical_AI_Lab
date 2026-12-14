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
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import RtdetrDiagramSVG from '../components/RtdetrDiagramSVG';
import ExplanationPanel from '../components/ExplanationPanel';
import SurgicalSceneCanvas from '../components/SurgicalSceneCanvas';
import {
  RTDETR_STAGES_ORDER,
  RTDETR_STAGE_LABELS,
  RTDETR_COMPONENT_DATA,
} from '../data/rtdetrArchitectureData';

// Illustrative query evolution across decoder layers L1 -> L6
function getDecoderLayerState(layer) {
  const tightness = (layer - 1) / 5; // 0 to 1
  const boxes = [
    {
      x: 0.28 - (1 - tightness) * 0.03,
      y: 0.40 - (1 - tightness) * 0.03,
      w: 0.16 + (1 - tightness) * 0.06,
      h: 0.18 + (1 - tightness) * 0.06,
      label: `Q#12 Grasper`,
      conf: 0.72 + tightness * 0.23,
      status: 'retained',
      color: '#22D3EE',
    },
    {
      x: 0.54 - (1 - tightness) * 0.025,
      y: 0.32 - (1 - tightness) * 0.02,
      w: 0.14 + (1 - tightness) * 0.05,
      h: 0.17 + (1 - tightness) * 0.05,
      label: `Q#47 Hook`,
      conf: 0.68 + tightness * 0.25,
      status: 'retained',
      color: '#F97316',
    },
    {
      x: 0.49 - (1 - tightness) * 0.02,
      y: 0.56 - (1 - tightness) * 0.025,
      w: 0.15 + (1 - tightness) * 0.05,
      h: 0.17 + (1 - tightness) * 0.05,
      label: `Q#109 Scissors`,
      conf: 0.64 + tightness * 0.26,
      status: 'retained',
      color: '#A78BFA',
    },
  ];

  // Duplicate query that gets suppressed internally by self-attention by Layer 4+
  if (layer <= 3) {
    boxes.push({
      x: 0.56,
      y: 0.34,
      w: 0.15,
      h: 0.16,
      label: `Q#118 Hook (Dup)`,
      conf: 0.52 - tightness * 0.45,
      status: 'suppressed',
      color: '#F43F5E',
    });
  }

  return boxes;
}

const SAMPLE_QUERY_POINTS = [
  { x: 0.36, y: 0.49, tag: 'Q#12 (Low U)', color: '#22D3EE' },
  { x: 0.61, y: 0.40, tag: 'Q#47 (Low U)', color: '#F97316' },
  { x: 0.56, y: 0.64, tag: 'Q#109 (Low U)', color: '#A78BFA' },
  { x: 0.22, y: 0.72, tag: 'Q#204 (Bg)', color: '#64748B' },
];

export default function RtdetrExplorerPage() {
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [replayKey, setReplayKey] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [decoderLayer, setDecoderLayer] = useState(6);

  const activeStageId = RTDETR_STAGES_ORDER[stageIndex];
  const activeData = RTDETR_COMPONENT_DATA[activeStageId];

  const layerBoxes = useMemo(() => getDecoderLayerState(decoderLayer), [decoderLayer]);

  const canvasProps = useMemo(() => {
    if (activeStageId === 'rtdetr_input') {
      return { showPreprocessGrid: true };
    }
    if (activeStageId === 'rtdetr_backbone') {
      return { showFeatureOverlay: true, featureScale: 'p4' };
    }
    if (activeStageId === 'rtdetr_aifi') {
      return { showFeatureOverlay: true, featureScale: 'p5' };
    }
    if (activeStageId === 'rtdetr_ccfm') {
      return { showFeatureOverlay: true, featureScale: 'p3' };
    }
    if (activeStageId === 'rtdetr_query_selection') {
      return { queryPoints: SAMPLE_QUERY_POINTS };
    }
    if (activeStageId === 'rtdetr_decoder') {
      return { candidateBoxes: layerBoxes, queryPoints: SAMPLE_QUERY_POINTS.slice(0, 3) };
    }
    if (activeStageId === 'rtdetr_final') {
      return {
        finalBoxes: [
          { x: 0.28, y: 0.40, w: 0.16, h: 0.18, label: 'Grasper (NMS-Free)', conf: 0.951, color: '#22D3EE' },
          { x: 0.54, y: 0.32, w: 0.14, h: 0.17, label: 'Hook (NMS-Free)', conf: 0.934, color: '#F97316' },
          { x: 0.49, y: 0.56, w: 0.15, h: 0.17, label: 'Scissors (NMS-Free)', conf: 0.902, color: '#A78BFA' },
        ],
      };
    }
    return {};
  }, [activeStageId, layerBoxes]);

  const handleSelectStage = (id) => {
    const idx = RTDETR_STAGES_ORDER.indexOf(id);
    if (idx !== -1) {
      setStageIndex(idx);
      setIsPlaying(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Manual Presenter Controls */}
      <div className="lab-panel p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-slate-100">
              RT-DETR Architecture Explorer
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/30">
              CVPR 2024 · END-TO-END NMS-FREE
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Explore AIFI intra-scale self-attention on S5, CCFM cross-scale fusion, uncertainty-minimal query selection, and 6-layer decoder refinement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setStageIndex((i) => Math.max(0, i - 1));
              setIsPlaying(true);
            }}
            disabled={stageIndex === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium bg-[#10192B] border border-[#2C426B] text-slate-200 hover:bg-[#162138] disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => {
              setStageIndex((i) => Math.min(RTDETR_STAGES_ORDER.length - 1, i + 1));
              setIsPlaying(true);
            }}
            disabled={stageIndex === RTDETR_STAGES_ORDER.length - 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold bg-violet-500 hover:bg-violet-400 text-white disabled:opacity-40"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs bg-[#10192B] border border-[#2C426B] text-slate-200 hover:bg-[#162138]"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setReplayKey((k) => k + 1);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs bg-[#10192B] border border-[#2C426B] text-slate-200 hover:bg-[#162138]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={() => {
              setStageIndex(0);
              setZoom(1);
              setDecoderLayer(6);
              setReplayKey((k) => k + 1);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs bg-[#10192B] border border-[#2C426B] text-slate-200 hover:bg-[#162138]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Stage Progress Strip */}
      <div className="lab-panel px-3 py-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          {RTDETR_STAGES_ORDER.map((id, idx) => {
            const active = idx === stageIndex;
            const passed = idx < stageIndex;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectStage(id)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-all border ${
                  active
                    ? 'bg-violet-500/20 border-violet-400 text-violet-200 font-semibold'
                    : passed
                    ? 'bg-[#10192B] border-violet-500/30 text-slate-300 hover:border-violet-400'
                    : 'bg-[#060A13] border-[#1E2D4A] text-slate-500 hover:text-slate-300'
                }`}
              >
                {RTDETR_STAGE_LABELS[id]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 space-y-4">
          <div className="lab-panel p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono text-slate-400">
                <span className="text-violet-400 font-semibold">TRANSFORMER ARCHITECTURE DIAGRAM</span> · Click any stage to inspect
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
                  className="p-1 rounded bg-[#10192B] border border-[#1E2D4A] text-slate-300"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono text-slate-400 w-12 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
                  className="p-1 rounded bg-[#10192B] border border-[#1E2D4A] text-slate-300"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <RtdetrDiagramSVG
              activeStageId={activeStageId}
              onSelectStage={handleSelectStage}
              isPlaying={isPlaying}
              replayKey={replayKey}
              zoom={zoom}
              decoderLayer={decoderLayer}
            />
          </div>

          {/* Interactive Query & Decoder Refinement Visualization */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 lab-panel p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-200">
                  Query & Attention Stage View · {RTDETR_STAGE_LABELS[activeStageId]}
                </h3>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  ILLUSTRATIVE VISUALIZATION
                </span>
              </div>
              <SurgicalSceneCanvas
                width={520}
                height={300}
                {...canvasProps}
                className="w-full h-auto"
              />
              <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-[#060A13] p-2 rounded border border-[#1E2D4A]">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Query crosshairs and layer refinement boxes illustrate RT-DETR’s conceptual query-to-image deformable cross-attention and internal self-attention deduplication.
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 lab-panel p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Decoder Layer Refinement (L1 → L6)
                </h3>
                <span className="text-[11px] font-mono text-violet-300 font-semibold">
                  Layer {decoderLayer} / 6
                </span>
              </div>

              <div className="lab-subpanel p-3 space-y-2">
                <div className="flex justify-between text-[11px] font-mono text-slate-300">
                  <span>Inspect Decoder Depth</span>
                  <span className="text-cyan-300">L{decoderLayer}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="6"
                  step="1"
                  value={decoderLayer}
                  onChange={(e) => {
                    setDecoderLayer(parseInt(e.target.value, 10));
                    if (activeStageId !== 'rtdetr_decoder') handleSelectStage('rtdetr_decoder');
                  }}
                  className="w-full accent-violet-400"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  {[1, 2, 3, 4, 5, 6].map((l) => (
                    <span key={l} className={l === decoderLayer ? 'text-violet-300 font-bold' : ''}>
                      L{l}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  Query Evolution at Layer {decoderLayer}
                </div>
                <div className="border border-[#1E2D4A] rounded bg-[#060A13] divide-y divide-[#1E2D4A] text-[11px] font-mono">
                  {layerBoxes.map((b, i) => (
                    <div key={i} className="px-2.5 py-1.5 flex items-center justify-between">
                      <span className={b.status === 'suppressed' ? 'text-rose-400' : 'text-slate-200'}>
                        {b.label}
                      </span>
                      <span className={b.status === 'suppressed' ? 'text-rose-400' : 'text-emerald-300'}>
                        score {(b.conf * 100).toFixed(0)}% {b.status === 'suppressed' ? '(fading)' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lab-subpanel p-2.5 text-[11px] text-slate-300 leading-relaxed">
                <strong className="text-emerald-300">Why NMS-Free?</strong> By Layer 4–6, Query Self-Attention suppresses duplicate query <code className="text-rose-300">Q#118</code> internally. Only <code className="text-emerald-300">1-to-1</code> Hungarian-matched predictions survive.
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)]">
          <ExplanationPanel data={activeData} accent="violet" />
        </div>
      </div>
    </div>
  );
}
