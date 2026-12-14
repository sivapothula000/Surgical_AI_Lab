import React from 'react';

/**
 * Distinct, technically accurate SVG architecture diagram for RT-DETR (CVPR 2024).
 * Clearly separates:
 * - Input Image
 * - Multi-Scale CNN Backbone (S3, S4, S5)
 * - Efficient Hybrid Encoder: AIFI (Self-Attention ONLY on S5) + CCFM (RepC3 Cross-Scale Fusion)
 * - Uncertainty-Minimal Query Selection (Top-300 queries from 8,400 encoder tokens)
 * - 6-Layer Transformer Decoder (Self-Attn + Deformable Cross-Attn + Iterative Box Refinement)
 * - End-to-End NMS-Free Bipartite Predictions
 */
export default function RtdetrDiagramSVG({
  activeStageId,
  onSelectStage,
  isPlaying = true,
  replayKey = 0,
  zoom = 1,
  decoderLayer = 6,
}) {
  const isActive = (id) => activeStageId === id;
  const isFlow = (a, b) => isPlaying && (activeStageId === a || activeStageId === b);

  const strokeFor = (id, def = '#2C426B', act = '#A78BFA') => (isActive(id) ? act : def);
  const fillFor = (id, def = '#10192B', act = '#1F1638') => (isActive(id) ? act : def);

  return (
    <div className="w-full overflow-auto bg-[#060A13] rounded border border-[#1E2D4A] bg-blueprint-fine">
      <div style={{ width: `${Math.max(100, zoom * 100)}%`, minWidth: zoom < 1 ? `${zoom * 100}%` : undefined }}>
        <svg key={replayKey} viewBox="0 0 1320 640" className="w-full h-auto select-none block">
          <defs>
            <filter id="glowViolet" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker
              id="arrowV"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#A78BFA" />
            </marker>
            <marker
              id="arrowC"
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
              id="arrowM"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
            </marker>
          </defs>

          {/* Column Blueprint Sections */}
          <rect x="16" y="16" width="120" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
          <text x="76" y="36" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono">
            INPUT
          </text>

          <rect x="148" y="16" width="208" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
          <text x="252" y="36" textAnchor="middle" fill="#38BDF8" fontSize="10" fontFamily="JetBrains Mono">
            CNN BACKBONE (HGNetv2/ResNet)
          </text>

          <rect x="368" y="16" width="388" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
          <text x="562" y="36" textAnchor="middle" fill="#A78BFA" fontSize="10" fontFamily="JetBrains Mono">
            EFFICIENT HYBRID ENCODER (AIFI + CCFM)
          </text>

          <rect x="768" y="16" width="176" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
          <text x="856" y="36" textAnchor="middle" fill="#F97316" fontSize="10" fontFamily="JetBrains Mono">
            QUERY SELECTION
          </text>

          <rect x="956" y="16" width="204" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
          <text x="1058" y="36" textAnchor="middle" fill="#C084FC" fontSize="10" fontFamily="JetBrains Mono">
            TRANSFORMER DECODER
          </text>

          <rect x="1172" y="16" width="132" height="608" rx="4" fill="#0B1220" stroke="#1E2D4A" />
          <text x="1238" y="36" textAnchor="middle" fill="#10B981" fontSize="10" fontFamily="JetBrains Mono">
            NMS-FREE SET
          </text>

          {/* 1. INPUT IMAGE */}
          <g
            onClick={() => onSelectStage('rtdetr_input')}
            className="cursor-pointer"
            filter={isActive('rtdetr_input') ? 'url(#glowViolet)' : undefined}
          >
            <rect
              x="30"
              y="220"
              width="92"
              height="140"
              rx="4"
              fill={fillFor('rtdetr_input', '#0F172A', '#1E1B4B')}
              stroke={strokeFor('rtdetr_input', '#38BDF8', '#A78BFA')}
              strokeWidth={isActive('rtdetr_input') ? 2.2 : 1.4}
            />
            <rect x="38" y="242" width="76" height="76" rx="2" fill="#4A171D" stroke="#1E2D4A" />
            <line x1="42" y1="312" x2="76" y2="278" stroke="#CBD5E1" strokeWidth="4" />
            <line x1="110" y1="248" x2="82" y2="274" stroke="#60A5FA" strokeWidth="3.5" />
            <text x="76" y="234" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              SURGICAL FRAME
            </text>
            <text x="76" y="336" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono">
              640×640×3
            </text>
            <text x="76" y="350" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="JetBrains Mono">
              Normalized RGB
            </text>
          </g>

          {/* Input -> Backbone */}
          <path
            d="M 122 290 L 164 170"
            fill="none"
            stroke={isFlow('rtdetr_input', 'rtdetr_backbone') ? '#22D3EE' : '#475569'}
            strokeWidth={isFlow('rtdetr_input', 'rtdetr_backbone') ? 2.2 : 1.5}
            className={isFlow('rtdetr_input', 'rtdetr_backbone') ? 'animate-flow-dash' : ''}
            markerEnd={isFlow('rtdetr_input', 'rtdetr_backbone') ? 'url(#arrowC)' : 'url(#arrowM)'}
          />

          {/* 2. CNN BACKBONE (S3, S4, S5) */}
          <g
            onClick={() => onSelectStage('rtdetr_backbone')}
            className="cursor-pointer"
            filter={isActive('rtdetr_backbone') ? 'url(#glowViolet)' : undefined}
          >
            {/* Stage S3 */}
            <rect
              x="166"
              y="120"
              width="172"
              height="92"
              rx="4"
              fill={fillFor('rtdetr_backbone', '#10192B', '#132A3E')}
              stroke={strokeFor('rtdetr_backbone', '#0284C7', '#22D3EE')}
              strokeWidth={isActive('rtdetr_backbone') ? 2.2 : 1.3}
            />
            <text x="252" y="144" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="600">
              Backbone Stage S3
            </text>
            <text x="252" y="164" textAnchor="middle" fill="#22D3EE" fontSize="10" fontFamily="JetBrains Mono">
              80×80 · Stride /8
            </text>
            <text x="252" y="184" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              1×1 Proj → C=256 (6,400 tok)
            </text>

            <line x1="252" y1="212" x2="252" y2="254" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowM)" />

            {/* Stage S4 */}
            <rect
              x="166"
              y="258"
              width="172"
              height="92"
              rx="4"
              fill={fillFor('rtdetr_backbone', '#10192B', '#132A3E')}
              stroke={strokeFor('rtdetr_backbone', '#0284C7', '#22D3EE')}
              strokeWidth={isActive('rtdetr_backbone') ? 2.2 : 1.3}
            />
            <text x="252" y="282" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="600">
              Backbone Stage S4
            </text>
            <text x="252" y="302" textAnchor="middle" fill="#38BDF8" fontSize="10" fontFamily="JetBrains Mono">
              40×40 · Stride /16
            </text>
            <text x="252" y="322" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              1×1 Proj → C=256 (1,600 tok)
            </text>

            <line x1="252" y1="350" x2="252" y2="394" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowM)" />

            {/* Stage S5 */}
            <rect
              x="166"
              y="398"
              width="172"
              height="104"
              rx="4"
              fill={fillFor('rtdetr_backbone', '#10192B', '#132A3E')}
              stroke={strokeFor('rtdetr_backbone', '#0284C7', '#22D3EE')}
              strokeWidth={isActive('rtdetr_backbone') ? 2.2 : 1.3}
            />
            <text x="252" y="422" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="600">
              Backbone Stage S5
            </text>
            <text x="252" y="442" textAnchor="middle" fill="#60A5FA" fontSize="10" fontFamily="JetBrains Mono">
              20×20 · Stride /32
            </text>
            <text x="252" y="462" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              1×1 Proj → C=256 (400 tok)
            </text>
            <text x="252" y="482" textAnchor="middle" fill="#A78BFA" fontSize="8" fontFamily="JetBrains Mono">
              Only S5 enters Self-Attention!
            </text>
          </g>

          {/* 3. HYBRID ENCODER PART 1: AIFI (ONLY ON S5) */}
          <path
            d="M 338 450 L 386 450"
            fill="none"
            stroke={isFlow('rtdetr_backbone', 'rtdetr_aifi') ? '#A78BFA' : '#475569'}
            strokeWidth={isFlow('rtdetr_backbone', 'rtdetr_aifi') ? 2.2 : 1.5}
            className={isFlow('rtdetr_backbone', 'rtdetr_aifi') ? 'animate-flow-dash' : ''}
            markerEnd={isFlow('rtdetr_backbone', 'rtdetr_aifi') ? 'url(#arrowV)' : 'url(#arrowM)'}
          />

          <g
            onClick={() => onSelectStage('rtdetr_aifi')}
            className="cursor-pointer"
            filter={isActive('rtdetr_aifi') ? 'url(#glowViolet)' : undefined}
          >
            <rect
              x="390"
              y="394"
              width="156"
              height="156"
              rx="4"
              fill={fillFor('rtdetr_aifi', '#141029', '#25144B')}
              stroke={strokeFor('rtdetr_aifi', '#7C3AED', '#C4B5FD')}
              strokeWidth={isActive('rtdetr_aifi') ? 2.4 : 1.5}
            />
            <text x="468" y="416" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="700">
              AIFI Transformer
            </text>
            <text x="468" y="432" textAnchor="middle" fill="#A78BFA" fontSize="8.5" fontFamily="JetBrains Mono">
              Intra-Scale (S5 Only)
            </text>

            {/* Attention Matrix Grid Visual */}
            <rect x="412" y="444" width="112" height="58" rx="3" fill="#060A13" stroke="#6D28D9" />
            <text x="468" y="462" textAnchor="middle" fill="#C4B5FD" fontSize="9.5" fontFamily="JetBrains Mono">
              MHSA(Q, K, V) + FFN
            </text>
            <text x="468" y="477" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              400×400 Attn Matrix
            </text>
            <text x="468" y="492" textAnchor="middle" fill="#38BDF8" fontSize="8" fontFamily="JetBrains Mono">
              + 2D Sin-Cos PosEmb
            </text>

            <text x="468" y="522" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontFamily="JetBrains Mono">
              Output: F5 (20×20×256)
            </text>
            <text x="468" y="538" textAnchor="middle" fill="#10B981" fontSize="8" fontFamily="JetBrains Mono">
              ~95% FLOP reduction vs full attn
            </text>
          </g>

          {/* 4. HYBRID ENCODER PART 2: CCFM */}
          {/* Lateral S3 & S4 bypassing AIFI directly into CCFM */}
          <path
            d="M 338 166 L 568 166"
            fill="none"
            stroke={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? '#22D3EE' : '#475569'}
            strokeWidth={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? 2 : 1.4}
            strokeDasharray={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? '6 6' : '4 3'}
            className={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? 'animate-flow-dash' : ''}
            markerEnd={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? 'url(#arrowC)' : 'url(#arrowM)'}
          />
          <path
            d="M 338 304 L 568 304"
            fill="none"
            stroke={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? '#22D3EE' : '#475569'}
            strokeWidth={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? 2 : 1.4}
            strokeDasharray={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? '6 6' : '4 3'}
            className={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? 'animate-flow-dash' : ''}
            markerEnd={isFlow('rtdetr_backbone', 'rtdetr_ccfm') ? 'url(#arrowC)' : 'url(#arrowM)'}
          />
          {/* AIFI F5 -> CCFM */}
          <path
            d="M 546 472 L 570 472"
            fill="none"
            stroke={isFlow('rtdetr_aifi', 'rtdetr_ccfm') ? '#A78BFA' : '#475569'}
            strokeWidth={isFlow('rtdetr_aifi', 'rtdetr_ccfm') ? 2.2 : 1.5}
            className={isFlow('rtdetr_aifi', 'rtdetr_ccfm') ? 'animate-flow-dash' : ''}
            markerEnd={isFlow('rtdetr_aifi', 'rtdetr_ccfm') ? 'url(#arrowV)' : 'url(#arrowM)'}
          />

          <g
            onClick={() => onSelectStage('rtdetr_ccfm')}
            className="cursor-pointer"
            filter={isActive('rtdetr_ccfm') ? 'url(#glowViolet)' : undefined}
          >
            <rect
              x="572"
              y="108"
              width="166"
              height="442"
              rx="4"
              fill={fillFor('rtdetr_ccfm', '#10192B', '#1C1638')}
              stroke={strokeFor('rtdetr_ccfm', '#4F46E5', '#A78BFA')}
              strokeWidth={isActive('rtdetr_ccfm') ? 2.2 : 1.4}
            />
            <text x="655" y="132" textAnchor="middle" fill="#C4B5FD" fontSize="11" fontWeight="700">
              CCFM Cross-Scale Fusion
            </text>
            <text x="655" y="148" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono">
              RepC3 + Up/Down Fusion
            </text>

            {/* F3' Node */}
            <rect x="590" y="164" width="130" height="60" rx="3" fill="#060A13" stroke="#38BDF8" />
            <text x="655" y="186" textAnchor="middle" fill="#22D3EE" fontSize="10" fontFamily="JetBrains Mono">
              F3&apos; (80×80×256)
            </text>
            <text x="655" y="204" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              RepC3(S3 ⊕ Up(F4))
            </text>

            {/* Bidirectional arrows inside CCFM */}
            <line x1="635" y1="274" x2="635" y2="228" stroke="#A78BFA" strokeWidth="1.5" markerEnd="url(#arrowV)" />
            <line x1="675" y1="224" x2="675" y2="270" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowC)" />

            {/* F4' Node */}
            <rect x="590" y="274" width="130" height="64" rx="3" fill="#060A13" stroke="#6366F1" />
            <text x="655" y="298" textAnchor="middle" fill="#818CF8" fontSize="10" fontFamily="JetBrains Mono">
              F4&apos; (40×40×256)
            </text>
            <text x="655" y="316" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              RepC3(S4 ⊕ Up(F5) ⊕ Dn(F3&apos;))
            </text>

            <line x1="635" y1="422" x2="635" y2="342" stroke="#A78BFA" strokeWidth="1.5" markerEnd="url(#arrowV)" />
            <line x1="675" y1="338" x2="675" y2="418" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowC)" />

            {/* F5' Node */}
            <rect x="590" y="422" width="130" height="64" rx="3" fill="#060A13" stroke="#8B5CF6" />
            <text x="655" y="446" textAnchor="middle" fill="#C4B5FD" fontSize="10" fontFamily="JetBrains Mono">
              F5&apos; (20×20×256)
            </text>
            <text x="655" y="464" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              RepC3(F5 ⊕ Down(F4&apos;))
            </text>

            <text x="655" y="514" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontFamily="JetBrains Mono">
              Flattened Encoder Memory:
            </text>
            <text x="655" y="532" textAnchor="middle" fill="#22D3EE" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono">
              8,400 Tokens × 256-d
            </text>
          </g>

          {/* CCFM Memory -> Query Selection & Decoder */}
          <path
            d="M 738 306 L 780 306"
            fill="none"
            stroke={isFlow('rtdetr_ccfm', 'rtdetr_query_selection') ? '#F97316' : '#475569'}
            strokeWidth={isFlow('rtdetr_ccfm', 'rtdetr_query_selection') ? 2.2 : 1.5}
            className={isFlow('rtdetr_ccfm', 'rtdetr_query_selection') ? 'animate-flow-dash' : ''}
            markerEnd="url(#arrowM)"
          />
          {/* Direct Memory Key/Value bypass line to Decoder Cross-Attention */}
          <path
            d="M 738 188 L 1058 188 L 1058 214"
            fill="none"
            stroke={isFlow('rtdetr_ccfm', 'rtdetr_decoder') ? '#22D3EE' : '#334155'}
            strokeWidth={isFlow('rtdetr_ccfm', 'rtdetr_decoder') ? 2 : 1.3}
            strokeDasharray="5 4"
            markerEnd={isFlow('rtdetr_ccfm', 'rtdetr_decoder') ? 'url(#arrowC)' : 'url(#arrowM)'}
          />
          <text x="900" y="180" textAnchor="middle" fill="#38BDF8" fontSize="8.5" fontFamily="JetBrains Mono">
            Multi-Scale Memory (K, V) → Decoder Cross-Attention
          </text>

          {/* 5. UNCERTAINTY-MINIMAL QUERY SELECTION */}
          <g
            onClick={() => onSelectStage('rtdetr_query_selection')}
            className="cursor-pointer"
            filter={isActive('rtdetr_query_selection') ? 'url(#glowViolet)' : undefined}
          >
            <rect
              x="782"
              y="224"
              width="148"
              height="244"
              rx="4"
              fill={fillFor('rtdetr_query_selection', '#10192B', '#2B1810')}
              stroke={strokeFor('rtdetr_query_selection', '#C2410C', '#F97316')}
              strokeWidth={isActive('rtdetr_query_selection') ? 2.2 : 1.4}
            />
            <text x="856" y="248" textAnchor="middle" fill="#FDBA74" fontSize="10.5" fontWeight="700">
              Uncertainty-Minimal
            </text>
            <text x="856" y="263" textAnchor="middle" fill="#FDBA74" fontSize="10.5" fontWeight="700">
              Query Selection
            </text>

            <rect x="794" y="278" width="124" height="58" rx="3" fill="#060A13" stroke="#EA580C" />
            <text x="856" y="297" textAnchor="middle" fill="#FB923C" fontSize="9" fontFamily="JetBrains Mono">
              U = || P(box) − C(cls) ||
            </text>
            <text x="856" y="314" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              Scores 8,400 Tokens
            </text>
            <text x="856" y="328" textAnchor="middle" fill="#64748B" fontSize="7.5" fontFamily="JetBrains Mono">
              Min Uncertainty = Best Anchor
            </text>

            <line x1="856" y1="336" x2="856" y2="362" stroke="#F97316" strokeWidth="1.5" markerEnd="url(#arrowM)" />

            <rect x="794" y="364" width="124" height="86" rx="3" fill="#060A13" stroke="#F97316" />
            <text x="856" y="384" textAnchor="middle" fill="#FED7AA" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono">
              Top-K = 300 Queries
            </text>
            <text x="856" y="404" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              • Query Content (256-d)
            </text>
            <text x="856" y="420" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              • Init Ref Box (cx,cy,w,h)
            </text>
            <text x="856" y="438" textAnchor="middle" fill="#10B981" fontSize="8" fontFamily="JetBrains Mono">
              Replaces Anchors/Grid
            </text>
          </g>

          {/* Query Selection -> Transformer Decoder */}
          <path
            d="M 930 346 L 970 346"
            fill="none"
            stroke={isFlow('rtdetr_query_selection', 'rtdetr_decoder') ? '#A78BFA' : '#475569'}
            strokeWidth={isFlow('rtdetr_query_selection', 'rtdetr_decoder') ? 2.2 : 1.5}
            className={isFlow('rtdetr_query_selection', 'rtdetr_decoder') ? 'animate-flow-dash' : ''}
            markerEnd={isFlow('rtdetr_query_selection', 'rtdetr_decoder') ? 'url(#arrowV)' : 'url(#arrowM)'}
          />

          {/* 6. TRANSFORMER DECODER (6 Layers) */}
          <g
            onClick={() => onSelectStage('rtdetr_decoder')}
            className="cursor-pointer"
            filter={isActive('rtdetr_decoder') ? 'url(#glowViolet)' : undefined}
          >
            <rect
              x="972"
              y="214"
              width="174"
              height="310"
              rx="4"
              fill={fillFor('rtdetr_decoder', '#10192B', '#231445')}
              stroke={strokeFor('rtdetr_decoder', '#9333EA', '#D8B4FE')}
              strokeWidth={isActive('rtdetr_decoder') ? 2.4 : 1.5}
            />
            <text x="1059" y="236" textAnchor="middle" fill="#E9D5FF" fontSize="10.5" fontWeight="700">
              Transformer Decoder
            </text>
            <text x="1059" y="251" textAnchor="middle" fill="#C084FC" fontSize="8.5" fontFamily="JetBrains Mono">
              Active Layer: L{decoderLayer} / 6
            </text>

            {/* Self-Attention Box */}
            <rect x="984" y="264" width="150" height="58" rx="3" fill="#060A13" stroke="#A855F7" />
            <text x="1059" y="283" textAnchor="middle" fill="#D8B4FE" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono">
              Query Self-Attention
            </text>
            <text x="1059" y="299" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              300 Queries Deduplicate
            </text>
            <text x="1059" y="313" textAnchor="middle" fill="#10B981" fontSize="7.5" fontFamily="JetBrains Mono">
              (Suppresses Duplicates Internally)
            </text>

            <line x1="1059" y1="322" x2="1059" y2="338" stroke="#A78BFA" strokeWidth="1.4" />

            {/* Multi-Scale Deformable Cross-Attention */}
            <rect x="984" y="338" width="150" height="62" rx="3" fill="#060A13" stroke="#38BDF8" />
            <text x="1059" y="357" textAnchor="middle" fill="#7DD3FC" fontSize="9.2" fontWeight="600" fontFamily="JetBrains Mono">
              Deformable Cross-Attn
            </text>
            <text x="1059" y="373" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              Samples F3&apos;, F4&apos;, F5&apos; around
            </text>
            <text x="1059" y="387" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              Reference Box Points
            </text>

            <line x1="1059" y1="400" x2="1059" y2="416" stroke="#A78BFA" strokeWidth="1.4" />

            {/* FFN + Iterative Refinement */}
            <rect x="984" y="416" width="150" height="58" rx="3" fill="#060A13" stroke="#F97316" />
            <text x="1059" y="435" textAnchor="middle" fill="#FDBA74" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono">
              FFN + Box Refinement
            </text>
            <text x="1059" y="451" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">
              Δ(cx, cy, w, h) + Cls Head
            </text>
            <text x="1059" y="465" textAnchor="middle" fill="#64748B" fontSize="7.5" fontFamily="JetBrains Mono">
              Auxiliary Loss at L1..L6
            </text>

            {/* Layer loop indicator */}
            <path
              d="M 1134 445 L 1142 445 L 1142 293 L 1134 293"
              fill="none"
              stroke="#C084FC"
              strokeWidth="1.3"
              strokeDasharray="3 2"
            />
            <text x="1059" y="502" textAnchor="middle" fill="#C4B5FD" fontSize="8.5" fontFamily="JetBrains Mono">
              ×6 Iterative Refinement
            </text>
          </g>

          {/* Decoder -> Final NMS-Free Output */}
          <path
            d="M 1146 369 L 1184 369"
            fill="none"
            stroke={isFlow('rtdetr_decoder', 'rtdetr_final') ? '#10B981' : '#475569'}
            strokeWidth={isFlow('rtdetr_decoder', 'rtdetr_final') ? 2.2 : 1.5}
            className={isFlow('rtdetr_decoder', 'rtdetr_final') ? 'animate-flow-dash' : ''}
            markerEnd={isFlow('rtdetr_decoder', 'rtdetr_final') ? 'url(#arrowC)' : 'url(#arrowM)'}
          />

          {/* 7. FINAL NMS-FREE OUTPUT */}
          <g
            onClick={() => onSelectStage('rtdetr_final')}
            className="cursor-pointer"
            filter={isActive('rtdetr_final') ? 'url(#glowViolet)' : undefined}
          >
            <rect
              x="1186"
              y="238"
              width="106"
              height="252"
              rx="4"
              fill={fillFor('rtdetr_final', '#10192B', '#0D2922')}
              stroke={strokeFor('rtdetr_final', '#059669', '#10B981')}
              strokeWidth={isActive('rtdetr_final') ? 2.2 : 1.4}
            />
            <text x="1239" y="262" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
              End-to-End
            </text>
            <text x="1239" y="276" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
              NMS-Free
            </text>

            {/* NMS-Free Badge */}
            <rect x="1196" y="290" width="86" height="28" rx="3" fill="#064E3B" stroke="#10B981" />
            <text x="1239" y="308" textAnchor="middle" fill="#A7F3D0" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono">
              ZERO NMS!
            </text>

            {/* Mini preview */}
            <rect x="1196" y="330" width="86" height="72" rx="2" fill="#4A171D" stroke="#1E2D4A" />
            <line x1="1200" y1="396" x2="1232" y2="364" stroke="#CBD5E1" strokeWidth="3.5" />
            <line x1="1276" y1="338" x2="1244" y2="360" stroke="#60A5FA" strokeWidth="3" />
            <rect x="1220" y="352" width="24" height="22" fill="none" stroke="#10B981" strokeWidth="1.5" />
            <rect x="1238" y="348" width="22" height="22" fill="none" stroke="#F97316" strokeWidth="1.5" />

            <text x="1239" y="424" textAnchor="middle" fill="#E2E8F0" fontSize="8.5" fontFamily="JetBrains Mono">
              1-to-1 Hungarian
            </text>
            <text x="1239" y="438" textAnchor="middle" fill="#E2E8F0" fontSize="8.5" fontFamily="JetBrains Mono">
              Set Matching
            </text>
            <text x="1239" y="460" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontFamily="JetBrains Mono">
              Score Filter Only
            </text>
            <text x="1239" y="474" textAnchor="middle" fill="#6EE7B7" fontSize="8" fontFamily="JetBrains Mono">
              (score ≥ 0.45)
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
