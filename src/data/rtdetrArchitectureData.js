export const RTDETR_STAGES_ORDER = [
  'rtdetr_input',
  'rtdetr_backbone',
  'rtdetr_aifi',
  'rtdetr_ccfm',
  'rtdetr_query_selection',
  'rtdetr_decoder',
  'rtdetr_final',
];

export const RTDETR_STAGE_LABELS = {
  rtdetr_input: '1. Input Image',
  rtdetr_backbone: '2. Backbone (S3–S5)',
  rtdetr_aifi: '3. AIFI',
  rtdetr_ccfm: '4. CCFM',
  rtdetr_query_selection: '5. Query Selection',
  rtdetr_decoder: '6. Decoder',
  rtdetr_final: '7. Output (NMS-Free)',
};

export const RTDETR_SHORT_LABELS = {
  rtdetr_input: 'Input',
  rtdetr_backbone: 'Backbone',
  rtdetr_aifi: 'AIFI',
  rtdetr_ccfm: 'CCFM',
  rtdetr_query_selection: 'Query Selection',
  rtdetr_decoder: 'Decoder',
  rtdetr_final: 'Output',
};

export const RTDETR_COMPONENT_DATA = {
  rtdetr_input: {
    id: 'rtdetr_input',
    stageIndex: '1 / 7',
    group: 'INPUT',
    versionTag: 'RT-DETR · Input',
    componentName: 'Input Image & Normalization',
    mainPurpose:
      'Prepares the laparoscopic RGB frame into a standardized `640×640×3` tensor for the multi-scale backbone.',
    howItWorks: [
      'Resizes the endoscopic image to `640×640` spatial resolution.',
      'Normalizes pixel intensities into floating-point channels `[1, 3, 640, 640]`.',
      'Feeds the image directly into a fast CNN backbone without needing anchor priors.',
    ],
    whyImportant:
      'Consistent input spatial grids ensure the positional encodings inside the Transformer encoder and decoder align accurately with tool coordinates.',
    simpleExample:
      'A `1280×720` surgical scene containing a Grasper, Hook, and Scissors is formatted into a `[1, 3, 640, 640]` tensor.',
    inputOutput: {
      input: 'Raw Laparoscopic Frame (H×W×3)',
      output: 'Normalized Tensor [1, 3, 640, 640]',
    },
    technicalInsight: {
      equation: 'X_in ∈ ℝ^{1 × 3 × 640 × 640}',
      details:
        'RT-DETR supports flexible inference latency tuning after training by varying decoder layer count without retraining, while `640×640` is the standard real-time evaluation size.',
      versionDiff:
        'Unlike YOLO’s letterbox-focused inference, RT-DETR (Baidu CVPR 2024) pairs a CNN backbone with a hybrid transformer encoder rather than a pure CNN PAN-FPN.',
    },
  },

  rtdetr_backbone: {
    id: 'rtdetr_backbone',
    stageIndex: '2 / 7',
    group: 'BACKBONE',
    versionTag: 'RT-DETR · HGNetv2 / ResNet',
    componentName: 'Multi-Scale CNN Backbone (S3, S4, S5)',
    mainPurpose:
      'Extracts hierarchical visual features at three spatial scales (`S3`, `S4`, `S5`) using an efficient convolutional backbone.',
    howItWorks: [
      'Uses `HGNetv2` (default RT-DETR-L/X) or `ResNet-50` stages to downsample the image progressively.',
      'Taps three pyramid stages: `S3 (80×80, /8)`, `S4 (40×40, /16)`, and `S5 (20×20, /32)`.',
      'Projects each scale via `1×1` convolutions to a shared hidden dimension `d_model = 256`.',
    ],
    whyImportant:
      'Pure Vision Transformer backbones are computationally heavy on high-res video. A CNN backbone extracts dense local edges quickly while giving the Hybrid Encoder three crisp spatial scales.',
    simpleExample:
      '`S3 (80×80)` retains thin scissor tips, `S4 (40×40)` captures jaw hinges, and `S5 (20×20)` encodes full-tool identity.',
    inputOutput: {
      input: 'Tensor [1, 3, 640, 640]',
      output: 'S3 [80×80], S4 [40×40], S5 [20×20] (projected to C=256)',
    },
    technicalInsight: {
      equation: 'Tokens(S3, S4, S5) = 6400 + 1600 + 400 = 8,400 spatial locations',
      details:
        'Standard Deformable DETR feeds ALL `8,400` tokens into a multi-scale self-attention encoder, causing severe computational bottlenecks (`O(N²)` or heavy deformable encoder cost). RT-DETR solves this in the next stage (AIFI).',
      versionDiff:
        'RT-DETR uses HGNetv2 or ResNet backbones rather than YOLO’s `C2f`/`C3k2` + `SPPF` neck coupling.',
    },
  },

  rtdetr_aifi: {
    id: 'rtdetr_aifi',
    stageIndex: '3 / 7',
    group: 'HYBRID_ENCODER',
    versionTag: 'RT-DETR · AIFI',
    componentName: 'Hybrid Encoder Part 1: AIFI (Intra-Scale Self-Attention)',
    mainPurpose:
      'Applies Transformer self-attention **only** to the deepest `S5 (20×20)` feature map to model global scene relationships at real-time speed.',
    howItWorks: [
      'Flattens only `S5 (20×20)` into **400 tokens** (`[400, 256]`) and adds 2D sinusoidal positional embeddings.',
      'Runs **Multi-Head Self-Attention (MHSA)** so every `S5` token interacts globally with all other `S5` tokens.',
      'Reshapes the enriched tokens back into `F5 (20×20×256)`.',
      '**Skips** running self-attention on `S3` and `S4`, avoiding `~95%` of encoder attention FLOPs!',
    ],
    whyImportant:
      'High-level `S5` features contain complete semantic concepts ("tool A vs tool B"). Intra-scale attention on `S5` captures global context across the whole surgical field while staying fast enough for >30 FPS.',
    simpleExample:
      'Allows tokens on a partially smoke-occluded instrument shaft in the top-right to attend globally to its tip near the center tissue.',
    inputOutput: {
      input: 'S5 Feature Map [1, 256, 20, 20] (400 tokens)',
      output: 'Attention-Enriched F5 [1, 256, 20, 20]',
    },
    technicalInsight: {
      equation: 'Q = K = V = Flatten(S5) + PosEmb_2D;   F5 = Reshape(FFN(MHSA(Q, K, V)))',
      details:
        'Authors of RT-DETR (CVPR 2024) demonstrated that intra-scale interaction on shallow `S3/S4` maps is redundant because `S3/S4` lack high-level semantic concepts and dominate sequence length (`8,000` vs `400` tokens).',
      versionDiff:
        'Distinct from YOLO: YOLO11’s `C2PSA` uses partial spatial attention inside the backbone; RT-DETR’s `AIFI` acts as a dedicated Transformer encoder layer specifically decoupled from cross-scale fusion.',
    },
  },

  rtdetr_ccfm: {
    id: 'rtdetr_ccfm',
    stageIndex: '4 / 7',
    group: 'HYBRID_ENCODER',
    versionTag: 'RT-DETR · CCFM',
    componentName: 'Hybrid Encoder Part 2: CCFM (Cross-Scale Feature Fusion)',
    mainPurpose:
      'Fuses the attention-enriched `F5` map with `S4` and `S3` via convolutional RepC3 fusion blocks to create multi-scale encoder memory.',
    howItWorks: [
      'Applies top-down upsampling + `1×1` convs + **RepC3** (re-parameterized Conv fusion) blocks from `F5 → S4 → S3`.',
      'Applies bottom-up stride-2 downsampling + RepC3 blocks back across scales.',
      'Outputs three fused `256`-channel feature maps (`F3\', F4\', F5\'`), flattened into encoder memory `8,400 × 256`.',
    ],
    whyImportant:
      'Combines global transformer context from `F5` with crisp `80×80` spatial edges from `S3` so small surgical tool tips can be queried accurately by the decoder.',
    simpleExample:
      'Propagates global scene awareness from `AIFI(S5)` down to `80×80` pixels so tiny scissor blades inherit whole-instrument context.',
    inputOutput: {
      input: 'S3 (80×80), S4 (40×40), AIFI Output F5 (20×20)',
      output: 'Unified Multi-Scale Memory [8,400 × 256]',
    },
    technicalInsight: {
      equation: 'Memory = Concat(Flatten(F3\'), Flatten(F4\'), Flatten(F5\')) ∈ ℝ^{8400 × 256}',
      details:
        'Decoupling intra-scale interaction (`AIFI`) from cross-scale fusion (`CCFM`) is the defining innovation of RT-DETR’s **Efficient Hybrid Encoder**.',
      versionDiff:
        'Although CCFM resembles a PAN-FPN structurally, its role here is preparing unified `256-d` key/value memory tokens for Transformer cross-attention—not feeding dense grid detection heads.',
    },
  },

  rtdetr_query_selection: {
    id: 'rtdetr_query_selection',
    stageIndex: '5 / 7',
    group: 'QUERY_SELECTION',
    versionTag: 'RT-DETR · Query Init',
    componentName: 'Uncertainty-Minimal Query Selection',
    mainPurpose:
      'Selects the top `K = 300` encoder features with minimal discrepancy between localization and classification predictions to initialize Object Queries.',
    howItWorks: [
      'Runs lightweight auxiliary box (`P`) and class (`C`) heads over all `8,400` encoder memory tokens.',
      'Measures **epistemic uncertainty** `U(X)` as the mismatch between the predicted box distribution `P` and class distribution `C`.',
      'Selects the top `300` tokens with the **highest joint quality / lowest uncertainty** (avoiding misaligned "high-class-score, bad-box" tokens).',
      'Initializes `300` **Object Queries** (each having a content embedding + initial 4D reference box).',
    ],
    whyImportant:
      'Vanilla DETR starts with random learned queries that converge slowly. Standard confidence-only query selection often picks tokens with high class scores but poor bounding boxes. Uncertainty-minimal selection gives the decoder clean starting boxes.',
    simpleExample:
      'Out of `8,400` background and tissue locations, picks queries anchored directly on the Grasper jaws, Hook tip, and Scissors blades—ignoring ambiguous tissue reflections.',
    inputOutput: {
      input: 'Encoder Memory [8,400 × 256]',
      output: 'Top-K=300 Initial Object Queries + Reference Boxes',
    },
    technicalInsight: {
      equation: 'U(X̂) = || P(X̂) − C(X̂) ||,   Loss = L_box(b̂, b) + L_cls(U, ĉ, c)',
      details:
        'By explicitly penalizing inconsistency between localization (`P`) and classification (`C`) during training, selected encoder features act as high-precision spatial anchors for the decoder.',
      versionDiff:
        'Unique to RT-DETR! YOLO has no object queries—it outputs predictions at all `8,400` static spatial grid cells.',
    },
  },

  rtdetr_decoder: {
    id: 'rtdetr_decoder',
    stageIndex: '6 / 7',
    group: 'DECODER',
    versionTag: 'RT-DETR · 6-Layer Decoder',
    componentName: 'Iterative Transformer Decoder (Self + Deformable Cross-Attention)',
    mainPurpose:
      'Refines the `300` object queries over `6` sequential decoder layers, deduplicating overlapping queries and tightening bounding boxes.',
    howItWorks: [
      'Query self-attention lets all 300 queries exchange context across the sequence.',
      'Multi-scale deformable cross-attention samples points around each query reference box across F3\', F4\', and F5\'.',
      'Each decoder layer predicts offset refinements (Δcx, Δcy, Δw, Δh) and updated class probabilities.',
    ],
    whyImportant:
      'Combined with one-to-one Hungarian bipartite matching during training, iterative decoder layers refine a fixed set of predictions so inference stays end-to-end and NMS-free.',
    simpleExample:
      'Moving the Decoder Layer slider from Layer 1 to Layer 6 shows synthetic boxes tightening around the surgical tools as confidence stabilizes.',
    inputOutput: {
      input: '300 Object Queries + Multi-Scale Encoder Memory',
      output: '300 Refined Box & Class Predictions (L1 → L6)',
    },
    technicalInsight: {
      equation: 'Query_{l} = FFN(DeformCrossAttn(SelfAttn(Query_{l-1}), Memory))',
      details:
        'Because RT-DETR is trained with 1-to-1 Hungarian matching for set prediction, its decoder outputs direct object predictions at inference without needing external Greedy NMS. Inference speed can also be tuned by evaluating earlier decoder layers.',
      versionDiff:
        'RT-DETR uses iterative attention refinement over a fixed set of `300` queries; YOLO executes a single-pass convolutional head over `8,400` spatial cells.',
    },
  },

  rtdetr_final: {
    id: 'rtdetr_final',
    stageIndex: '7 / 7',
    group: 'FINAL',
    versionTag: 'RT-DETR · NMS-Free',
    componentName: 'End-to-End NMS-Free Set Predictions',
    mainPurpose:
      'Directly outputs final surgical instrument bounding boxes and class scores by thresholding the `300` decoder queries—no NMS required.',
    howItWorks: [
      'Takes the final decoder layer’s `300` predictions `(box_i, class_logits_i)`.',
      'Applies a simple confidence score filter (e.g., `score ≥ 0.45`)—**no IoU comparison or Greedy NMS loop**.',
      'Maps normalized `(cx, cy, w, h)` boxes back to original surgical monitor pixel coordinates.',
    ],
    whyImportant:
      'Eliminating NMS avoids latency spikes in crowded scenes and prevents NMS from accidentally deleting closely overlapping instruments (such as two graspers crossing each other in laparoscopy).',
    simpleExample:
      'When a Grasper and Scissors cross closely on screen, RT-DETR outputs two clean 1-to-1 detections without risking IoU suppression.',
    inputOutput: {
      input: '300 Refined Decoder Predictions',
      output: 'Final Set of Instrument Boxes (NMS-Free)',
    },
    technicalInsight: {
      equation: 'Training: Hungarian Bipartite Matching σ* = argmin Σ L_match(y_i, ŷ_{σ(i)})',
      details:
        'Because Hungarian matching assigns **exactly one** ground-truth tool to **exactly one** query during training, the network learns end-to-end deduplication.',
      versionDiff:
        'Core contrast: YOLOv8 & YOLO11 require post-processing `NMS(τ_iou)`; RT-DETR is natively end-to-end and NMS-free.',
    },
  },
};
