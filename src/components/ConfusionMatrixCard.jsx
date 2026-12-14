import React, { useEffect, useState } from 'react';
import { Maximize2, Upload, RotateCcw, ImageOff } from 'lucide-react';

async function resolveFirstImage(candidates, signal) {
  for (const path of candidates) {
    try {
      const res = await fetch(path, { method: 'HEAD', signal });
      const ctype = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && ctype.startsWith('image/')) {
        return path;
      }
    } catch {
      // try next candidate or abort cleanly
    }
  }
  return null;
}

export default function ConfusionMatrixCard({
  config,
  customUrl = null,
  onUploadCustom,
  onResetCustom,
  onEnlarge,
}) {
  const [mode, setMode] = useState('raw'); // 'raw' | 'normalized'
  const [rawUrl, setRawUrl] = useState(null);
  const [normUrl, setNormUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  const rawKey = config.rawCandidates.join('|');
  const normKey = config.normalizedCandidates.join('|');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function probe() {
      setLoading(true);
      const [foundRaw, foundNorm] = await Promise.all([
        resolveFirstImage(config.rawCandidates, controller.signal),
        resolveFirstImage(config.normalizedCandidates, controller.signal),
      ]);
      if (!cancelled) {
        setRawUrl(foundRaw);
        setNormUrl(foundNorm);
        setLoading(false);
        if (!foundRaw && foundNorm) setMode('normalized');
      }
    }

    probe();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [rawKey, normKey]);

  const activeDefaultUrl = mode === 'normalized' ? normUrl : rawUrl;
  const activeUrl = customUrl || activeDefaultUrl;
  const hasBoth = Boolean(rawUrl && normUrl) && !customUrl;

  const badgeTone =
    config.key === 'yolov8n'
      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
      : 'bg-blue-500/15 border-blue-500/40 text-blue-300';

  const modeLabel = customUrl
    ? `${config.model} Confusion Matrix (Uploaded PNG)`
    : `${config.model} Confusion Matrix (${mode === 'normalized' ? 'Normalized' : 'Raw Counts'})`;

  return (
    <div className="lab-subpanel p-3.5 space-y-3 flex flex-col justify-between">
      {/* Header Row */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-100">{config.model}</span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${badgeTone}`}>
              {config.statusBadge}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-mono text-cyan-400 hover:text-cyan-300">
              <Upload className="w-3 h-3" />
              Upload PNG
              <input
                type="file"
                accept="image/*"
                onChange={onUploadCustom}
                className="hidden"
              />
            </label>
            {customUrl && (
              <button
                type="button"
                onClick={onResetCustom}
                className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white"
                title="Revert to local evaluated matrix"
              >
                <RotateCcw className="w-3 h-3" />
                Default
              </button>
            )}
          </div>
        </div>

        {/* Raw / Normalized Toggle when both default PNGs exist */}
        {hasBoth && (
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded border border-[#2C426B] bg-[#060A13] p-0.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setMode('raw')}
                className={`px-2.5 py-0.5 rounded transition-colors ${
                  mode === 'raw'
                    ? 'bg-cyan-500/20 text-cyan-200 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Raw
              </button>
              <button
                type="button"
                onClick={() => setMode('normalized')}
                className={`px-2.5 py-0.5 rounded transition-colors ${
                  mode === 'normalized'
                    ? 'bg-cyan-500/20 text-cyan-200 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Normalized
              </button>
            </div>

            {activeUrl && (
              <button
                type="button"
                onClick={() => onEnlarge({ src: activeUrl, title: modeLabel })}
                className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-[#060A13] border border-[#1E2D4A] text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
              >
                <Maximize2 className="w-3 h-3" />
                Enlarge
              </button>
            )}
          </div>
        )}
      </div>

      {/* Matrix Visual Display (object-contain prevents clipping axis labels & legends) */}
      {activeUrl ? (
        <button
          type="button"
          onClick={() => onEnlarge({ src: activeUrl, title: modeLabel })}
          className="group relative w-full rounded border border-[#1E2D4A] bg-[#060A13] p-1.5 overflow-hidden text-left focus:outline-none focus:ring-1 focus:ring-cyan-400"
          title="Click to enlarge confusion matrix"
        >
          <img
            src={activeUrl}
            alt={modeLabel}
            className="w-full h-64 sm:h-72 object-contain mx-auto block"
          />
          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#060A13]/85 border border-[#2C426B] text-[10px] font-mono text-slate-300 opacity-85 group-hover:text-cyan-300 group-hover:border-cyan-400/60">
            <Maximize2 className="w-3 h-3" />
            View
          </span>
        </button>
      ) : (
        <div className="h-64 rounded border border-dashed border-[#2C426B] bg-[#060A13] flex flex-col items-center justify-center text-center px-4 gap-2">
          <ImageOff className="w-5 h-5 text-slate-500" />
          <span className="text-xs font-mono text-slate-400">
            {loading ? 'Checking confusion matrix...' : 'Image not uploaded yet'}
          </span>
        </div>
      )}
    </div>
  );
}
