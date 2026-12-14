import React from 'react';
import { motion } from 'framer-motion';

/**
 * Interactive, research-paper-inspired SVG architecture diagram for YOLOv8 and YOLO11.
 * No simple "6 rectangular boxes" — renders multi-scale 3D-layered feature tensor slabs,
 * FPN top-down upsampling + concat nodes, PAN bottom-up strided downsampling + concat nodes,
 * decoupled classification/regression heads (showing YOLO11 DWConv vs YOLOv8 Conv3x3, and
 * YOLO11 C2PSA spatial attention), NMS filtering funnel, and output projection.
 */
export default function YoloDiagramSVG({
  version = 'yolov8',
  activeStageId,
  onSelectStage,
  isPlaying = true,
  replayKey = 0,
  zoom = 1,
}) {
  const isV11 = version === 'yolo11';

  const isStageActive = (id) => activeStageId === id;
  const isFlowActive = (fromId, toId) =>
    isPlaying && (activeStageId === fromId || activeStageId === toId);

  const stageStroke = (id, defaultColor = '#2C426B', activeColor = '#22D3EE') =>
    isStageActive(id) ? activeColor : defaultColor;

  const stageFill = (id, defaultFill = '#10192B', activeFill = '#132A3E') =>
    isStageActive(id) ? activeFill : defaultFill;

  const blockLabel = isV11 ? 'C3k2' : 'C2f';

  return (
    <div className="w-full overflow-auto bg-[#060A13] rounded border border-[#1E2D4A] bg-blueprint-fine">
      <div style={{ width: `${Math.max(100, zoom * 100)}%`, minWidth: zoom < 1 ? `${zoom * 100}%` : undefined }}>
        <svg
          key={`${version}-${replayKey}`}
          viewBox="0 0 1320 640"
          className="w-full h-auto select-none block"
        >
          <defs>
            <filter id="glowCyan" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glowOrange" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker
              id="arrowCyan"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#22D3EE" />
            </marker>
            <marker
              id="arrowMuted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
            </marker>
            <marker
              id="arrowOrange"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#F97316" />
            </marker>
            <marker
              id="arrowViolet"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#A78BFA" />
            </marker>
          </defs>

          {/* Column Region Backdrops (Scientific Blueprint Zoning) */}
          <g opacity="0.9">
            <rect x="16" y="16" width="128" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
            <text x="80" y="36" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono">
              INPUT TENSOR
            </text>

            <rect x="160" y="16" width="290" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
            <text x="305" y="36" textAnchor="middle" fill="#38BDF8" fontSize="10" fontFamily="JetBrains Mono">
              BACKBONE ({isV11 ? 'C3k2 + SPPF + C2PSA' : 'CSPDarknet C2f + SPPF'})
            </text>

            <rect x="466" y="16" width="320" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
            <text x="626" y="36" textAnchor="middle" fill="#A78BFA" fontSize="10" fontFamily="JetBrains Mono">
              NECK (PAN-FPN MULTI-SCALE FUSION)
            </text>

            <rect x="802" y="16" width="244" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
            <text x="924" y="36" textAnchor="middle" fill="#F97316" fontSize="10" fontFamily="JetBrains Mono">
              DECOUPLED ANCHOR-FREE HEAD
            </text>

            <rect x="1062" y="16" width="242" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
            <text x="1183" y="36" textAnchor="middle" fill="#10B981" fontSize="10" fontFamily="JetBrains Mono">
              POST-PROCESSING & OUTPUT
            </text>
          </g>

          {/* ==================== 1. INPUT IMAGE ==================== */}
          <g
            onClick={() => onSelectStage('input_preprocess')}
            className="cursor-pointer"
            filter={isStageActive('input_preprocess') ? 'url(#glowCyan)' : undefined}
          >
            {/* 3D RGB Tensor Stack */}
            <rect x="38" y="218" width="84" height="128" rx="3" fill="#1E293B" stroke="#334155" />
            <rect x="34" y="224" width="84" height="128" rx="3" fill="#172554" stroke="#3B82F6" />
            <rect
              x="30"
              y="230"
              width="84"
              height="128"
              rx="3"
              fill={stageFill('input_preprocess', '#0F172A', '#132A3E')}
              stroke={stageStroke('input_preprocess', '#38BDF8', '#22D3EE')}
              strokeWidth={isStageActive('input_preprocess') ? 2.2 : 1.4}
            />
            {/* Stylized surgical scene thumbnail inside input tensor */}
            <rect x="36" y="246" width="72" height="72" rx="2" fill="#4A171D" stroke="#1E2D4A" />
            <line x1="40" y1="312" x2="72" y2="278" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
            <line x1="104" y1="252" x2="78" y2="276" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="78" y1="276" x2="75" y2="285" stroke="#E2E8F0" strokeWidth="2" />
            <circle cx="72" cy="282" r="22" fill="none" stroke="rgba(34,211,238,0.35)" strokeDasharray="3 3" />

            <text x="72" y="241" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              RGB LETTERBOX
            </text>
            <text x="72" y="334" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
              640×640×3
            </text>
            <text x="72" y="348" textAnchor="middle" fill="#64748B" fontSize="8.5" fontFamily="JetBrains Mono">
              [1, 3, 640, 640]
            </text>
          </g>

          {/* Input -> Stem Connection */}
          <path
            d="M 118 294 L 176 115"
            fill="none"
            stroke={isFlowActive('input_preprocess', 'backbone_stem') ? '#22D3EE' : '#334155'}
            strokeWidth={isFlowActive('input_preprocess', 'backbone_stem') ? 2.2 : 1.4}
            className={isFlowActive('input_preprocess', 'backbone_stem') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('input_preprocess', 'backbone_stem') ? 'url(#arrowCyan)' : 'url(#arrowMuted)'}
          />

          {/* ==================== 2. BACKBONE STEM (P1 -> P2) ==================== */}
          <g
            onClick={() => onSelectStage('backbone_stem')}
            className="cursor-pointer"
            filter={isStageActive('backbone_stem') ? 'url(#glowCyan)' : undefined}
          >
            {/* P1 Conv 3x3 s=2 */}
            <rect
              x="180"
              y="62"
              width="126"
              height="56"
              rx="4"
              fill={stageFill('backbone_stem')}
              stroke={stageStroke('backbone_stem')}
              strokeWidth={isStageActive('backbone_stem') ? 2.2 : 1.3}
            />
            <text x="243" y="81" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="600">
              Stem Conv 3×3 (s=2)
            </text>
            <text x="243" y="96" textAnchor="middle" fill="#38BDF8" fontSize="9.5" fontFamily="JetBrains Mono">
              P1: 320×320×64
            </text>
            <text x="243" y="109" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono">
              BN + SiLU
            </text>

            {/* Arrow P1 -> P2 */}
            <line x1="243" y1="118" x2="243" y2="140" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arrowMuted)" />

            {/* P2 Conv + C2f/C3k2 */}
            <rect
              x="180"
              y="144"
              width="158"
              height="68"
              rx="4"
              fill={stageFill('backbone_stem')}
              stroke={stageStroke('backbone_stem')}
              strokeWidth={isStageActive('backbone_stem') ? 2.2 : 1.3}
            />
            <text x="259" y="164" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="600">
              Conv (s=2) + {blockLabel}
            </text>
            <text x="259" y="180" textAnchor="middle" fill="#38BDF8" fontSize="9.5" fontFamily="JetBrains Mono">
              P2: 160×160×128
            </text>
            <text x="259" y="196" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              Edges & Metallic Contours
            </text>
          </g>

          {/* Feature Stack Illustration next to P2 */}
          <FeatureTensorMini width={36} height={36} x={360} y={158} color="#38BDF8" layers={3} label="/4" />

          {/* Stem -> P3 */}
          <path
            d="M 259 212 L 259 248"
            fill="none"
            stroke={isFlowActive('backbone_stem', 'backbone_p3') ? '#22D3EE' : '#475569'}
            strokeWidth={isFlowActive('backbone_stem', 'backbone_p3') ? 2.2 : 1.5}
            className={isFlowActive('backbone_stem', 'backbone_p3') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('backbone_stem', 'backbone_p3') ? 'url(#arrowCyan)' : 'url(#arrowMuted)'}
          />

          {/* ==================== 3. BACKBONE P3 (80x80) ==================== */}
          <g
            onClick={() => onSelectStage('backbone_p3')}
            className="cursor-pointer"
            filter={isStageActive('backbone_p3') ? 'url(#glowCyan)' : undefined}
          >
            <rect
              x="180"
              y="252"
              width="166"
              height="76"
              rx="4"
              fill={stageFill('backbone_p3')}
              stroke={stageStroke('backbone_p3')}
              strokeWidth={isStageActive('backbone_p3') ? 2.2 : 1.3}
            />
            <text x="263" y="272" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
              Conv (s=2) + {blockLabel} (P3)
            </text>
            <text x="263" y="290" textAnchor="middle" fill="#22D3EE" fontSize="10" fontFamily="JetBrains Mono">
              80×80×256 · Stride /8
            </text>
            <text x="263" y="308" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              Fine Distal Tips & Clips
            </text>
          </g>
          <FeatureTensorMini width={32} height={32} x={370} y={270} color="#22D3EE" layers={4} label="P3" />

          {/* P3 -> P4 */}
          <path
            d="M 263 328 L 263 368"
            fill="none"
            stroke={isFlowActive('backbone_p3', 'backbone_p4') ? '#22D3EE' : '#475569'}
            strokeWidth={isFlowActive('backbone_p3', 'backbone_p4') ? 2.2 : 1.5}
            className={isFlowActive('backbone_p3', 'backbone_p4') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('backbone_p3', 'backbone_p4') ? 'url(#arrowCyan)' : 'url(#arrowMuted)'}
          />

          {/* ==================== 4. BACKBONE P4 (40x40) ==================== */}
          <g
            onClick={() => onSelectStage('backbone_p4')}
            className="cursor-pointer"
            filter={isStageActive('backbone_p4') ? 'url(#glowCyan)' : undefined}
          >
            <rect
              x="180"
              y="372"
              width="166"
              height="76"
              rx="4"
              fill={stageFill('backbone_p4')}
              stroke={stageStroke('backbone_p4')}
              strokeWidth={isStageActive('backbone_p4') ? 2.2 : 1.3}
            />
            <text x="263" y="392" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
              Conv (s=2) + {blockLabel} (P4)
            </text>
            <text x="263" y="410" textAnchor="middle" fill="#3B82F6" fontSize="10" fontFamily="JetBrains Mono">
              40×40×512 · Stride /16
            </text>
            <text x="263" y="428" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              {isV11 ? 'C3k Nested Kernels · Hinges' : 'Residual Bottlenecks · Jaws'}
            </text>
          </g>
          <FeatureTensorMini width={24} height={24} x={374} y={396} color="#3B82F6" layers={5} label="P4" />

          {/* P4 -> P5 */}
          <path
            d="M 263 448 L 263 486"
            fill="none"
            stroke={isFlowActive('backbone_p4', 'backbone_p5_sppf') ? '#22D3EE' : '#475569'}
            strokeWidth={isFlowActive('backbone_p4', 'backbone_p5_sppf') ? 2.2 : 1.5}
            className={isFlowActive('backbone_p4', 'backbone_p5_sppf') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('backbone_p4', 'backbone_p5_sppf') ? 'url(#arrowCyan)' : 'url(#arrowMuted)'}
          />

          {/* ==================== 5. BACKBONE P5 + SPPF (+ C2PSA for YOLO11) ==================== */}
          <g
            onClick={() => onSelectStage('backbone_p5_sppf')}
            className="cursor-pointer"
            filter={isStageActive('backbone_p5_sppf') ? 'url(#glowCyan)' : undefined}
          >
            <rect
              x="176"
              y="490"
              width="256"
              height="110"
              rx="4"
              fill={stageFill('backbone_p5_sppf')}
              stroke={stageStroke('backbone_p5_sppf')}
              strokeWidth={isStageActive('backbone_p5_sppf') ? 2.2 : 1.3}
            />
            <text x="304" y="510" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
              Conv (s=2) + {blockLabel} (P5 · 20×20)
            </text>

            {/* SPPF Sub-module */}
            <rect x="188" y="522" width={isV11 ? '112' : '232'} height="42" rx="3" fill="#060A13" stroke="#2563EB" />
            <text
              x={isV11 ? 244 : 304}
              y="539"
              textAnchor="middle"
              fill="#60A5FA"
              fontSize="10"
              fontWeight="600"
              fontFamily="JetBrains Mono"
            >
              SPPF (5×5 Pool ×3)
            </text>
            <text x={isV11 ? 244 : 304} y="555" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              Multi-Receptive Concat
            </text>

            {/* C2PSA Block exclusive to YOLO11 */}
            {isV11 && (
              <g>
                <rect x="308" y="522" width="112" height="42" rx="3" fill="#171230" stroke="#8B5CF6" />
                <text x="364" y="539" textAnchor="middle" fill="#C4B5FD" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
                  C2PSA Attention
                </text>
                <text x="364" y="555" textAnchor="middle" fill="#A78BFA" fontSize="8" fontFamily="JetBrains Mono">
                  Spatial Focus (YOLO11)
                </text>
              </g>
            )}

            <text x="304" y="586" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              20×20×512 · Deep Instrument Semantics (/32)
            </text>
          </g>

          {/* ==================== 6. NECK TOP-DOWN FPN ==================== */}
          {/* Lateral skip from P3, P4, P5 into Neck */}
          {/* P5 -> Neck Top-Down Upsample */}
          <path
            d="M 432 544 L 490 544 L 490 480"
            fill="none"
            stroke={isFlowActive('backbone_p5_sppf', 'neck_fpn_topdown') ? '#A78BFA' : '#475569'}
            strokeWidth={isFlowActive('backbone_p5_sppf', 'neck_fpn_topdown') ? 2.2 : 1.5}
            className={isFlowActive('backbone_p5_sppf', 'neck_fpn_topdown') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('backbone_p5_sppf', 'neck_fpn_topdown') ? 'url(#arrowViolet)' : 'url(#arrowMuted)'}
          />
          {/* Lateral P4 -> Concat N4_td */}
          <path
            d="M 408 410 L 492 410"
            fill="none"
            stroke={isFlowActive('backbone_p4', 'neck_fpn_topdown') ? '#A78BFA' : '#475569'}
            strokeWidth={isFlowActive('backbone_p4', 'neck_fpn_topdown') ? 2.2 : 1.4}
            strokeDasharray={isFlowActive('backbone_p4', 'neck_fpn_topdown') ? '6 6' : '4 3'}
            className={isFlowActive('backbone_p4', 'neck_fpn_topdown') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('backbone_p4', 'neck_fpn_topdown') ? 'url(#arrowViolet)' : 'url(#arrowMuted)'}
          />
          {/* Lateral P3 -> Concat N3 */}
          <path
            d="M 412 288 L 492 288"
            fill="none"
            stroke={isFlowActive('backbone_p3', 'neck_fpn_topdown') ? '#A78BFA' : '#475569'}
            strokeWidth={isFlowActive('backbone_p3', 'neck_fpn_topdown') ? 2.2 : 1.4}
            strokeDasharray={isFlowActive('backbone_p3', 'neck_fpn_topdown') ? '6 6' : '4 3'}
            className={isFlowActive('backbone_p3', 'neck_fpn_topdown') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('backbone_p3', 'neck_fpn_topdown') ? 'url(#arrowViolet)' : 'url(#arrowMuted)'}
          />

          <g
            onClick={() => onSelectStage('neck_fpn_topdown')}
            className="cursor-pointer"
            filter={isStageActive('neck_fpn_topdown') ? 'url(#glowCyan)' : undefined}
          >
            {/* Upsample 2x (P5->P4) */}
            <rect
              x="476"
              y="452"
              width="72"
              height="26"
              rx="3"
              fill={stageFill('neck_fpn_topdown', '#10192B', '#231942')}
              stroke={stageStroke('neck_fpn_topdown', '#6D28D9', '#C4B5FD')}
            />
            <text x="512" y="468" textAnchor="middle" fill="#DDD6FE" fontSize="9" fontFamily="JetBrains Mono">
              ↑ Up 2×
            </text>

            {/* Line Up to Concat N4 */}
            <line x1="512" y1="452" x2="512" y2="426" stroke="#8B5CF6" strokeWidth="1.5" />

            {/* Concat + Block at 40x40 (Top-Down) */}
            <circle
              cx="512"
              cy="410"
              r="14"
              fill={stageFill('neck_fpn_topdown', '#171230', '#2E1065')}
              stroke={stageStroke('neck_fpn_topdown', '#8B5CF6', '#DDD6FE')}
              strokeWidth="1.5"
            />
            <text x="512" y="414" textAnchor="middle" fill="#EDE9FE" fontSize="11" fontWeight="700">
              ⊕
            </text>
            <rect
              x="534"
              y="384"
              width="86"
              height="52"
              rx="4"
              fill={stageFill('neck_fpn_topdown', '#10192B', '#231942')}
              stroke={stageStroke('neck_fpn_topdown', '#6D28D9', '#C4B5FD')}
              strokeWidth={isStageActive('neck_fpn_topdown') ? 2 : 1.2}
            />
            <text x="577" y="405" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
              {blockLabel} (FPN)
            </text>
            <text x="577" y="421" textAnchor="middle" fill="#C4B5FD" fontSize="8.5" fontFamily="JetBrains Mono">
              40×40 (N4_td)
            </text>

            {/* Upsample 2x (N4->P3) */}
            <line x1="577" y1="384" x2="577" y2="358" stroke="#8B5CF6" strokeWidth="1.5" />
            <rect
              x="536"
              y="330"
              width="82"
              height="26"
              rx="3"
              fill={stageFill('neck_fpn_topdown', '#10192B', '#231942')}
              stroke={stageStroke('neck_fpn_topdown', '#6D28D9', '#C4B5FD')}
            />
            <text x="577" y="346" textAnchor="middle" fill="#DDD6FE" fontSize="9" fontFamily="JetBrains Mono">
              ↑ Up 2×
            </text>
            <path d="M 577 330 L 577 288 L 528 288" fill="none" stroke="#8B5CF6" strokeWidth="1.5" />

            {/* Concat + Block at 80x80 (N3 Output) */}
            <circle
              cx="512"
              cy="288"
              r="14"
              fill={stageFill('neck_fpn_topdown', '#171230', '#2E1065')}
              stroke={stageStroke('neck_fpn_topdown', '#8B5CF6', '#DDD6FE')}
              strokeWidth="1.5"
            />
            <text x="512" y="292" textAnchor="middle" fill="#EDE9FE" fontSize="11" fontWeight="700">
              ⊕
            </text>
            <rect
              x="476"
              y="206"
              width="136"
              height="58"
              rx="4"
              fill={stageFill('neck_fpn_topdown', '#10192B', '#231942')}
              stroke={stageStroke('neck_fpn_topdown', '#6D28D9', '#C4B5FD')}
              strokeWidth={isStageActive('neck_fpn_topdown') ? 2.2 : 1.3}
            />
            <line x1="512" y1="274" x2="512" y2="264" stroke="#8B5CF6" strokeWidth="1.5" />
            <text x="544" y="228" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="600">
              {blockLabel} → N3
            </text>
            <text x="544" y="246" textAnchor="middle" fill="#22D3EE" fontSize="9.5" fontFamily="JetBrains Mono">
              80×80×256
            </text>
          </g>

          {/* ==================== 7. NECK BOTTOM-UP PAN ==================== */}
          <g
            onClick={() => onSelectStage('neck_pan_bottomup')}
            className="cursor-pointer"
            filter={isStageActive('neck_pan_bottomup') ? 'url(#glowCyan)' : undefined}
          >
            {/* N3 -> Downsample Conv s=2 -> N4 */}
            <path
              d="M 612 245 L 672 245 L 672 312"
              fill="none"
              stroke={isFlowActive('neck_fpn_topdown', 'neck_pan_bottomup') ? '#22D3EE' : '#475569'}
              strokeWidth={isFlowActive('neck_fpn_topdown', 'neck_pan_bottomup') ? 2 : 1.4}
              className={isFlowActive('neck_fpn_topdown', 'neck_pan_bottomup') ? 'animate-flow-dash' : ''}
            />
            <rect
              x="634"
              y="312"
              width="82"
              height="28"
              rx="3"
              fill={stageFill('neck_pan_bottomup', '#10192B', '#132A3E')}
              stroke={stageStroke('neck_pan_bottomup', '#0284C7', '#22D3EE')}
            />
            <text x="675" y="330" textAnchor="middle" fill="#7DD3FC" fontSize="8.8" fontFamily="JetBrains Mono">
              ↓ Conv s=2
            </text>
            <line x1="675" y1="340" x2="675" y2="394" stroke="#38BDF8" strokeWidth="1.5" />

            {/* Skip from N4_td into PAN Concat N4 */}
            <line x1="620" y1="410" x2="660" y2="410" stroke="#8B5CF6" strokeWidth="1.4" strokeDasharray="4 3" />

            <circle
              cx="675"
              cy="410"
              r="14"
              fill={stageFill('neck_pan_bottomup', '#0F172A', '#132A3E')}
              stroke={stageStroke('neck_pan_bottomup', '#38BDF8', '#22D3EE')}
              strokeWidth="1.5"
            />
            <text x="675" y="414" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">
              ⊕
            </text>

            {/* N4 Output Block */}
            <rect
              x="698"
              y="382"
              width="80"
              height="56"
              rx="4"
              fill={stageFill('neck_pan_bottomup', '#10192B', '#132A3E')}
              stroke={stageStroke('neck_pan_bottomup', '#0284C7', '#22D3EE')}
              strokeWidth={isStageActive('neck_pan_bottomup') ? 2.2 : 1.3}
            />
            <text x="738" y="405" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
              {blockLabel}→N4
            </text>
            <text x="738" y="422" textAnchor="middle" fill="#38BDF8" fontSize="8.5" fontFamily="JetBrains Mono">
              40×40
            </text>

            {/* N4 -> Downsample Conv s=2 -> N5 */}
            <line x1="738" y1="438" x2="738" y2="466" stroke="#38BDF8" strokeWidth="1.5" />
            <rect
              x="696"
              y="466"
              width="82"
              height="28"
              rx="3"
              fill={stageFill('neck_pan_bottomup', '#10192B', '#132A3E')}
              stroke={stageStroke('neck_pan_bottomup', '#0284C7', '#22D3EE')}
            />
            <text x="737" y="484" textAnchor="middle" fill="#7DD3FC" fontSize="8.8" fontFamily="JetBrains Mono">
              ↓ Conv s=2
            </text>
            <path d="M 737 494 L 737 544 L 689 544" fill="none" stroke="#38BDF8" strokeWidth="1.5" />

            {/* Skip from Backbone P5 into PAN Concat N5 */}
            <path d="M 432 565 L 675 565 L 675 558" fill="none" stroke="#64748B" strokeWidth="1.3" strokeDasharray="4 3" />

            <circle
              cx="675"
              cy="544"
              r="14"
              fill={stageFill('neck_pan_bottomup', '#0F172A', '#132A3E')}
              stroke={stageStroke('neck_pan_bottomup', '#38BDF8', '#22D3EE')}
              strokeWidth="1.5"
            />
            <text x="675" y="548" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">
              ⊕
            </text>

            {/* N5 Output Block */}
            <rect
              x="564"
              y="516"
              width="90"
              height="56"
              rx="4"
              fill={stageFill('neck_pan_bottomup', '#10192B', '#132A3E')}
              stroke={stageStroke('neck_pan_bottomup', '#0284C7', '#22D3EE')}
              strokeWidth={isStageActive('neck_pan_bottomup') ? 2.2 : 1.3}
            />
            <text x="609" y="539" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
              {blockLabel}→N5
            </text>
            <text x="609" y="556" textAnchor="middle" fill="#38BDF8" fontSize="8.5" fontFamily="JetBrains Mono">
              20×20
            </text>
          </g>

          {/* ==================== NECK -> HEAD CONNECTIONS ==================== */}
          {/* N3 (80x80) -> Head Small */}
          <path
            d="M 612 228 L 770 228 L 770 156 L 814 156"
            fill="none"
            stroke={isFlowActive('neck_fpn_topdown', 'head_decoupled') ? '#F97316' : '#475569'}
            strokeWidth={isFlowActive('neck_fpn_topdown', 'head_decoupled') ? 2.2 : 1.5}
            className={isFlowActive('neck_fpn_topdown', 'head_decoupled') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('neck_fpn_topdown', 'head_decoupled') ? 'url(#arrowOrange)' : 'url(#arrowMuted)'}
          />
          {/* N4 (40x40) -> Head Medium */}
          <path
            d="M 778 410 L 796 410 L 796 340 L 814 340"
            fill="none"
            stroke={isFlowActive('neck_pan_bottomup', 'head_decoupled') ? '#F97316' : '#475569'}
            strokeWidth={isFlowActive('neck_pan_bottomup', 'head_decoupled') ? 2.2 : 1.5}
            className={isFlowActive('neck_pan_bottomup', 'head_decoupled') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('neck_pan_bottomup', 'head_decoupled') ? 'url(#arrowOrange)' : 'url(#arrowMuted)'}
          />
          {/* N5 (20x20) -> Head Large */}
          <path
            d="M 609 572 L 609 595 L 796 595 L 796 520 L 814 520"
            fill="none"
            stroke={isFlowActive('neck_pan_bottomup', 'head_decoupled') ? '#F97316' : '#475569'}
            strokeWidth={isFlowActive('neck_pan_bottomup', 'head_decoupled') ? 2.2 : 1.5}
            className={isFlowActive('neck_pan_bottomup', 'head_decoupled') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('neck_pan_bottomup', 'head_decoupled') ? 'url(#arrowOrange)' : 'url(#arrowMuted)'}
          />

          {/* ==================== 8. DECOUPLED DETECTION HEADS ==================== */}
          <g
            onClick={() => onSelectStage('head_decoupled')}
            className="cursor-pointer"
            filter={isStageActive('head_decoupled') ? 'url(#glowOrange)' : undefined}
          >
            {[
              { y: 84, scale: 'P3 (80×80)', desc: '6,400 cells · Small Tips' },
              { y: 268, scale: 'P4 (40×40)', desc: '1,600 cells · Mid Tools' },
              { y: 448, scale: 'P5 (20×20)', desc: '400 cells · Large Shafts' },
            ].map((head, idx) => (
              <g key={idx}>
                <rect
                  x="816"
                  y={head.y}
                  width="216"
                  height="136"
                  rx="4"
                  fill={stageFill('head_decoupled', '#10192B', '#2A1810')}
                  stroke={stageStroke('head_decoupled', '#9A3412', '#F97316')}
                  strokeWidth={isStageActive('head_decoupled') ? 2.2 : 1.3}
                />
                <text x="924" y={head.y + 18} textAnchor="middle" fill="#FDBA74" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
                  Head {head.scale}
                </text>
                <text x="924" y={head.y + 32} textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
                  {head.desc}
                </text>

                {/* Box Regression Sub-Branch */}
                <rect x="826" y={head.y + 42} width="196" height="36" rx="3" fill="#060A13" stroke="#EA580C" />
                <text x="924" y={head.y + 57} textAnchor="middle" fill="#FB923C" fontSize="9" fontFamily="JetBrains Mono">
                  Box Branch: Conv 3×3 → DFL
                </text>
                <text x="924" y={head.y + 70} textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
                  4 × reg_max (l, t, r, b)
                </text>

                {/* Classification Sub-Branch */}
                <rect x="826" y={head.y + 86} width="196" height="38" rx="3" fill="#060A13" stroke="#0284C7" />
                <text x="924" y={head.y + 101} textAnchor="middle" fill="#38BDF8" fontSize="9" fontFamily="JetBrains Mono">
                  {isV11 ? 'Cls Branch: DWConv 3×3 + PW 1×1' : 'Cls Branch: Conv 3×3 ×2'}
                </text>
                <text x="924" y={head.y + 115} textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
                  nc Class Probabilities
                </text>
              </g>
            ))}
          </g>

          {/* Head -> NMS Connections */}
          {[152, 336, 516].map((hy, i) => (
            <path
              key={i}
              d={`M 1032 ${hy} L 1068 250`}
              fill="none"
              stroke={isFlowActive('head_decoupled', 'nms_postprocess') ? '#10B981' : '#475569'}
              strokeWidth={isFlowActive('head_decoupled', 'nms_postprocess') ? 2 : 1.3}
              className={isFlowActive('head_decoupled', 'nms_postprocess') ? 'animate-flow-dash' : ''}
              markerEnd={isFlowActive('head_decoupled', 'nms_postprocess') ? 'url(#arrowCyan)' : 'url(#arrowMuted)'}
            />
          ))}

          {/* ==================== 9. NMS FILTERING ==================== */}
          <g
            onClick={() => onSelectStage('nms_postprocess')}
            className="cursor-pointer"
            filter={isStageActive('nms_postprocess') ? 'url(#glowCyan)' : undefined}
          >
            <rect
              x="1074"
              y="148"
              width="216"
              height="196"
              rx="4"
              fill={stageFill('nms_postprocess', '#10192B', '#0D2922')}
              stroke={stageStroke('nms_postprocess', '#047857', '#10B981')}
              strokeWidth={isStageActive('nms_postprocess') ? 2.2 : 1.4}
            />
            <text x="1182" y="170" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="600">
              Greedy NMS Post-Process
            </text>
            <text x="1182" y="186" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              8,400 candidates → K boxes
            </text>

            {/* Visual overlapping boxes vs retained */}
            <rect x="1094" y="204" width="176" height="80" rx="3" fill="#060A13" stroke="#1E2D4A" />
            <rect x="1116" y="216" width="54" height="44" fill="none" stroke="#F43F5E" strokeDasharray="3 3" strokeWidth="1.2" />
            <rect x="1126" y="224" width="56" height="46" fill="none" stroke="#F43F5E" strokeDasharray="3 3" strokeWidth="1.2" />
            <rect x="1121" y="220" width="55" height="45" fill="none" stroke="#10B981" strokeWidth="2.2" />
            <text x="1188" y="236" fill="#10B981" fontSize="9" fontFamily="JetBrains Mono">
              Keep: 0.94
            </text>
            <text x="1188" y="251" fill="#F43F5E" fontSize="8.5" fontFamily="JetBrains Mono">
              Drop IoU &gt; τ
            </text>
            <text x="1188" y="266" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono">
              (conf ≥ 0.25)
            </text>

            <text x="1182" y="308" textAnchor="middle" fill="#CBD5E1" fontSize="8.8" fontFamily="JetBrains Mono">
              IoU = (A ∩ B) / (A ∪ B)
            </text>
            <text x="1182" y="326" textAnchor="middle" fill="#F59E0B" fontSize="8" fontFamily="JetBrains Mono">
              Required for YOLO (not RT-DETR)
            </text>
          </g>

          {/* NMS -> Final Output */}
          <path
            d="M 1182 344 L 1182 386"
            fill="none"
            stroke={isFlowActive('nms_postprocess', 'final_output') ? '#10B981' : '#475569'}
            strokeWidth={isFlowActive('nms_postprocess', 'final_output') ? 2.2 : 1.5}
            className={isFlowActive('nms_postprocess', 'final_output') ? 'animate-flow-dash' : ''}
            markerEnd={isFlowActive('nms_postprocess', 'final_output') ? 'url(#arrowCyan)' : 'url(#arrowMuted)'}
          />

          {/* ==================== 10. FINAL OUTPUT ==================== */}
          <g
            onClick={() => onSelectStage('final_output')}
            className="cursor-pointer"
            filter={isStageActive('final_output') ? 'url(#glowCyan)' : undefined}
          >
            <rect
              x="1074"
              y="390"
              width="216"
              height="180"
              rx="4"
              fill={stageFill('final_output', '#10192B', '#0D2A38')}
              stroke={stageStroke('final_output', '#0E7490', '#22D3EE')}
              strokeWidth={isStageActive('final_output') ? 2.2 : 1.4}
            />
            <text x="1182" y="412" textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="600">
              Final Surgical Detections
            </text>

            {/* Mini surgical result preview */}
            <rect x="1096" y="424" width="172" height="96" rx="2" fill="#4A171D" stroke="#1E2D4A" />
            <line x1="1102" y1="510" x2="1156" y2="468" stroke="#CBD5E1" strokeWidth="4" />
            <line x1="1260" y1="434" x2="1204" y2="462" stroke="#60A5FA" strokeWidth="3.5" />
            <rect x="1138" y="452" width="38" height="32" fill="none" stroke="#22D3EE" strokeWidth="1.8" />
            <text x="1140" y="448" fill="#22D3EE" fontSize="7.5" fontFamily="JetBrains Mono">
              Grasper 94%
            </text>
            <rect x="1188" y="446" width="34" height="30" fill="none" stroke="#F97316" strokeWidth="1.8" />
            <text x="1186" y="442" fill="#F97316" fontSize="7.5" fontFamily="JetBrains Mono">
              Hook 92%
            </text>

            <text x="1182" y="542" textAnchor="middle" fill="#E2E8F0" fontSize="9.5" fontFamily="JetBrains Mono">
              Orig-Scale (x1, y1, x2, y2)
            </text>
            <text x="1182" y="557" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono">
              Class + Confidence + Count
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

function FeatureTensorMini({ x, y, width, height, color, layers = 4, label }) {
  return (
    <g>
      {Array.from({ length: layers }).map((_, i) => (
        <rect
          key={i}
          x={x + i * 3}
          y={y - i * 3}
          width={width}
          height={height}
          rx="2"
          fill="#0B1220"
          stroke={color}
          strokeOpacity={0.35 + i * 0.16}
          strokeWidth="1"
        />
      ))}
      <text
        x={x + width / 2 + (layers - 1) * 1.5}
        y={y + height + 13}
        textAnchor="middle"
        fill={color}
        fontSize="8.5"
        fontFamily="JetBrains Mono"
      >
        {label}
      </text>
    </g>
  );
}
