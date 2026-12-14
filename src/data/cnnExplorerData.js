// Pure mathematical utilities and educational content for the Interactive CNN Explorer.
// All convolution, ReLU, and pooling outputs are computed directly from the pixel grid.

export const SAMPLE_PATCH_6X6 = [
  [38, 42, 45, 190, 210, 195],
  [40, 44, 48, 205, 225, 200],
  [42, 46, 175, 220, 215, 90],
  [45, 150, 210, 218, 110, 48],
  [135, 205, 220, 120, 52, 44],
  [195, 215, 130, 55, 46, 42],
];

// Matching illustrative R, G, B channel values (pink/red tissue vs metallic surgical shaft)
export const SAMPLE_RGB_6X6 = {
  R: [
    [138, 144, 148, 196, 214, 198],
    [142, 146, 150, 210, 228, 204],
    [144, 148, 182, 222, 218, 160],
    [146, 166, 214, 220, 168, 142],
    [164, 210, 224, 174, 146, 140],
    [202, 218, 178, 148, 142, 136],
  ],
  G: [
    [52, 56, 60, 190, 210, 195],
    [54, 58, 62, 205, 225, 200],
    [56, 60, 176, 220, 215, 98],
    [58, 152, 210, 218, 118, 62],
    [140, 206, 220, 128, 66, 56],
    [196, 215, 136, 68, 58, 54],
  ],
  B: [
    [58, 62, 66, 194, 214, 198],
    [60, 64, 68, 208, 229, 204],
    [62, 66, 180, 224, 218, 102],
    [64, 156, 214, 222, 120, 66],
    [144, 209, 224, 132, 70, 60],
    [198, 219, 140, 72, 62, 58],
  ],
};

export const CNN_KERNELS = {
  vertical: {
    id: 'vertical',
    label: 'Vertical Edge Filter',
    shortDesc: 'Highlights left-to-right intensity transitions (e.g., vertical shaft borders).',
    educationalNote:
      'Fixed Sobel-like vertical edge kernel for illustration. Real trained CNNs learn task-specific filter weights via backpropagation.',
    weights: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1],
    ],
  },
  horizontal: {
    id: 'horizontal',
    label: 'Horizontal Edge Filter',
    shortDesc: 'Highlights top-to-bottom intensity transitions (e.g., transverse jaw edges).',
    educationalNote:
      'Fixed Sobel-like horizontal edge kernel for illustration. Learned CNN kernels are discovered automatically from training data.',
    weights: [
      [-1, -2, -1],
      [0, 0, 0],
      [1, 2, 1],
    ],
  },
  diagonal: {
    id: 'diagonal',
    label: 'Diagonal Edge (45°) Filter',
    shortDesc: 'Responds strongly to angled instrument shafts crossing the laparoscopic frame.',
    educationalNote:
      'Fixed oriented gradient kernel for illustration. Modern backbones learn hundreds of distinct oriented and textural filters per layer.',
    weights: [
      [0, 1, 2],
      [-1, 0, 1],
      [-2, -1, 0],
    ],
  },
};

export function convolveValid(grid, kernel) {
  const outRows = grid.length - kernel.length + 1;
  const outCols = grid[0].length - kernel[0].length + 1;
  const output = [];
  const steps = [];

  for (let r = 0; r < outRows; r++) {
    const rowVals = [];
    for (let c = 0; c < outCols; c++) {
      let sum = 0;
      const products = [];
      for (let kr = 0; kr < kernel.length; kr++) {
        const prodRow = [];
        for (let kc = 0; kc < kernel[0].length; kc++) {
          const pixel = grid[r + kr][c + kc];
          const weight = kernel[kr][kc];
          const prod = pixel * weight;
          sum += prod;
          prodRow.push({ pixel, weight, prod });
        }
        products.push(prodRow);
      }
      rowVals.push(sum);
      steps.push({
        outRow: r,
        outCol: c,
        patchTop: r,
        patchLeft: c,
        products,
        sum,
      });
    }
    output.push(rowVals);
  }

  return { output, steps };
}

export function applyRelu(grid) {
  return grid.map((row) => row.map((v) => Math.max(0, v)));
}

