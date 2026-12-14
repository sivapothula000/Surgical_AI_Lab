import React, { useEffect, useRef } from 'react';

/**
 * Procedural laparoscopic surgical frame canvas renderer.
 * Draws realistic tissue backdrop, blood vessels, surgical smoke/specular highlights,
 * articulated laparoscopic tools (Grasper, Hook, Scissors, Clipper), and optional
 * computer vision overlays (preprocessing grid, illustrative feature map, candidate boxes,
 * NMS state, final predictions, or RT-DETR query focus points).
 */
export default function SurgicalSceneCanvas({
  width = 480,
  height = 320,
  sceneId = 'cholecystectomy_01',
  showPreprocessGrid = false,
  showFeatureOverlay = false,
  featureScale = 'p3',
  candidateBoxes = [],
  finalBoxes = [],
  queryPoints = [],
  customImageUrl = null,
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const drawSceneAndOverlays = (loadedImg = null) => {
      ctx.clearRect(0, 0, width, height);

      if (loadedImg) {
        ctx.drawImage(loadedImg, 0, 0, width, height);
      } else {
        drawSyntheticLaparoscopicScene(ctx, width, height, sceneId);
      }

      // 1. Preprocessing letterbox & tensor grid overlay
      if (showPreprocessGrid) {
        ctx.save();
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.35)';
        ctx.lineWidth = 1;
        const step = 32;
        for (let x = 0; x <= width; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y <= height; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        // Letterbox top/bottom bar indicator
        ctx.fillStyle = 'rgba(6, 182, 212, 0.14)';
        ctx.fillRect(0, 0, width, 16);
        ctx.fillRect(0, height - 16, width, 16);
        ctx.fillStyle = '#22D3EE';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText('RESIZE + LETTERBOX -> 640x640x3 · RGB/255.0', 10, 12);
        ctx.restore();
      }

      // 2. Illustrative feature activation overlay (strictly labeled illustrative)
      if (showFeatureOverlay) {
        ctx.save();
        const cellCount = featureScale === 'p5' ? 10 : featureScale === 'p4' ? 18 : 28;
        const cw = width / cellCount;
        const ch = height / cellCount;
        // Deterministic illustrative hot spots around instrument tips
        const hotspots = [
          { x: width * 0.36, y: height * 0.48, r: width * 0.16, color: '249, 115, 22' },
          { x: width * 0.62, y: height * 0.38, r: width * 0.14, color: '6, 182, 212' },
          { x: width * 0.56, y: height * 0.64, r: width * 0.12, color: '139, 92, 246' },
        ];
        for (let gx = 0; gx < cellCount; gx++) {
          for (let gy = 0; gy < cellCount; gy++) {
            const cx = (gx + 0.5) * cw;
            const cy = (gy + 0.5) * ch;
            let bestAlpha = 0;
            let bestCol = '6, 182, 212';
            hotspots.forEach((h) => {
              const d = Math.hypot(cx - h.x, cy - h.y);
              const val = Math.max(0, 1 - d / h.r);
              if (val > bestAlpha) {
                bestAlpha = val;
                bestCol = h.color;
              }
            });
            if (bestAlpha > 0.12) {
              ctx.fillStyle = `rgba(${bestCol}, ${(bestAlpha * 0.42).toFixed(2)})`;
              ctx.fillRect(gx * cw + 1, gy * ch + 1, cw - 2, ch - 2);
            }
          }
        }
        ctx.fillStyle = 'rgba(6, 10, 19, 0.8)';
        ctx.fillRect(8, height - 24, 248, 18);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`ILLUSTRATIVE FEATURE GRID (${featureScale.toUpperCase()})`, 14, height - 12);
        ctx.restore();
      }

      // 3. Candidate / NMS bounding boxes
      candidateBoxes.forEach((box) => {
        const x = box.x * width;
        const y = box.y * height;
        const w = box.w * width;
        const h = box.h * height;
        const suppressed = box.status === 'suppressed';
        const retained = box.status === 'retained';
        const strokeColor = suppressed
          ? 'rgba(244, 63, 94, 0.65)'
          : retained
          ? '#10B981'
          : box.color || '#F97316';

        ctx.save();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = retained ? 2.4 : 1.3;
        if (suppressed) ctx.setLineDash([4, 4]);
        ctx.strokeRect(x, y, w, h);

        if (box.label) {
          const text = `${box.label} ${(box.conf * 100).toFixed(0)}%${suppressed ? ' [SUPPRESSED]' : ''}`;
          ctx.font = '10px "JetBrains Mono", monospace';
          const tw = ctx.measureText(text).width + 8;
          ctx.fillStyle = suppressed ? 'rgba(136, 19, 55, 0.85)' : 'rgba(6, 10, 19, 0.85)';
          ctx.fillRect(x, Math.max(0, y - 16), tw, 15);
          ctx.fillStyle = strokeColor;
          ctx.fillText(text, x + 4, Math.max(11, y - 5));
        }
        ctx.restore();
      });

      // 4. Final Detection Boxes (with precision corner brackets)
      finalBoxes.forEach((box) => {
        const x = box.x * width;
        const y = box.y * height;
        const w = box.w * width;
        const h = box.h * height;
        const color = box.color || '#22D3EE';

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);

        // Corner accents
        const corner = 8;
        ctx.lineWidth = 3;
        ctx.beginPath();
        // Top-left
        ctx.moveTo(x, y + corner);
        ctx.lineTo(x, y);
        ctx.lineTo(x + corner, y);
        // Top-right
        ctx.moveTo(x + w - corner, y);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w, y + corner);
        // Bottom-left
        ctx.moveTo(x, y + h - corner);
        ctx.lineTo(x, y + h);
        ctx.lineTo(x + corner, y + h);
        // Bottom-right
        ctx.moveTo(x + w - corner, y + h);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x + w, y + h - corner);
        ctx.stroke();

        const label = `${box.label} ${(box.conf * 100).toFixed(1)}%`;
        ctx.font = '600 10px "JetBrains Mono", monospace';
        const tw = ctx.measureText(label).width + 10;
        ctx.fillStyle = color;
        ctx.fillRect(x, Math.max(0, y - 17), tw, 17);
        ctx.fillStyle = '#060A13';
        ctx.fillText(label, x + 5, Math.max(12, y - 5));
        ctx.restore();
      });

      // 5. RT-DETR Object Query Attention Crosshairs
      queryPoints.forEach((qp) => {
        const px = qp.x * width;
        const py = qp.y * height;
        ctx.save();
        ctx.strokeStyle = qp.color || '#A78BFA';
        ctx.fillStyle = qp.color || '#A78BFA';
        ctx.lineWidth = 1.5;

        // Crosshair + outer pulse ring
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();

        if (qp.tag) {
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgba(6, 10, 19, 0.85)';
          const tw = ctx.measureText(qp.tag).width + 8;
          ctx.fillRect(px + 12, py - 8, tw, 15);
          ctx.fillStyle = qp.color || '#C4B5FD';
          ctx.fillText(qp.tag, px + 16, py + 3);
        }
        ctx.restore();
      });
    };

    if (customImageUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => drawSceneAndOverlays(img);
      img.onerror = () => drawSceneAndOverlays(null);
      img.src = customImageUrl;
    } else {
      drawSceneAndOverlays(null);
    }
  }, [
    width,
    height,
    sceneId,
    showPreprocessGrid,
    showFeatureOverlay,
    featureScale,
    candidateBoxes,
    finalBoxes,
    queryPoints,
    customImageUrl,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`block rounded border border-[#1E2D4A] bg-[#060A13] ${className}`}
    />
  );
}

