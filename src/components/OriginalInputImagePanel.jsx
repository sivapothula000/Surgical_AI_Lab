import React from 'react';
import { Upload, RotateCcw, Image as ImageIcon } from 'lucide-react';
import SurgicalSceneCanvas from './SurgicalSceneCanvas';

const DEFAULT_SAMPLE_IMAGE = '/images/external-demo/frame-01/original.png';

const STAGE_BADGES = {
  // YOLO 10 stages
  input_preprocess: 'STAGE 1 — INPUT SCANNING',
  backbone_stem: 'STAGE 2 — EDGE EXTRACTION',
  backbone_p3: 'STAGE 3 — FINE FEATURE EXTRACTION',
  backbone_p4: 'STAGE 4 — MID-SCALE FEATURES',
  backbone_p5_sppf: 'STAGE 5 — CONTEXT POOLING',
  neck_fpn_topdown: 'STAGE 6 — FEATURE FUSION (FPN)',
  neck_pan_bottomup: 'STAGE 7 — PATH AGGREGATION (PAN)',
  head_decoupled: 'STAGE 8 — CANDIDATE BOXES',
  nms_postprocess: 'STAGE 9 — NMS FILTERING',
  final_output: 'STAGE 10 — FINAL OUTPUT',
  // RT-DETR 7 stages
  rtdetr_input: 'STAGE 1 — INPUT SCANNING',
  rtdetr_backbone: 'STAGE 2 — MULTI-SCALE BACKBONE',
  rtdetr_aifi: 'STAGE 3 — GLOBAL SELF-ATTENTION',
  rtdetr_ccfm: 'STAGE 4 — FEATURE FUSION (CCFM)',
  rtdetr_query_selection: 'STAGE 5 — QUERY SELECTION',
  rtdetr_decoder: 'STAGE 6 — DECODER REFINEMENT',
  rtdetr_final: 'STAGE 7 — NMS-FREE OUTPUT',
};

/**
 * Synchronized stage-aware Original Input Image panel.
 * Always keeps the original surgical image (local default or custom upload) inside SurgicalSceneCanvas
 * and applies educational stage overlays synchronized with the selected architecture stage.
 */
export default function OriginalInputImagePanel({
  customImageUrl = null,
  onUploadImage,
  onResetImage,
  model = 'yolov8',
  activeStageId,
  decoderLayer = 6,
  stageEffect = null,
}) {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onUploadImage(url);
  };

  const activeCanvasImage = customImageUrl || DEFAULT_SAMPLE_IMAGE;
  const stageBadgeText = STAGE_BADGES[activeStageId] || 'ACTIVE STAGE VISUALIZATION';

  return (
    <div className="lab-panel p-3.5 flex flex-col justify-between h-full space-y-2.5">
      {/* Top Status & Stage Synchronization Bar */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-mono text-slate-200 font-semibold flex items-center gap-1.5 uppercase tracking-wider">
            <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
            Original Input Image
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
            EDUCATIONAL IMAGE OVERLAY · ILLUSTRATIVE
          </span>
        </div>

        <div className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#060A13] border border-[#1E2D4A] text-cyan-300 flex items-center justify-between">
          <span>{stageBadgeText}</span>
          {activeStageId === 'rtdetr_decoder' && (
            <span className="text-violet-300">L{decoderLayer}/6</span>
          )}
        </div>
      </div>

      {/* Shared Canvas Renderer (renders BOTH default real sample and uploaded images with overlays) */}
      <div className="flex-1 flex items-center justify-center rounded border border-[#1E2D4A] bg-[#060A13] overflow-hidden min-h-[220px]">
        <SurgicalSceneCanvas
          width={520}
          height={310}
          customImageUrl={activeCanvasImage}
          stageEffect={stageEffect || { model, stageId: activeStageId, decoderLayer }}
          className="w-full h-auto border-0"
        />
      </div>

      {/* Upload & Sample Reset Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
        <span className="text-slate-400 font-mono text-[10px]">
          {customImageUrl ? 'Custom input frame' : 'Local sample input (frame-01)'}
        </span>

        <div className="flex items-center gap-1.5">
          <label className="cursor-pointer inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-[#10192B] hover:bg-[#162138] border border-[#2C426B] text-slate-300 transition-colors">
            <Upload className="w-3 h-3 text-cyan-400" />
            <span>Upload image</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {customImageUrl && (
            <button
              type="button"
              onClick={onResetImage}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-[#060A13] border border-[#1E2D4A] text-slate-400 hover:text-white"
              title="Revert to local sample image"
            >
              <RotateCcw className="w-3 h-3" />
              Reset to Sample
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