export function maxPool2x2(grid) {
  const outRows = Math.floor(grid.length / 2);
  const outCols = Math.floor(grid[0].length / 2);
  const output = [];
  const steps = [];

  for (let r = 0; r < outRows; r++) {
    const rowVals = [];
    for (let c = 0; c < outCols; c++) {
      const top = r * 2;
      const left = c * 2;
      let maxVal = -Infinity;
      let maxPos = { r: top, c: left };
      const candidates = [];

      for (let dr = 0; dr < 2; dr++) {
        for (let dc = 0; dc < 2; dc++) {
          const rr = top + dr;
          const cc = left + dc;
          const val = grid[rr][cc];
          candidates.push({ r: rr, c: cc, val });
          if (val > maxVal) {
            maxVal = val;
            maxPos = { r: rr, c: cc };
          }
        }
      }

      rowVals.push(maxVal);
      steps.push({
        outRow: r,
        outCol: c,
        windowTop: top,
        windowLeft: left,
        candidates,
        maxVal,
        maxPos,
      });
    }
    output.push(rowVals);
  }

  return { output, steps };
}

export const CNN_STAGES = [
  {
    id: 'input',
    stepNumber: 1,
    title: 'Input Image & RGB Tensor',
    subtitle: 'Raw surgical frame as a 3-channel numerical grid',
    tensorSummary: '640 × 640 × 3 (Height × Width × RGB Channels)',
    shortExplanation:
      'A computer sees a laparoscopic image not as surgical tools, but as a 3D numerical tensor storing Red, Green, and Blue pixel intensities between 0 and 255.',
    detailedExplanation: {
      howItWorks: [
        'Each pixel holds three integer intensity values corresponding to Red (R), Green (G), and Blue (B) light channels.',
        'Vascular tissue typically carries higher Red values, whereas metallic surgical shafts exhibit balanced R, G, and B reflectance.',
        'Before entering a detector, the frame is resized and normalized (for example, scaled from 0–255 into 0.0–1.0) into a 640 × 640 × 3 tensor.',
      ],
      whyImportant:
        'Everything the CNN detects—specular glare, tissue contours, and instrument jaws—must be extracted directly from numerical differences across these RGB grids.',
      surgicalNote:
        'Here we sample a tiny 6 × 6 patch across the metallic instrument boundary so you can inspect the exact pixel math in the next stages.',
    },
  },
  {
    id: 'convolution',
    stepNumber: 2,
    title: 'Convolution Operation',
    subtitle: 'Sliding a 3 × 3 kernel to measure local patterns',
    tensorSummary: '6 × 6 Patch * 3 × 3 Kernel → 4 × 4 Feature Map (Valid Padding)',
    shortExplanation:
      'A small 3 × 3 filter (kernel) slides step-by-step across the pixel grid, multiplying overlapping numbers and summing them to highlight edges or orientations.',
    detailedExplanation: {
      howItWorks: [
        'At each spatial position, the 3 × 3 kernel overlays 9 input pixels.',
        'Each pixel value is multiplied by its matching kernel weight, and all 9 products are summed into a single output number.',
        'Large positive or negative sums indicate a strong match with the filter orientation; uniform tissue yields near-zero responses.',
      ],
      whyImportant:
        'Sliding the same weights across every location gives CNNs translation equivariance—an instrument edge produces a similar response wherever it appears in the surgical field.',
      surgicalNote:
        'Notice that Vertical, Horizontal, and Diagonal kernels shown here are classic hand-crafted educational filters; real CNN layers learn adaptive weights during training.',
    },
  },
  {
    id: 'relu',
    stepNumber: 3,
    title: 'Activation Function (ReLU)',
    subtitle: 'Introducing non-linearity by zeroing negative values',
    tensorSummary: 'ReLU(x) = max(0, x) · Shape Preserved (4 × 4 → 4 × 4)',
    shortExplanation:
      'ReLU (Rectified Linear Unit) keeps positive activations unchanged and sets every negative value to zero, allowing stacked layers to model complex non-linear boundaries.',
    detailedExplanation: {
      howItWorks: [
        'After convolution, feature maps contain both positive values (bright-to-dark or aligned transitions) and negative values (opposite polarity edges).',
        'ReLU applies f(x) = max(0, x) independently at every cell without altering spatial dimensions.',
        'Without a non-linear activation, stacking multiple linear convolutions would mathematically collapse into a single linear filter.',
      ],
      whyImportant:
        'ReLU suppresses opposing polarity clutter and enables deep networks to combine simple edges into articulated shapes like scissors blades and grasper jaws.',
      surgicalNote:
        'Modern YOLO architectures commonly use SiLU (Sigmoid Linear Unit), a smooth cousin of ReLU that allows small negative gradients to pass cleanly during training.',
    },
  },
  {
    id: 'pooling',
    stepNumber: 4,
    title: '2 × 2 Max Pooling',
    subtitle: 'Downsampling spatial resolution while retaining peak responses',
    tensorSummary: '4 × 4 Activation Map → 2 × 2 Pooled Map (Stride 2)',
    shortExplanation:
      '2 × 2 max pooling scans non-overlapping 2 × 2 windows and keeps only the strongest activation in each region, halving height and width.',
    detailedExplanation: {
      howItWorks: [
        'A 2 × 2 window moves with stride 2 across the rectified feature map, dividing a 4 × 4 map into four quadrants.',
        'Inside each window, only the maximum value is forwarded to the output cell; weaker neighboring responses are discarded.',
        'Spatial resolution drops by 2× per side (4× fewer elements), reducing computation and memory in deeper layers.',
      ],
      whyImportant:
        'Downsampling broadens the effective receptive field of later layers and provides mild invariance to tiny pixel shifts caused by camera breathing or hand tremor.',
      surgicalNote:
        'While classic CNNs relied heavily on MaxPool2d, modern detectors such as YOLOv8 and YOLO11 primarily downsample using strided 3 × 3 convolutions (stride 2) and retain pooling inside SPPF.',
    },
  },
  {
    id: 'hierarchy',
    stepNumber: 5,
    title: 'Deeper Layers & Hierarchical Features',
    subtitle: 'Composing edges into textures, parts, and instrument structures',
    tensorSummary: 'Progressive Abstraction: High-Res Edges → Low-Res Semantic Maps',
    shortExplanation:
      'As feature maps pass through deeper convolutional layers, simple edge responses combine into textures, localized tool parts, and coherent structural representations.',
    detailedExplanation: {
      howItWorks: [
        'Layer 1 detects local color contrasts, specular rims, and oriented edge segments.',
        'Layer 2 combines adjacent edges into repetitive shaft textures, serrations, and curved outlines.',
        'Layer 3 captures geometric parts such as open jaw prongs, cautery hook bends, or wrist articulations.',
        'Deeper layers encode multi-channel structural patterns spanning larger regions of the surgical scene.',
      ],
      whyImportant:
        'A single pixel cannot reveal whether a region is a Grasper or Bipolar forceps; hierarchical composition aggregates local cues into discriminative structure.',
      surgicalNote:
        'This conceptual progression illustrates CNN representation learning—not a claim that one neuron exclusively encodes one named organ or tool.',
    },
  },
  {
    id: 'outputs',
    stepNumber: 6,
    title: 'Final Feature Maps & Surgical Domain',
    subtitle: 'Multi-channel representations feeding downstream object detectors',
    tensorSummary: 'Multi-Channel Feature Tensor (C × H × W) → Detection Neck / Head',
    shortExplanation:
      'A trained CNN produces dozens or hundreds of complementary feature maps per layer. Together—not individually—they equip detectors to distinguish surgical tools.',
    detailedExplanation: {
      howItWorks: [
        'Instead of running 1 filter, each convolutional block applies N learned filters in parallel, producing N stacked feature maps (channels).',
        'Some channels react strongly to thin metallic highlights, others to tissue boundaries, specular reflections, or tip curvature.',
        'Downstream modules (PAN-FPN + decoupled head in YOLOv8/YOLO11, or Hybrid Encoder + Transformer Decoder in RT-DETR) read these combined channels to predict boxes and classes.',
      ],
      whyImportant:
        'No single isolated feature map identifies "Grasper" vs "Scissors" on its own; classification emerges from the distributed pattern across many channels and spatial scales.',
      surgicalNote:
        'Remember: this module teaches core CNN principles. Real YOLOv8 (C2f), YOLO11 (C3k2 + C2PSA + DWConv), and RT-DETR (AIFI + CCFM + Queries) build far richer multi-scale pipelines on top of these fundamentals.',
    },
  },
];