function drawSyntheticLaparoscopicScene(ctx, w, h, sceneId) {
  // Base warm anatomical tissue gradient
  const bg = ctx.createRadialGradient(w * 0.48, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
  bg.addColorStop(0, '#9E4649');
  bg.addColorStop(0.45, '#742B32');
  bg.addColorStop(0.8, '#46161C');
  bg.addColorStop(1, '#120709');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Anatomical tissue folds
  ctx.save();
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    const y0 = h * (0.2 + i * 0.13);
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(w * 0.3, y0 - 24, w * 0.65, y0 + 28, w, y0 - 8);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(218, 122, 118, 0.18)' : 'rgba(40, 10, 14, 0.35)';
    ctx.lineWidth = 14 - i;
    ctx.stroke();
  }

  // Fine capillary vessels
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.45)';
  ctx.lineWidth = 1.4;
  [
    [0.18, 0.25, 0.42, 0.38, 0.56, 0.34],
    [0.42, 0.38, 0.51, 0.52, 0.68, 0.58],
    [0.24, 0.72, 0.48, 0.61, 0.72, 0.69],
  ].forEach(([x1, y1, cx, cy, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1 * w, y1 * h);
    ctx.quadraticCurveTo(cx * w, cy * h, x2 * w, y2 * h);
    ctx.stroke();
  });

  // Specular wet tissue highlights
  const spec = ctx.createRadialGradient(w * 0.44, h * 0.42, 2, w * 0.44, h * 0.42, 34);
  spec.addColorStop(0, 'rgba(255, 235, 235, 0.45)');
  spec.addColorStop(1, 'rgba(255, 235, 235, 0)');
  ctx.fillStyle = spec;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Draw surgical tools based on scene
  // Tool 1: Fenestrated Grasper entering from bottom-left
  drawGrasper(ctx, w * 0.04, h * 0.92, w * 0.39, h * 0.48);

  // Tool 2: Monopolar L-Hook entering from top-right
  drawLHook(ctx, w * 0.96, h * 0.08, w * 0.60, h * 0.40);

  // Tool 3: Curved Scissors entering from bottom-right
  if (sceneId !== 'two_tools') {
    drawScissors(ctx, w * 0.92, h * 0.94, w * 0.55, h * 0.64);
  }

  // Subtle surgical smoke puff near cautery hook tip
  const smoke = ctx.createRadialGradient(w * 0.58, h * 0.41, 4, w * 0.58, h * 0.41, 48);
  smoke.addColorStop(0, 'rgba(226, 232, 240, 0.22)');
  smoke.addColorStop(1, 'rgba(226, 232, 240, 0)');
  ctx.fillStyle = smoke;
  ctx.fillRect(0, 0, w, h);

  // Laparoscope circular vignette border
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.36, w * 0.5, h * 0.5, w * 0.62);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.85, 'rgba(4,6,12,0.55)');
  vig.addColorStop(1, 'rgba(4,6,12,0.95)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function drawGrasper(ctx, sx, sy, tx, ty) {
  ctx.save();
  const angle = Math.atan2(ty - sy, tx - sx);
  const len = Math.hypot(tx - sx, ty - sy);
  ctx.translate(sx, sy);
  ctx.rotate(angle);

  // Insulated black shaft
  const shaftGrad = ctx.createLinearGradient(0, -6, 0, 6);
  shaftGrad.addColorStop(0, '#1E293B');
  shaftGrad.addColorStop(0.4, '#475569');
  shaftGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = shaftGrad;
  ctx.fillRect(0, -6, len - 36, 12);

  // Metallic collar
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(len - 38, -6.5, 10, 13);

  // Articulated upper & lower jaws
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.moveTo(len - 28, -4);
  ctx.lineTo(len + 2, -10);
  ctx.lineTo(len + 4, -5);
  ctx.lineTo(len - 26, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(len - 28, 4);
  ctx.lineTo(len + 2, 10);
  ctx.lineTo(len + 4, 5);
  ctx.lineTo(len - 26, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawLHook(ctx, sx, sy, tx, ty) {
  ctx.save();
  const angle = Math.atan2(ty - sy, tx - sx);
  const len = Math.hypot(tx - sx, ty - sy);
  ctx.translate(sx, sy);
  ctx.rotate(angle);

  // Blue insulated cautery sheath
  const sheathGrad = ctx.createLinearGradient(0, -5, 0, 5);
  sheathGrad.addColorStop(0, '#1D4ED8');
  sheathGrad.addColorStop(0.45, '#60A5FA');
  sheathGrad.addColorStop(1, '#1E3A8A');
  ctx.fillStyle = sheathGrad;
  ctx.fillRect(0, -5, len - 28, 10);

  // Ceramic white insulator tip
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(len - 28, -4, 10, 8);

  // Metallic L-hook electrode
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(len - 18, 0);
  ctx.lineTo(len - 2, 0);
  ctx.lineTo(len - 2, 10);
  ctx.stroke();

  ctx.restore();
}

function drawScissors(ctx, sx, sy, tx, ty) {
  ctx.save();
  const angle = Math.atan2(ty - sy, tx - sx);
  const len = Math.hypot(tx - sx, ty - sy);
  ctx.translate(sx, sy);
  ctx.rotate(angle);

  // Dark metallic shaft
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, -5, len - 32, 10);

  // Silver hinge
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(len - 32, -5.5, 8, 11);

  // Bifurcated curved scissor blades
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(len - 24, -2);
  ctx.quadraticCurveTo(len - 8, -11, len + 4, -8);
  ctx.lineTo(len - 20, 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.moveTo(len - 24, 2);
  ctx.quadraticCurveTo(len - 8, 11, len + 4, 8);
  ctx.lineTo(len - 20, -1);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
