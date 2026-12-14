export const YOLO_STAGES_ORDER = [
  'input_preprocess',
  'backbone_stem',
  'backbone_p3',
  'backbone_p4',
  'backbone_p5_sppf',
  'neck_fpn_topdown',
  'neck_pan_bottomup',
  'head_decoupled',
  'nms_postprocess',
  'final_output',
];

export const YOLO_STAGE_LABELS = {
  input_preprocess: '1. Input Image',
  backbone_stem: '2. Stem Conv',
  backbone_p3: '3. Backbone P3',
  backbone_p4: '4. Backbone P4',
  backbone_p5_sppf: '5. Backbone P5 + SPPF',
  neck_fpn_topdown: '6. Neck Top-Down FPN',
  neck_pan_bottomup: '7. Neck Bottom-Up PAN',
  head_decoupled: '8. Decoupled Head',
  nms_postprocess: '9. NMS Filtering',
  final_output: '10. Final Detection',
};

export function getYoloComponentData(version = 'yolov8') {
  const isV11 = version === 'yolo11';

  return {
    input_preprocess: {
      id: 'input_preprocess',
      stageIndex: '1 / 10',
      group: 'INPUT',
      versionTag: isV11 ? 'YOLO11 · Input' : 'YOLOv8 · Input',
      componentName: 'Input Image & Letterbox Preprocessing',
      mainPurpose:
        'Resizes and normalizes raw laparoscopic video frames into a uniform fixed-size RGB tensor without distorting surgical tool proportions.',
      howItWorks: [
        'Takes the raw endoscopic frame (e.g. `1920×1080` or `720×576`) and scales the longest side to `640` pixels.',
        'Applies **letterbox padding** (neutral gray `114` pixels) on shorter borders so aspect ratios of thin instruments stay intact.',
        'Converts BGR/uint8 pixels `[0, 255]` to float32 RGB normalized to `[0.0, 1.0]` in `BCHW` memory layout.',
      ],
      whyImportant:
        'Convolutional batches require identical tensor shapes. Without aspect-preserving letterboxing, elongated tools like laparoscopic graspers would appear squashed, hurting geometric localization.',
      simpleExample:
        'A `1280×720` cholecystectomy frame is scaled to `640×360` and padded top/bottom by `140` pixels each to form a clean `640×640×3` input tensor.',
      inputOutput: {
        input: 'Raw RGB Frame (H×W×3, uint8)',
        output: 'Tensor [1, 3, 640, 640] (float32)',
      },
      technicalInsight: {
        equation: 'I_norm = (Letterbox(I_raw, 640×640)) / 255.0',
        details:
          'Channel order is `RGB` with `float32` (or `float16` during TensorRT/GPU FP16 inference). Stride compatibility requires input dimensions to be multiples of the maximum network stride (`32`).',
        versionDiff:
          'Conceptual preprocessing is shared across YOLOv8 and YOLO11 (`640×640` standard resolution, configurable at inference).',
      },
    },

    backbone_stem: {
      id: 'backbone_stem',
      stageIndex: '2 / 10',
      group: 'BACKBONE',
      versionTag: isV11 ? 'YOLO11 · Stem' : 'YOLOv8 · Stem',
      componentName: 'Backbone Stem & Early Downsampling (P1 → P2)',
      mainPurpose:
        'Extracts basic low-level visual edges, metallic reflections, and tissue color gradients while rapidly reducing spatial resolution.',
      howItWorks: [
        'First `Conv 3×3` layer with `stride=2` halves image dimensions from `640×640` to `320×320` (`P1`).',
        'Applies **Batch Normalization** and **SiLU** (`x · σ(x)`) activation to stabilize gradient flow.',
        'Second `Conv 3×3` (`stride=2`) shrinks maps to `160×160` (`P2`) followed by a `' +
          (isV11 ? 'C3k2' : 'C2f') +
          '` feature extraction block.',
      ],
      whyImportant:
        'Processing full `640×640` tensors with deep layers would be far too slow for real-time surgery. Early stride-2 convolutions compress pixels into dense local edge descriptors.',
      simpleExample:
        'Highlights sharp metallic outlines of a surgical hook and separates shiny steel jaws from reddish liver tissue background.',
      inputOutput: {
        input: '[1, 3, 640, 640]',
        output: 'P2 Features [1, 128, 160, 160] (s-scale ref)',
      },
      technicalInsight: {
        equation: 'y = SiLU(BN(Conv_{3×3, s=2}(x))),  SiLU(z) = z / (1 + e^{-z})',
        details:
          'Note: Channel widths shown (`64 → 128`) represent the `s`-scale architectural profile; `n/m/l/x` variants scale channel depth and block repeats.',
        versionDiff: isV11
          ? 'YOLO11 uses `C3k2` blocks starting right after P2 downsampling, replacing YOLOv8’s `C2f` with smaller `3×3` kernel bottlenecks (`c3k=False` in shallow stages) for faster throughput.'
          : 'YOLOv8 replaces YOLOv5’s `6×6` stem with a cleaner `3×3` stride-2 convolution and uses `C2f` blocks to enrich gradient flow via split bottleneck branches.',
      },
    },

    backbone_p3: {
      id: 'backbone_p3',
      stageIndex: '3 / 10',
      group: 'BACKBONE',
      versionTag: isV11 ? 'YOLO11 · C3k2 (P3)' : 'YOLOv8 · C2f (P3)',
      componentName: isV11
        ? 'Backbone Stage P3 — C3k2 High-Resolution Extractor'
        : 'Backbone Stage P3 — C2f High-Resolution Extractor',
      mainPurpose:
        'Produces high-resolution `80×80` feature maps that preserve tiny surgical instrument tips, clips, and fine scissor blades.',
      howItWorks: [
        'Downsamples `P2 (160×160)` via `Conv 3×3 (stride=2)` to `80×80` (total stride `/8`).',
        isV11
          ? 'Passes features through a **`C3k2` block**, splitting channels and processing one branch through lightweight bottleneck sub-blocks.'
          : 'Passes features through a **`C2f` (CSP Bottleneck with 2 convolutions)** block that splits channels and concatenates all intermediate bottleneck outputs.',
        'Exports a skip-connection tap (`P3`) directly toward the Neck for multi-scale fusion.',
      ],
      whyImportant:
        'Each cell in an `80×80` grid covers just `8×8` input pixels. This fine spatial resolution is critical for detecting small distal tool tips and titanium clips.',
      simpleExample:
        'Preserves the two tiny separated tips of open laparoscopic scissors (`~18×18` pixels) before deeper layers blur them together.',
      inputOutput: {
        input: 'P2 [1, 128, 160, 160]',
        output: 'P3 Tap [1, 256, 80, 80] (stride 8)',
      },
      technicalInsight: {
        equation: isV11
          ? 'C3k2(X): Split -> [X_0, Bottleneck_1(X_1), ..., Bottleneck_n] -> Concat -> Conv_{1×1}'
          : 'C2f(X): Conv_{1×1} -> Split(X_0, X_1) -> Concat[X_0, B_1(X_1), ..., B_n] -> Conv_{1×1}',
        details:
          'Notice that `P3` retains strong **spatial precision** ("where is the tip?") while still having limited receptive field ("what full tool is this?").',
        versionDiff: isV11
          ? 'YOLO11 `C3k2` improves parameter efficiency over YOLOv8 `C2f` by using two smaller `3×3` conv sequences when `c3k=True` in deeper layers or streamlined bottlenecks at P3.'
          : 'YOLOv8 `C2f` concatenates every intermediate bottleneck output (unlike `C3`), giving richer gradient paths for small objects.',
      },
    },

    backbone_p4: {
      id: 'backbone_p4',
      stageIndex: '4 / 10',
      group: 'BACKBONE',
      versionTag: isV11 ? 'YOLO11 · C3k2 (P4)' : 'YOLOv8 · C2f (P4)',
      componentName: isV11
        ? 'Backbone Stage P4 — Mid-Scale C3k2 Extractor'
        : 'Backbone Stage P4 — Mid-Scale C2f Extractor',
      mainPurpose:
        'Captures medium-scale structural patterns such as tool joints, insulated collars, and jaw hinges at `40×40` resolution.',
      howItWorks: [
        'Applies `Conv 3×3 (stride=2)` to halve `80×80` maps into `40×40` (total stride `/16`).',
        'Stacks deeper `' +
          (isV11 ? 'C3k2` blocks (with optional `C3k` nested kernels)' : 'C2f` residual bottleneck layers') +
          ' to widen the effective receptive field.',
        'Balances spatial location accuracy with mid-level object part recognition.',
        'Sends the `P4` feature map sideways to the Neck’s lateral fusion node.',
      ],
      whyImportant:
        'Most laparoscopic instruments span `40–180` pixels across their working end. `P4` sits at the sweet spot where the network sees both the jaws and the connecting collar.',
      simpleExample:
        'Links the white ceramic insulator and curved metallic L-hook together into one coherent cautery instrument representation.',
      inputOutput: {
        input: 'P3 [1, 256, 80, 80]',
        output: 'P4 Tap [1, 512, 40, 40] (stride 16)',
      },
      technicalInsight: {
        equation: 'Stride = 16  =>  1 feature cell covers 16×16 input pixels',
        details:
          'As spatial height and width halve (`80 → 40`), channel capacity doubles (`256 → 512` at s-scale) so richer part semantics can be encoded without information collapse.',
        versionDiff: isV11
          ? 'YOLO11 enables nested `C3k` kernels inside `C3k2` at deeper stages (`P4/P5`), expanding feature representation with fewer FLOPs than YOLOv8.'
          : 'YOLOv8 repeats `C2f` blocks (`n=6` scaled by depth multiplier) to build mid-scale feature hierarchies.',
      },
    },

    backbone_p5_sppf: {
      id: 'backbone_p5_sppf',
      stageIndex: '5 / 10',
      group: 'BACKBONE',
      versionTag: isV11 ? 'YOLO11 · C3k2 + SPPF + C2PSA' : 'YOLOv8 · C2f + SPPF',
      componentName: isV11
        ? 'Deep Backbone P5 + SPPF + C2PSA Spatial Attention'
        : 'Deep Backbone P5 + SPPF (Spatial Pyramid Pooling Fast)',
      mainPurpose: isV11
        ? 'Encodes global semantic context via `SPPF` and focuses attention onto instrument regions using YOLO11’s `C2PSA` block.'
        : 'Encodes high-level semantic context across multiple receptive-field sizes using `SPPF` at `20×20` resolution.',
      howItWorks: [
        'Downsamples `P4` to `20×20` (stride `/32`) to capture whole-instrument and full-scene context.',
        '**SPPF** runs three sequential `5×5` MaxPool operations (`5×5`, effective `9×9`, effective `13×13`) and concatenates them.',
        isV11
          ? '**C2PSA** (Cross-Stage Partial with Spatial Attention) applies multi-head self-attention at `20×20` to weight salient tool regions over cluttered tissue.'
          : 'Outputs `P5` carrying strong **semantic meaning** ("this is a monopolar hook") ready for top-down fusion.',
      ],
      whyImportant:
        'Individual pixels on a shiny metal shaft look identical across tools. Deep `P5` features aggregate context over the entire shaft and tip so the model distinguishes a Grasper from Scissors.',
      simpleExample:
        'Recognizes an entire diagonal instrument shaft spanning half the screen, even when partially obscured by surgical smoke.',
      inputOutput: {
        input: 'P4 [1, 512, 40, 40]',
        output: 'P5 [1, 512/1024, 20, 20] (stride 32)',
      },
      technicalInsight: {
        equation: isV11
          ? 'SPPF(X) = Conv_{1×1}(Concat[X, Pool_1(X), Pool_2(X), Pool_3(X)])  ->  C2PSA(SPPF(X))'
          : 'SPPF(X) = Conv_{1×1}(Concat[X, MaxPool_{5×5}(X), MaxPool^2(X), MaxPool^3(X)])',
        details:
          'Running three `5×5` pools sequentially is mathematically equivalent to parallel `5×5`, `9×9`, and `13×13` pooling, while executing roughly 2–3× faster.',
        versionDiff: isV11
          ? 'KEY DIFFERENCE: YOLO11 introduces `C2PSA` right after `SPPF`! Placing attention only on `20×20` (`400` tokens) adds spatial focus for occluded tools with minimal latency overhead. YOLOv8 has NO attention block in its backbone.'
          : 'YOLOv8 ends the backbone directly after `SPPF` without a spatial attention module.',
      },
    },

    neck_fpn_topdown: {
      id: 'neck_fpn_topdown',
      stageIndex: '6 / 10',
      group: 'NECK',
      versionTag: isV11 ? 'YOLO11 · FPN Top-Down' : 'YOLOv8 · FPN Top-Down',
      componentName: 'Neck Top-Down FPN Pathway (Semantic Propagation)',
      mainPurpose:
        'Transfers high-level class semantics from deep coarse maps (`P5`) down into high-resolution spatial maps (`P4` and `P3`).',
      howItWorks: [
        'Upsamples `P5 (20×20)` by `2×` (nearest-neighbor interpolation) to `40×40`.',
        '**Concatenates** (`⊕`) upsampled `P5` with backbone `P4`, then refines via `' +
          (isV11 ? 'C3k2' : 'C2f') +
          '` to form `N4_td`.',
        'Upsamples `N4_td` by `2×` to `80×80` and concatenates with backbone `P3` to produce semantically enriched `N3 (80×80)`.',
      ],
      whyImportant:
        'Backbone `P3` knows *where* tiny tool tips are, but lacks deep context to know *which* tool class they belong to. Top-down FPN injects "what" knowledge into fine pixels.',
      simpleExample:
        'Combines `P5`’s semantic knowledge ("cautery tool") with `P3`’s sharp `80×80` edge map so the tiny curved L-hook tip is classified accurately.',
      inputOutput: {
        input: 'P5 (20×20) + P4 (40×40) + P3 (80×80)',
        output: 'Fused N3 [1, 256, 80, 80] + N4_td [1, 512, 40, 40]',
      },
      technicalInsight: {
        equation: 'N_i^{td} = Block(Concat[Upsample_{2×}(N_{i+1}^{td}), P_i])',
        details:
          'Unlike classic FPN (which uses element-wise addition), YOLO’s PAN-FPN uses **channel concatenation** (`Concat`) followed by a CSP block, allowing learned cross-scale feature selection.',
        versionDiff: isV11
          ? 'YOLO11 replaces `C2f` inside the FPN top-down fusion nodes with `C3k2` blocks.'
          : 'YOLOv8 uses `C2f` blocks after every top-down `Concat` operation.',
      },
    },

    neck_pan_bottomup: {
      id: 'neck_pan_bottomup',
      stageIndex: '7 / 10',
      group: 'NECK',
      versionTag: isV11 ? 'YOLO11 · PAN Bottom-Up' : 'YOLOv8 · PAN Bottom-Up',
      componentName: 'Neck Bottom-Up PAN Pathway (Localization Boost)',
      mainPurpose:
        'Sends crisp spatial edge details from `N3 (80×80)` back up to `N4 (40×40)` and `N5 (20×20)` for tight bounding boxes on larger tools.',
      howItWorks: [
        'Takes `N3 (80×80)` and downsamples via `Conv 3×3 (stride=2)` to `40×40`.',
        'Concatenates with the top-down `N4_td` map and refines with `' + (isV11 ? 'C3k2' : 'C2f') + '` → outputs `N4`.',
        'Downsamples `N4 (40×40)` again (`stride=2`), concatenates with `P5`, and refines → outputs `N5 (20×20)`.',
        'Now all three pyramid outputs (`N3, N4, N5`) hold BOTH strong semantics AND sharp spatial boundaries.',
      ],
      whyImportant:
        'Deep `20×20` maps lose fine edge boundaries after 5 downsampling steps. The bottom-up PAN shortcut gives large-object heads crisp edge cues for tight boxes.',
      simpleExample:
        'Ensures a large grasper occupying 40% of the frame gets a tight bounding box hugging its exact jaws rather than a loose, shifted box.',
      inputOutput: {
        input: 'N3 (80×80), N4_td (40×40), P5 (20×20)',
        output: '3 Pyramid Outputs: N3 (80×80), N4 (40×40), N5 (20×20)',
      },
      technicalInsight: {
        equation: 'N_i^{out} = Block(Concat[Conv_{3×3, s=2}(N_{i-1}^{out}), N_i^{td}])',
        details:
          'Conceptual FPN vs PAN-FPN: Classic FPN is unidirectional (top-down only). Path Aggregation Network (PAN) adds the bidirectional bottom-up shortcut so localization signals reach `N5` in far fewer hops.',
        versionDiff: isV11
          ? 'YOLO11 uses `C3k2` across all PAN bottom-up fusion stages, keeping parameters lower than YOLOv8.'
          : 'YOLOv8 uses `C2f` across all PAN bottom-up stages (note: no `1×1` bottleneck reduction before concat compared to YOLOv5).',
      },
    },

    head_decoupled: {
      id: 'head_decoupled',
      stageIndex: '8 / 10',
      group: 'HEAD',
      versionTag: isV11 ? 'YOLO11 · Decoupled + DWConv' : 'YOLOv8 · Decoupled Anchor-Free',
      componentName: isV11
        ? 'Multi-Scale Decoupled Head (with DWConv Cls Branch)'
        : 'Multi-Scale Decoupled Anchor-Free Head + DFL',
      mainPurpose:
        'Predicts candidate bounding-box coordinates and surgical instrument class probabilities at every grid cell across `P3`, `P4`, and `P5`.',
      howItWorks: [
        'Operates independently across `80×80` (small), `40×40` (medium), and `20×20` (large) grids = **8,400 total grid locations**.',
        '**Anchor-Free**: Each grid cell directly predicts 4 distances `(left, top, right, bottom)` from the cell center using **Distribution Focal Loss (DFL)**.',
        '**Decoupled Branches**: Splits into two separate conv towers — one dedicated to **Box Regression**, the other to **Classification** (`nc` surgical classes).',
        isV11
          ? 'In YOLO11, the classification branch uses **Depthwise Separable Convolutions (`DWConv`)**, cutting compute significantly.'
          : 'Outputs `8,400` raw candidate boxes, each with `(x, y, w, h)` and per-class confidence scores.',
      ],
      whyImportant:
        'Classification ("is it a Hook?") needs translation invariance, whereas localization ("exact pixel edge") needs translation sensitivity. Decoupling stops these two tasks from fighting over the same weights.',
      simpleExample:
        'Multiple adjacent `80×80` and `40×40` grid cells near the Grasper jaws simultaneously fire candidate boxes with confidence `0.94`, `0.87`, `0.79`.',
      inputOutput: {
        input: 'N3 (80×80), N4 (40×40), N5 (20×20)',
        output: '8,400 Candidate Boxes × (4 DFL coords + nc class scores)',
      },
      technicalInsight: {
        equation: '80² + 40² + 20² = 6400 + 1600 + 400 = 8,400 grid predictions',
        details:
          'DFL models each box edge `(l, t, r, b)` as a discrete probability distribution over `reg_max=16` bins rather than a single deterministic number, handling blurry surgical tool boundaries gracefully.',
        versionDiff: isV11
          ? 'KEY DIFFERENCE: YOLO11 replaces the two standard `3×3` convs in the **classification branch** with `DWConv 3×3 + PWConv 1×1`, reducing FLOPs in the head while keeping standard `3×3` convs in the box regression branch.'
          : 'YOLOv8 uses two standard `3×3` convolutions in BOTH the box regression branch and the classification branch.',
      },
    },

    nms_postprocess: {
      id: 'nms_postprocess',
      stageIndex: '9 / 10',
      group: 'NMS',
      versionTag: 'Inference Post-Processing',
      componentName: 'Confidence Filtering & Non-Maximum Suppression (NMS)',
      mainPurpose:
        'Eliminates duplicate overlapping candidate boxes around the same surgical instrument so each tool is reported once.',
      howItWorks: [
        'First discards low-confidence predictions below the confidence threshold (e.g. `conf < 0.25`).',
        'Sorts remaining boxes per class from highest confidence to lowest.',
        'Selects the top-scoring box, computes **IoU** against all other boxes of the same class, and **suppresses** any box with `IoU > threshold` (e.g. `0.45–0.70`).',
        'Repeats until no redundant candidates remain.',
      ],
      whyImportant:
        'Because YOLO predicts densely across `8,400` grid cells without 1-to-1 matching constraints, one physical grasper always triggers dozens of overlapping boxes.',
      simpleExample:
        'Among 6 overlapping boxes around the L-Hook (`0.92`, `0.86`, `0.81`, ...), NMS keeps `0.92` and deletes the 5 duplicates whose `IoU > 0.45`.',
      inputOutput: {
        input: 'Up to 8,400 Dense Candidate Predictions',
        output: 'Filtered Non-Overlapping Detections (K boxes)',
      },
      technicalInsight: {
        equation: 'IoU(A, B) = Area(A ∩ B) / Area(A ∪ B);   Suppress B if IoU(A, B) > τ_nms',
        details:
          'Interactive NMS test: Use the **IoU Threshold slider** in the NMS panel below! Setting `τ_nms` too low (`0.20`) can falsely suppress two nearby instruments; setting it too high (`0.85`) leaves duplicate boxes.',
        versionDiff:
          'CRITICAL PARADIGM COMPARISON: Standard YOLOv8 and YOLO11 inference pipelines rely on **NMS post-processing** (which is non-differentiable and sensitive to `τ_nms`), whereas **RT-DETR is end-to-end and NMS-free**.',
      },
    },

    final_output: {
      id: 'final_output',
      stageIndex: '10 / 10',
      group: 'FINAL',
      versionTag: isV11 ? 'YOLO11 · Output' : 'YOLOv8 · Output',
      componentName: 'Final Surgical Instrument Detections',
      mainPurpose:
        'Maps surviving bounding-box coordinates back from `640×640` letterbox space to original surgical frame coordinates with class labels.',
      howItWorks: [
        'Removes letterbox padding offsets and rescales `(x1, y1, x2, y2)` back to the original camera frame resolution.',
        'Outputs final instrument class names (`Grasper`, `Hook`, `Scissors`, etc.), calibrated confidence scores, and detection count.',
        'Overlays clean bounding boxes onto the live laparoscopic monitor or exports structured JSON/CSV predictions.',
      ],
      whyImportant:
        'Downstream clinical modules (tool tracking, surgical phase recognition, skill assessment) require clean, exact pixel coordinates in the native endoscopic video stream.',
      simpleExample:
        'Reports 3 distinct instruments in the cholecystectomy view: `Grasper (94.2%)`, `Hook (91.8%)`, and `Scissors (88.6%)`.',
      inputOutput: {
        input: 'K Retained Boxes (640×640 space)',
        output: 'Original-Scale Boxes + Labels + Confidence Scores',
      },
      technicalInsight: {
        equation: 'x_orig = (x_640 - pad_x) / gain,   y_orig = (y_640 - pad_y) / gain',
        details:
          'Note: The boxes shown in this interactive explorer are illustrative sample demonstrations. Genuine trained model predictions from Kaggle can be loaded in the Experiment Results & Gallery page.',
        versionDiff: isV11
          ? 'YOLO11 typically achieves comparable or higher mAP with ~22% fewer parameters than YOLOv8 at matching size tiers (per Ultralytics benchmarks on COCO; surgical benchmarks must be measured on your Kaggle dataset).'
          : 'YOLOv8 serves as the widely adopted anchor-free CNN baseline for surgical tool localization studies.',
      },
    },
  };
}