export const HIERARCHY_LEVELS = [
  {
    layer: 'Layer 1',
    stage: 'Edges & Lines',
    resolution: '320 × 320 · 64 ch',
    accent: 'cyan',
    description: 'Responds to sharp intensity boundaries along metallic shafts and tissue folds.',
    patternType: 'edges',
  },
  {
    layer: 'Layer 2',
    stage: 'Textures & Motifs',
    resolution: '160 × 160 · 128 ch',
    accent: 'blue',
    description: 'Combines edges into jaw serrations, specular highlights, and insulated sleeve contours.',
    patternType: 'textures',
  },
  {
    layer: 'Layer 3',
    stage: 'Shapes & Tool Parts',
    resolution: '80 × 80 · 256 ch',
    accent: 'violet',
    description: 'Aggregates contours into bifurcated prongs, J-hook bends, and wrist joints.',
    patternType: 'parts',
  },
  {
    layer: 'Layer 4+',
    stage: 'High-Level Representations',
    resolution: '40 × 40 · 512 ch',
    accent: 'orange',
    description: 'Encodes distributed spatial relationships across full instruments and surrounding anatomy.',
    patternType: 'semantic',
  },
];

export const SURGICAL_INSTRUMENTS = [
  {
    name: 'Grasper',
    color: 'cyan',
    cues: ['Serrated fenestrated jaw texture', 'Dual parallel prongs', 'Uniform insulated shaft'],
    explanation:
      'Edge and texture channels capture serrated gripping surfaces and dual-jaw geometry.',
  },
  {
    name: 'Hook',
    color: 'orange',
    cues: ['High-curvature L/J tip', 'Thin conductive distal wire', 'Sharp tip contrast'],
    explanation:
      'Curvature-sensitive deeper filters distinguish the compact angled hook tip from straight shafts.',
  },
  {
    name: 'Bipolar',
    color: 'blue',
    cues: ['Twin-tine forceps tips', 'Insulated collar boundary', 'Symmetric prong spacing'],
    explanation:
      'Multi-scale channels detect paired slim tips and transition rings between insulation and metal.',
  },
  {
    name: 'Scissors',
    color: 'violet',
    cues: ['Converging beveled blades', 'Sharp specular blade edge', 'Pivot hinge joint'],
    explanation:
      'Oriented edge and shape channels separate intersecting beveled blades from rounded grasper tips.',
  },
];

