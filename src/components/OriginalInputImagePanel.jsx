import React from 'react';
import { Upload, RotateCcw, Image as ImageIcon } from 'lucide-react';
import SurgicalSceneCanvas from './SurgicalSceneCanvas';

/**
 * Displays the complete, unchanged original surgical input image without prediction bounding boxes.
 * Remains consistent across all selected architecture stages; optionally supports custom image upload.
 */
export default function OriginalInputImagePanel({
  customImageUrl,
  onUploadImage,
  onResetImage,
}) {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onUploadImage(url);
  };

  return (
    <div className="lab-panel p-3.5 flex flex-col justify-between h-full space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-slate-200 font-semibold flex items-center gap-1.5 uppercase tracking-wider">
          <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
          Original Input Image
        </span>
        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
          NO BOXES · UNCHANGED
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center rounded border border-[#1E2D4A] bg-[#060A13] overflow-hidden min-h-[220px]">
        {customImageUrl ? (
          <img
            src={customImageUrl}
            alt="Original surgical input frame"
            className="w-full h-full max-h-[320px] object-contain block"
          />
        ) : (
          <SurgicalSceneCanvas
            width={480}
            height={300}
            sceneId="cholecystectomy_01"
            className="w-full h-auto block"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
        <span className="text-slate-400 font-mono text-[10px]">
          {customImageUrl ? 'Custom input frame' : 'Local sample frame (640 × 640 input)'}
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
              Sample
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
