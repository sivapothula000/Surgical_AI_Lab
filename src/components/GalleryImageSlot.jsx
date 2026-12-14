import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

/**
 * Resolves local image assets safely (verifying HTTP content-type is an actual image
 * so Vite/Vercel SPA HTML fallbacks are never mistaken for existing image files).
 * Renders a graceful pending card when no file exists.
 */
export default function GalleryImageSlot({
  customUrl = null,
  candidates = [],
  alt = 'Prediction output',
  pendingLabel = 'Prediction pending',
  zoom = 1,
}) {
  const [resolvedUrl, setResolvedUrl] = useState(null);
  const [checking, setChecking] = useState(false);

  const candidatesKey = candidates.join('|');

  useEffect(() => {
    if (customUrl) {
      setResolvedUrl(customUrl);
      setChecking(false);
      return undefined;
    }

    let cancelled = false;
    const controller = new AbortController();

    async function probeCandidates() {
      setChecking(true);
      setResolvedUrl(null);
      for (const path of candidates) {
        if (cancelled) return;
        try {
          const res = await fetch(path, { method: 'HEAD', signal: controller.signal });
          const ctype = (res.headers.get('content-type') || '').toLowerCase();
          if (res.ok && ctype.startsWith('image/')) {
            if (!cancelled) {
              setResolvedUrl(path);
              setChecking(false);
            }
            return;
          }
        } catch {
          // try next candidate
        }
      }
      if (!cancelled) {
        setResolvedUrl(null);
        setChecking(false);
      }
    }

    if (candidates.length > 0) {
      probeCandidates();
    } else {
      setChecking(false);
    }

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [customUrl, candidatesKey]);

  const activeSrc = customUrl || resolvedUrl;

  if (activeSrc) {
    return (
      <div className="overflow-hidden rounded border border-[#1E2D4A] bg-[#060A13] aspect-[16/10] flex items-center justify-center">
        <img
          src={activeSrc}
          alt={alt}
          onError={() => {
            if (!customUrl) setResolvedUrl(null);
          }}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
          className="w-full h-full object-contain transition-transform duration-200 block"
        />
      </div>
    );
  }

  return (
    <div className="rounded border border-dashed border-[#2C426B] bg-[#060A13] aspect-[16/10] flex flex-col items-center justify-center text-center px-4 gap-1.5">
      <Clock className="w-5 h-5 text-slate-500" />
      <span className="text-xs font-mono text-slate-400">
        {checking ? 'Checking asset...' : pendingLabel}
      </span>
    </div>
  );
}
