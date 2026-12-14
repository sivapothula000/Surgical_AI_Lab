import React, { useEffect, useRef } from 'react';

/**
 * Computes object-contain destination rectangle so uploaded images of any aspect ratio
 * render undistorted inside the canvas and overlays map accurately onto the image area.
 */
function getContainRect(cw, ch, iw, ih) {
  const scale = Math.min(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;
  return { dx, dy, dw, dh };
}

/**
 * Eased progress curve for crisp short entrance transitions on stage switches.
 */
function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

/**
 * Stage-aware laparoscopic canvas renderer.
 * Supports:
 * - Default local real surgical image or uploaded image (preserving aspect ratio)
 * - Short synchronized requestAnimationFrame transition per stage change
 * - Stage-specific educational overlays for YOLO (10 stages) and RT-DETR (7 stages)
 * - Legacy prop compatibility (showPreprocessGrid, showFeatureOverlay, candidateBoxes, finalBoxes, queryPoints)
 */
export default function SurgicalSceneCanvas({
  width = 520,
  height = 310,
  sceneId = 'cholecystectomy_01',
  customImageUrl = null,
  stageEffect = null, // { model, stageId, decoderLayer, nmsEvaluated, finalRetained, candidatePool }
  showPreprocessGrid = false,
  showFeatureOverlay = false,
  featureScale = 'p3',
  candidateBoxes = [],
  finalBoxes = [],
  queryPoints = [],
  className = '',
}) {
  const canvasRef = useRef(null);
  const loadedImgRef = useRef({ url: null, img: null });

  const effectKey = stageEffect
    ? `${stageEffect.model}-${stageEffect.stageId}-${stageEffect.decoderLayer ?? ''}-${
        stageEffect.nmsHash ?? ''
      }-${customImageUrl ?? 'sample'}`
    : `static-${sceneId}-${showPreprocessGrid}-${showFeatureOverlay}-${featureScale}-${customImageUrl ?? 'sample'}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let isCancelled = false;

    const renderFrame = (loadedImg, rawProgress) => {
      const p = easeOutCubic(rawProgress);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#060A13';
      ctx.fillRect(0, 0, width, height);

      let rect = { dx: 0, dy: 0, dw: width, dh: height };
      if (loadedImg && loadedImg.naturalWidth > 0) {
        rect = getContainRect(width, height, loadedImg.naturalWidth, loadedImg.naturalHeight);
        ctx.drawImage(loadedImg, rect.dx, rect.dy, rect.dw, rect.dh);
      } else {
        drawSyntheticLaparoscopicScene(ctx, width, height, sceneId);
      }

      if (stageEffect) {
        drawStageOverlay(ctx, rect, stageEffect, p);
      } else {
        drawLegacyOverlays(ctx, rect, {
          showPreprocessGrid,
          showFeatureOverlay,
          featureScale,
          candidateBoxes,
          finalBoxes,
          queryPoints,
        });
      }
    };

    const startAnimation = (imgObj) => {
      if (isCancelled) return;
      if (!stageEffect) {
        renderFrame(imgObj, 1);
        return;
      }

      const DURATION = 1350;
      let startTs = null;

      const tick = (ts) => {
        if (isCancelled) return;
        if (startTs === null) startTs = ts;
        const elapsed = ts - startTs;
        const raw = Math.min(1, elapsed / DURATION);
        renderFrame(imgObj, raw);
        if (raw < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };

      renderFrame(imgObj, 0);
      rafId = requestAnimationFrame(tick);
    };

    if (customImageUrl) {
      if (loadedImgRef.current.url === customImageUrl && loadedImgRef.current.img) {
        startAnimation(loadedImgRef.current.img);
      } else {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (isCancelled) return;
          loadedImgRef.current = { url: customImageUrl, img };
          startAnimation(img);
        };
        img.onerror = () => {
          if (isCancelled) return;
          loadedImgRef.current = { url: null, img: null };
          startAnimation(null);
        };
        img.src = customImageUrl;
      }
    } else {
      startAnimation(null);
    }

    return () => {
      isCancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [
    effectKey,
    width,
    height,
    sceneId,
    customImageUrl,
    showPreprocessGrid,
    showFeatureOverlay,
    featureScale,
    candidateBoxes,
    finalBoxes,
    queryPoints,
    stageEffect,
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

// Anchors tailored to frame-01 surgical instruments (and mapped inside containRect for any uploaded image)
const TOOL_ANCHORS = [
  { x: 0.34, y: 0.34, w: 0.22, h: 0.21, label: 'Grasper', conf: 0.85, color: '#22D3EE' },
  { x: 0.55, y: 0.48, w: 0.08, h: 0.14, label: 'Hook', conf: 0.80, color: '#F97316' },
  { x: 0.48, y: 0.08, w: 0.13, h: 0.17, label: 'Grasper', conf: 0.78, color: '#38BDF8' },
];

function drawStageOverlay(ctx, rect, stageEffect, p) {
  const { dx, dy, dw, dh } = rect;
  const { model, stageId, decoderLayer = 6, nmsEvaluated = [], finalRetained = [], candidatePool = [] } = stageEffect;
  const isYolo11 = model === 'yolo11';

  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();

  // 1. INPUT / PREPROCESSING (YOLO & RT-DETR)
  if (stageId === 'input_preprocess' || stageId === 'rtdetr_input') {
    drawScanGrid(ctx, dx, dy, dw, dh, 28, 'rgba(34, 211, 238, 0.28)');
    const scanX = dx + dw * p;
    drawScanBeam(ctx, scanX, dy, dh, '#22D3EE', true);
    drawOverlayTag(ctx, dx + 8, dy + 8, 'RESIZE & NORMALIZE -> 640×640×3 (ILLUSTRATIVE)', '#22D3EE');
  }

  // 2. YOLO STEM: Edge-highlighting scan beam
  else if (stageId === 'backbone_stem') {
    const scanX = dx + dw * p;
    // Highlighted metallic edge contours revealed behind the scan line
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.4 + 0.35 * Math.sin(p * Math.PI)})`;
    ctx.lineWidth = 2;
    [
      [0.14, 0.20, 0.52, 0.50],
      [0.84, 0.08, 0.58, 0.54],
      [0.64, 0.05, 0.50, 0.22],
    ].forEach(([x1, y1, x2, y2]) => {
      const ex = dx + dw * Math.min(x2, x1 + (x2 - x1) * p);
      const ey = dy + dh * (y1 + (y2 - y1) * Math.min(1, p * 1.1));
      ctx.beginPath();
      ctx.moveTo(dx + dw * x1, dy + dh * y1);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    });
    drawScanBeam(ctx, scanX, dy, dh, '#38BDF8', false);
    drawOverlayTag(ctx, dx + 8, dy + 8, 'STEM STRIDE-2 EDGE SCAN (ILLUSTRATIVE)', '#38BDF8');
  }

  // 3. YOLO P3 (Fine Tip Highlights)
  else if (stageId === 'backbone_p3') {
    drawScanGrid(ctx, dx, dy, dw, dh, 18, 'rgba(34, 211, 238, 0.22)');
    drawHotspots(ctx, dx, dy, dw, dh, TOOL_ANCHORS, 0.09, '34, 211, 238', p);
    drawOverlayTag(
      ctx,
      dx + 8,
      dy + 8,
      `P3 80×80 FINE TIPS · ${isYolo11 ? 'C3k2' : 'C2f'} (ILLUSTRATIVE)`,
      '#22D3EE'
    );
  }

  // 4. YOLO P4 (Mid-Scale Joints & Shafts)
  else if (stageId === 'backbone_p4') {
    drawScanGrid(ctx, dx, dy, dw, dh, 34, 'rgba(59, 130, 246, 0.26)');
    drawHotspots(ctx, dx, dy, dw, dh, TOOL_ANCHORS, 0.15, '59, 130, 246', p);
    drawOverlayTag(
      ctx,
      dx + 8,
      dy + 8,
      `P4 40×40 JOINTS & SHAFTS · ${isYolo11 ? 'C3k2' : 'C2f'} (ILLUSTRATIVE)`,
      '#60A5FA'
    );
  }

  // 5. YOLO P5 + SPPF (+ C2PSA for YOLO11)
  else if (stageId === 'backbone_p5_sppf') {
    drawScanGrid(ctx, dx, dy, dw, dh, 54, 'rgba(249, 115, 22, 0.28)');
    drawHotspots(ctx, dx, dy, dw, dh, TOOL_ANCHORS, 0.23, isYolo11 ? '167, 139, 250' : '249, 115, 22', p);
    drawOverlayTag(
      ctx,
      dx + 8,
      dy + 8,
      isYolo11
        ? 'P5 20×20 · SPPF + C2PSA SPATIAL ATTENTION (ILLUSTRATIVE)'
        : 'P5 20×20 · SPPF MULTI-FIELD CONTEXT (ILLUSTRATIVE)',
      isYolo11 ? '#C4B5FD' : '#FB923C'
    );
  }

  // 6. YOLO TOP-DOWN FPN (Coarse Context -> Fine Regions)
  else if (stageId === 'neck_fpn_topdown') {
    drawScanGrid(ctx, dx, dy, dw, dh, 24, 'rgba(167, 139, 250, 0.18)');
    // Animated arrows flowing top-down / inward toward tool tips
    [
      [0.20, 0.16, 0.44, 0.44],
      [0.82, 0.18, 0.59, 0.52],
      [0.54, 0.85, 0.56, 0.56],
    ].forEach(([fx, fy, tx, ty]) => {
      drawAnimatedArrow(ctx, dx + dw * fx, dy + dh * fy, dx + dw * tx, dy + dh * ty, p, '#A78BFA');
    });
    drawOverlayTag(
      ctx,
      dx + 8,
      dy + 8,
      `TOP-DOWN FPN SEMANTIC FLOW · ${isYolo11 ? 'C3k2' : 'C2f'} (ILLUSTRATIVE)`,
      '#C4B5FD'
    );
  }

  // 7. YOLO BOTTOM-UP PAN (Fine Spatial Edges -> Coarse Context)
  else if (stageId === 'neck_pan_bottomup') {
    drawScanGrid(ctx, dx, dy, dw, dh, 38, 'rgba(16, 185, 129, 0.2)');
    // Animated pulses flowing outward from fine tips to global context anchors
    [
      [0.44, 0.44, 0.20, 0.18],
      [0.59, 0.52, 0.82, 0.20],
      [0.50, 0.16, 0.82, 0.78],
    ].forEach(([fx, fy, tx, ty]) => {
      drawAnimatedArrow(ctx, dx + dw * fx, dy + dh * fy, dx + dw * tx, dy + dh * ty, p, '#34D399');
    });
    drawOverlayTag(
      ctx,
      dx + 8,
      dy + 8,
      `BOTTOM-UP PAN LOCALIZATION · ${isYolo11 ? 'C3k2' : 'C2f'} (ILLUSTRATIVE)`,
      '#34D399'
    );
  }

  // 8. YOLO DECOUPLED HEAD (Progressive Candidate Boxes)
  else if (stageId === 'head_decoupled') {
    const visibleCount = Math.max(1, Math.ceil(p * candidatePool.length));
    candidatePool.slice(0, visibleCount).forEach((box) => {
      drawBox(ctx, dx + box.x * dw, dy + box.y * dh, box.w * dw, box.h * dh, {
        color: '#F59E0B',
        dashed: false,
        lineWidth: 1.5,
        label: `${box.label} ${(box.conf * 100).toFixed(0)}%`,
        alpha: Math.min(1, p * 1.3),
      });
    });
    drawOverlayTag(
      ctx,
      dx + 8,
      dy + 8,
      `DECOUPLED HEAD · ${isYolo11 ? 'DWConv CLS' : 'Conv3×3'} CANDIDATES (ILLUSTRATIVE)`,
      '#FBBF24'
    );
  }

  // 9. YOLO NMS (Redundant overlapping same-class boxes fade out)
  else if (stageId === 'nms_postprocess') {
    const suppressPhase = Math.max(0, Math.min(1, (p - 0.3) / 0.6));
    nmsEvaluated.forEach((box) => {
      const isDropped = box.status === 'suppressed';
      const alpha = isDropped ? Math.max(0.18, 1 - suppressPhase * 0.82) : 1;
      drawBox(ctx, dx + box.x * dw, dy + box.y * dh, box.w * dw, box.h * dh, {
        color: isDropped ? '#F43F5E' : '#10B981',
        dashed: isDropped,
        lineWidth: isDropped ? 1.3 : 2.3,
        label: isDropped && suppressPhase > 0.5 ? `${box.label} DROP` : `${box.label} ${(box.conf * 100).toFixed(0)}%`,
        alpha,
      });
    });
    drawOverlayTag(ctx, dx + 8, dy + 8, 'GREEDY NMS FILTERING BY IoU (ILLUSTRATIVE)', '#34D399');
  }

  // 10. YOLO FINAL OUTPUT
  else if (stageId === 'final_output') {
    finalRetained.forEach((box) => {
      drawPrecisionBox(ctx, dx + box.x * dw, dy + box.y * dh, box.w * dw, box.h * dh, {
        color: box.color || '#22D3EE',
        label: `${box.label} ${(box.conf * 100).toFixed(0)}%`,
        alpha: Math.min(1, 0.35 + p * 0.65),
      });
    });
    drawOverlayTag(ctx, dx + 8, dy + 8, 'FINAL ILLUSTRATIVE DETECTIONS', '#22D3EE');
  }

  // RT-DETR 2. MULTI-SCALE BACKBONE (S3, S4, S5 tri-band reveal)
  else if (stageId === 'rtdetr_backbone') {
    const third = dw / 3;
    // Left third: fine S3 grid; Middle: S4 grid; Right: coarse S5 grid
    drawClippedGrid(ctx, dx, dy, third, dh, 14, 'rgba(34, 211, 238, 0.32)', p);
    drawClippedGrid(ctx, dx + third, dy, third, dh, 28, 'rgba(96, 165, 250, 0.32)', p);
    drawClippedGrid(ctx, dx + third * 2, dy, third, dh, 52, 'rgba(167, 139, 250, 0.35)', p);
    drawOverlayTag(ctx, dx + 8, dy + 8, 'S3 (FINE) | S4 (MID) | S5 (COARSE) FEATURES (ILLUSTRATIVE)', '#60A5FA');
  }

  // RT-DETR 3. AIFI (Global Attention Connections across S5 tokens)
  else if (stageId === 'rtdetr_aifi') {
    drawScanGrid(ctx, dx, dy, dw, dh, 52, 'rgba(167, 139, 250, 0.22)');
    const nodes = [
      [0.42, 0.44],
      [0.58, 0.52],
      [0.52, 0.16],
      [0.24, 0.68],
      [0.78, 0.28],
    ];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const edgeProg = Math.max(0, Math.min(1, p * 1.4 - (i + j) * 0.05));
        if (edgeProg > 0) {
          ctx.save();
          ctx.strokeStyle = `rgba(192, 132, 252, ${0.55 * edgeProg})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(dx + dw * nodes[i][0], dy + dh * nodes[i][1]);
          ctx.quadraticCurveTo(
            dx + dw * 0.5,
            dy + dh * (0.28 + ((i + j) % 2) * 0.3),
            dx + dw * nodes[j][0],
            dy + dh * nodes[j][1]
          );
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    nodes.forEach(([nx, ny]) => {
      drawQueryCrosshair(ctx, dx + dw * nx, dy + dh * ny, '#C084FC', null, p);
    });
    drawOverlayTag(ctx, dx + 8, dy + 8, 'AIFI · GLOBAL S5 SELF-ATTENTION LINKS (ILLUSTRATIVE)', '#C084FC');
  }

  // RT-DETR 4. CCFM (Cross-Scale Feature Fusion)
  else if (stageId === 'rtdetr_ccfm') {
    drawScanGrid(ctx, dx, dy, dw, dh, 26, 'rgba(56, 189, 248, 0.2)');
    [
      [0.22, 0.20, 0.44, 0.44],
      [0.80, 0.24, 0.58, 0.52],
      [0.44, 0.44, 0.52, 0.18],
    ].forEach(([fx, fy, tx, ty]) => {
      drawAnimatedArrow(ctx, dx + dw * fx, dy + dh * fy, dx + dw * tx, dy + dh * ty, p, '#38BDF8');
    });
    drawOverlayTag(ctx, dx + 8, dy + 8, 'CCFM · S3/S4/S5 FEATURE FUSION (ILLUSTRATIVE)', '#38BDF8');
  }

  // RT-DETR 5. QUERY SELECTION (Candidate dots -> top-selected tool anchors)
  else if (stageId === 'rtdetr_query_selection') {
    const bgPts = [
      [0.18, 0.26], [0.76, 0.72], [0.28, 0.76], [0.82, 0.22], [0.35, 0.24], [0.68, 0.66],
    ];
    bgPts.forEach(([bx, by]) => {
      ctx.fillStyle = `rgba(148, 163, 184, ${0.45 * (1 - p * 0.45)})`;
      ctx.beginPath();
      ctx.arc(dx + dw * bx, dy + dh * by, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    if (p > 0.25) {
      const qProg = (p - 0.25) / 0.75;
      TOOL_ANCHORS.forEach((a, idx) => {
        drawQueryCrosshair(
          ctx,
          dx + dw * (a.x + a.w / 2),
          dy + dh * (a.y + a.h / 2),
          a.color,
          `Q#${idx === 0 ? 12 : idx === 1 ? 47 : 109}`,
          qProg
        );
      });
    }
    drawOverlayTag(ctx, dx + 8, dy + 8, 'TOP-300 QUERY SELECTION (ILLUSTRATIVE)', '#FB923C');
  }

  // RT-DETR 6. DECODER REFINEMENT (Synchronized with L1 -> L6)
  else if (stageId === 'rtdetr_decoder') {
    const tightness = (decoderLayer - 1) / 5;
    const expand = (1 - tightness) * 0.06;
    TOOL_ANCHORS.forEach((a, idx) => {
      const bx = Math.max(0.02, a.x - expand / 2);
      const by = Math.max(0.02, a.y - expand / 2);
      const bw = a.w + expand;
      const bh = a.h + expand;
      const cx = dx + dw * (bx + bw / 2);
      const cy = dy + dh * (by + bh / 2);

      // Deformable sampling rays
      [[-0.06, -0.05], [0.06, -0.04], [-0.04, 0.06], [0.05, 0.05]].forEach(([ox, oy]) => {
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + dw * ox * (1.2 - tightness * 0.5), cy + dh * oy * (1.2 - tightness * 0.5));
        ctx.stroke();
      });

      drawBox(ctx, dx + dw * bx, dy + dh * by, dw * bw, dh * bh, {
        color: a.color,
        dashed: decoderLayer < 5,
        lineWidth: 1.5 + tightness * 0.8,
        label: `L${decoderLayer} Q#${idx === 0 ? 12 : idx === 1 ? 47 : 109}`,
        alpha: 0.45 + 0.55 * p,
      });
      drawQueryCrosshair(ctx, cx, cy, a.color, null, p);
    });
    drawOverlayTag(ctx, dx + 8, dy + 8, `DECODER LAYER L${decoderLayer}/6 REFINEMENT (ILLUSTRATIVE)`, '#C084FC');
  }

  // RT-DETR 7. NMS-FREE FINAL SET PREDICTION OUTPUT (NO NMS animation)
  else if (stageId === 'rtdetr_final') {
    TOOL_ANCHORS.forEach((a) => {
      drawPrecisionBox(ctx, dx + a.x * dw, dy + a.y * dh, a.w * dw, a.h * dh, {
        color: a.color,
        label: `${a.label} ${(a.conf * 100).toFixed(0)}%`,
        alpha: Math.min(1, 0.35 + p * 0.65),
      });
    });
    drawOverlayTag(ctx, dx + 8, dy + 8, 'SET PREDICTION OUTPUT · NMS-FREE (ILLUSTRATIVE)', '#10B981');
  }

  ctx.restore();
}