export const OUTPUT_FILTER_BANK = [
  {
    id: 'shaft_edges',
    title: 'Channel Group A · Edge Energy',
    focus: 'Strong gradient along instrument shaft borders & lumen contour',
    color: '#22D3EE',
    mode: 'edges',
  },
  {
    id: 'specular_rim',
    title: 'Channel Group B · Highlight Suppression',
    focus: 'Separates bright metallic glare from matte tissue background',
    color: '#60A5FA',
    mode: 'specular',
  },
  {
    id: 'tip_geometry',
    title: 'Channel Group C · Distal Tip Cues',
    focus: 'Concentrates activation around articulated distal tool regions',
    color: '#A78BFA',
    mode: 'tips',
  },
  {
    id: 'context_mask',
    title: 'Channel Group D · Regional Structure',
    focus: 'Coarse spatial extent supporting bounding-box localization',
    color: '#F97316',
    mode: 'coarse',
  },
];

export const ARCHITECTURE_DISTINCTIONS = [
  {
    name: 'Educational CNN (This Module)',
    tag: 'Conceptual Baseline',
    color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10',
    summary:
      'Single-branch demonstration using fixed 3 × 3 edge kernels, ReLU activation, and 2 × 2 max pooling on a 6 × 6 sample patch.',
  },
  {
    name: 'YOLOv8 Backbone & Neck',
    tag: 'CSPDarknet + C2f',
    color: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10',
    summary:
      'Replaces simple conv+pool stacks with strided convolutions, C2f gradient-flow blocks, SiLU activations, SPPF, and PAN-FPN multi-scale fusion.',
  },
  {
    name: 'YOLO11 Backbone & Neck',
    tag: 'C3k2 + C2PSA + DWConv',
    color: 'text-blue-300 border-blue-500/30 bg-blue-500/10',
    summary:
      'Not a plain CNN: integrates C3k2 flexible kernel blocks, C2PSA spatial attention at P5, and depthwise-separable convolutions in the classification head.',
  },
  {
    name: 'RT-DETR (CVPR 2024)',
    tag: 'CNN + Hybrid Transformer',
    color: 'text-violet-300 border-violet-500/30 bg-violet-500/10',
    summary:
      'Uses a multi-scale CNN backbone (S3–S5) followed by AIFI intra-scale attention, CCFM fusion, uncertainty-minimal queries, and an NMS-free Transformer decoder.',
  },
];