function drawScanGrid(ctx, dx, dy, dw, dh, step, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  for (let x = dx; x <= dx + dw; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, dy);
    ctx.lineTo(x, dy + dh);
    ctx.stroke();
  }
  for (let y = dy; y <= dy + dh; y += step) {
    ctx.beginPath();
    ctx.moveTo(dx, y);
    ctx.lineTo(dx + dw, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawClippedGrid(ctx, x, y, w, h, step, color, alpha) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = Math.max(0.25, alpha);
  drawScanGrid(ctx, x, y, w, h, step, color);
  ctx.restore();
}

function drawScanBeam(ctx, x, dy, dh, color, sweepTrail) {
  ctx.save();
  if (sweepTrail) {
    const grad = ctx.createLinearGradient(x - 36, dy, x, dy);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    grad.addColorStop(1, 'rgba(34, 211, 238, 0.25)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 36, dy, 36, dh);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, dy);
  ctx.lineTo(x, dy + dh);
  ctx.stroke();
  ctx.restore();
}

function drawHotspots(ctx, dx, dy, dw, dh, anchors, radiusNorm, rgbStr, p) {
  anchors.forEach((a) => {
    const cx = dx + (a.x + a.w / 2) * dw;
    const cy = dy + (a.y + a.h / 2) * dh;
    const rad = dw * radiusNorm * (0.75 + 0.25 * p);
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    grad.addColorStop(0, `rgba(${rgbStr}, 0.55)`);
    grad.addColorStop(1, `rgba(${rgbStr}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawAnimatedArrow(ctx, x1, y1, x2, y2, p, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  const cx = x1 + (x2 - x1) * p;
  const cy = y1 + (y2 - y1) * p;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(cx, cy);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawQueryCrosshair(ctx, px, py, color, tag, p) {
  ctx.save();
  ctx.globalAlpha = Math.max(0.25, p);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(px, py, 8 + (1 - p) * 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, py, 3, 0, Math.PI * 2);
  ctx.fill();

  if (tag) {
    ctx.font = '10px "JetBrains Mono", monospace';
    const tw = ctx.measureText(tag).width + 8;
    ctx.fillStyle = 'rgba(6, 10, 19, 0.88)';
    ctx.fillRect(px + 10, py - 8, tw, 15);
    ctx.fillStyle = color;
    ctx.fillText(tag, px + 14, py + 3);
  }
  ctx.restore();
}

function drawBox(ctx, x, y, w, h, { color, dashed, lineWidth, label, alpha = 1 }) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  if (dashed) ctx.setLineDash([4, 3]);
  ctx.strokeRect(x, y, w, h);
  if (label) {
    ctx.font = '10px "JetBrains Mono", monospace';
    const tw = ctx.measureText(label).width + 8;
    ctx.fillStyle = 'rgba(6, 10, 19, 0.85)';
    ctx.fillRect(x, Math.max(0, y - 15), tw, 14);
    ctx.fillStyle = color;
    ctx.fillText(label, x + 4, Math.max(10, y - 4));
  }
  ctx.restore();
}

function drawPrecisionBox(ctx, x, y, w, h, { color, label, alpha = 1 }) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  const c = 8;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + c); ctx.lineTo(x, y); ctx.lineTo(x + c, y);
  ctx.moveTo(x + w - c, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + c);
  ctx.moveTo(x, y + h - c); ctx.lineTo(x, y + h); ctx.lineTo(x + c, y + h);
  ctx.moveTo(x + w - c, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - c);
  ctx.stroke();

  if (label) {
    ctx.font = '600 10px "JetBrains Mono", monospace';
    const tw = ctx.measureText(label).width + 10;
    ctx.fillStyle = color;
    ctx.fillRect(x, Math.max(0, y - 16), tw, 16);
    ctx.fillStyle = '#060A13';
    ctx.fillText(label, x + 5, Math.max(11, y - 4));
  }
  ctx.restore();
}

function drawOverlayTag(ctx, x, y, text, color) {
  ctx.save();
  ctx.font = '600 10px "JetBrains Mono", monospace';
  const tw = ctx.measureText(text).width + 12;
  ctx.fillStyle = 'rgba(6, 10, 19, 0.86)';
  ctx.fillRect(x, y, tw, 18);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, tw, 18);
  ctx.fillStyle = color;
  ctx.fillText(text, x + 6, y + 12.5);
  ctx.restore();
}

function drawLegacyOverlays(
  ctx,
  rect,
  { showPreprocessGrid, showFeatureOverlay, featureScale, candidateBoxes, finalBoxes, queryPoints }
) {
  const { dx, dy, dw, dh } = rect;
  if (showPreprocessGrid) {
    drawScanGrid(ctx, dx, dy, dw, dh, 32, 'rgba(6, 182, 212, 0.35)');
  }
  if (showFeatureOverlay) {
    drawHotspots(
      ctx,
      dx,
      dy,
      dw,
      dh,
      TOOL_ANCHORS,
      featureScale === 'p5' ? 0.22 : featureScale === 'p4' ? 0.14 : 0.08,
      '34, 211, 238',
      1
    );
  }
  candidateBoxes.forEach((box) => {
    drawBox(ctx, dx + box.x * dw, dy + box.y * dh, box.w * dw, box.h * dh, {
      color: box.status === 'suppressed' ? '#F43F5E' : box.color || '#22D3EE',
      dashed: box.status === 'suppressed',
      lineWidth: 1.5,
      label: box.label ? `${box.label} ${(box.conf * 100).toFixed(0)}%` : null,
    });
  });
  finalBoxes.forEach((box) => {
    drawPrecisionBox(ctx, dx + box.x * dw, dy + box.y * dh, box.w * dw, box.h * dh, {
      color: box.color || '#22D3EE',
      label: `${box.label} ${(box.conf * 100).toFixed(1)}%`,
    });
  });
  queryPoints.forEach((qp) => {
    drawQueryCrosshair(ctx, dx + qp.x * dw, dy + qp.y * dh, qp.color || '#A78BFA', qp.tag, 1);
  });
}

function drawSyntheticLaparoscopicScene(ctx, w, h, sceneId) {
  const bg = ctx.createRadialGradient(w * 0.48, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
  bg.addColorStop(0, '#9E4649');
  bg.addColorStop(0.45, '#742B32');
  bg.addColorStop(0.8, '#46161C');
  bg.addColorStop(1, '#120709');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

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
  ctx.restore();

  drawGrasper(ctx, w * 0.04, h * 0.92, w * 0.39, h * 0.48);
  drawLHook(ctx, w * 0.96, h * 0.08, w * 0.60, h * 0.40);
  if (sceneId !== 'two_tools') {
    drawScissors(ctx, w * 0.92, h * 0.94, w * 0.55, h * 0.64);
  }
}

function drawGrasper(ctx, sx, sy, tx, ty) {
  ctx.save();
  const angle = Math.atan2(ty - sy, tx - sx);
  const len = Math.hypot(tx - sx, ty - sy);
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, -6, len - 36, 12);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(len - 38, -6.5, 10, 13);
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.moveTo(len - 28, -4); ctx.lineTo(len + 2, -10); ctx.lineTo(len + 4, -5); ctx.lineTo(len - 26, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(len - 28, 4); ctx.lineTo(len + 2, 10); ctx.lineTo(len + 4, 5); ctx.lineTo(len - 26, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawLHook(ctx, sx, sy, tx, ty) {
  ctx.save();
  const angle = Math.atan2(ty - sy, tx - sx);
  const len = Math.hypot(tx - sx, ty - sy);
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(0, -5, len - 28, 10);
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(len - 28, -4, 10, 8);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(len - 18, 0); ctx.lineTo(len - 2, 0); ctx.lineTo(len - 2, 10); ctx.stroke();
  ctx.restore();
}

function drawScissors(ctx, sx, sy, tx, ty) {
  ctx.save();
  const angle = Math.atan2(ty - sy, tx - sx);
  const len = Math.hypot(tx - sx, ty - sy);
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, -5, len - 32, 10);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(len - 32, -5.5, 8, 11);
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(len - 24, -2); ctx.quadraticCurveTo(len - 8, -11, len + 4, -8); ctx.lineTo(len - 20, 1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.moveTo(len - 24, 2); ctx.quadraticCurveTo(len - 8, 11, len + 4, 8); ctx.lineTo(len - 20, -1); ctx.closePath(); ctx.fill();
  ctx.restore();
}
