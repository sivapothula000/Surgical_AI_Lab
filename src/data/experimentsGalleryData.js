// Centralized qualitative gallery cases for exported YOLOv8n & YOLO11n predictions
// and visual challenge conditions (kept separate from quantitative test-set benchmarks).

export const GALLERY_INTRO_SENTENCE =
  'Explore how the trained YOLO models respond to different visual challenges in laparoscopic images.';

export const GALLERY_QUALITATIVE_DISCLAIMER =
  'Qualitative visual demonstrations only — not a quantitative robustness benchmark.';

export const RTDETR_GALLERY_PENDING_MESSAGE =
  'RT-DETR-L dataset-specific training and prediction demonstration are pending.';

export const CONFUSION_MATRIX_COPY = {
  intro:
    "A confusion matrix shows how the detection model's predictions compare with the ground-truth instrument classes, including correct detections, misclassifications and background-related errors.",
  footerNote:
    'These matrices are generated from the independent test-set evaluations of YOLOv8n and YOLO11n.',
  modeNote:
    'Raw matrices display prediction counts per class pair, whereas normalized matrices display normalized proportions.',
};

export const CONFUSION_MATRICES_CONFIG = {
  yolov8n: {
    key: 'yolov8n',
    model: 'YOLOv8n',
    statusBadge: 'TEST EVALUATED',
    rawCandidates: [
      '/images/confusion-matrices/yolov8n-confusion_matrix.png',
      '/images/confusion-matrices/yolov8n-confusion-matrix.png',
    ],
    normalizedCandidates: [
      '/images/confusion-matrices/yolov8n-confusion_matrix_normalized.png',
      '/images/confusion-matrices/yolov8n-confusion-matrix-normalized.png',
    ],
  },
  yolo11n: {
    key: 'yolo11n',
    model: 'YOLO11n',
    statusBadge: 'TEST EVALUATED',
    rawCandidates: [
      '/images/confusion-matrices/yolo11n-confusion_matrix.png',
      '/images/confusion-matrices/yolo11n-confusion-matrix.png',
    ],
    normalizedCandidates: [
      '/images/confusion-matrices/yolo11n-confusion_matrix_normalized.png',
      '/images/confusion-matrices/yolo11n-confusion-matrix-normalized.png',
    ],
  },
};

export const GALLERY_CASES = [
  {
    id: 'external-sample',
    label: 'External Sample',
    badge: 'EXTERNAL DEMO FRAME',
    description:
      'Unseen laparoscopic input frame comparing actual exported YOLOv8n and YOLO11n checkpoint outputs.',
    isSynthetic: false,
    syntheticNotice: null,
    inputCandidates: [
      '/images/external-demo/frame-01/original.png',
      '/images/external-demo/frame-01/input.png',
    ],
    yolov8nCandidates: [
      '/images/external-demo/frame-01/yolov8n.png',
      '/images/external-demo/frame-01/yolov8n.jpg',
    ],
    yolo11nCandidates: [
      '/images/external-demo/frame-01/yolo11n.png',
      '/images/external-demo/frame-01/yolo11n.jpg',
    ],
  },
  {
    id: 'smoke',
    label: 'Smoke',
    badge: 'ROBUSTNESS · SMOKE',
    description: 'Reduced visibility caused by surgical smoke.',
    isSynthetic: true,
    syntheticNotice: 'Synthetic educational robustness example — not real surgical footage.',
    inputCandidates: [
      '/images/robustness/smoke/original.png',
      '/images/robustness/smoke/input.png',
    ],
    yolov8nCandidates: [
      '/images/robustness/smoke/yolov8n.png',
      '/images/robustness/smoke/yolov8n.jpg',
    ],
    yolo11nCandidates: [
      '/images/robustness/smoke/yolo11n.png',
      '/images/robustness/smoke/yolo11n.jpg',
    ],
  },
  {
    id: 'motion-blur',
    label: 'Motion Blur',
    badge: 'ROBUSTNESS · MOTION BLUR',
    description: 'Reduced sharpness caused by camera or instrument movement.',
    isSynthetic: true,
    syntheticNotice: 'Synthetic educational robustness example — not real surgical footage.',
    inputCandidates: [
      '/images/robustness/motion-blur/original.png',
      '/images/robustness/motion-blur/input.png',
    ],
    yolov8nCandidates: [
      '/images/robustness/motion-blur/yolov8n.png',
      '/images/robustness/motion-blur/yolov8n.jpg',
    ],
    yolo11nCandidates: [
      '/images/robustness/motion-blur/yolo11n.png',
      '/images/robustness/motion-blur/yolo11n.jpg',
    ],
  },
  {
    id: 'specular-reflection',
    label: 'Specular Reflection',
    badge: 'ROBUSTNESS · SPECULAR GLARE',
    description: 'Bright glare from moist tissue and metallic surfaces.',
    isSynthetic: true,
    syntheticNotice: 'Synthetic educational robustness example — not real surgical footage.',
    inputCandidates: [
      '/images/robustness/specular-reflection/original.png',
      '/images/robustness/specular-reflection/input.png',
    ],
    yolov8nCandidates: [
      '/images/robustness/specular-reflection/yolov8n.png',
      '/images/robustness/specular-reflection/yolov8n.jpg',
    ],
    yolo11nCandidates: [
      '/images/robustness/specular-reflection/yolo11n.png',
      '/images/robustness/specular-reflection/yolo11n.jpg',
    ],
  },
  {
    id: 'occlusion',
    label: 'Occlusion',
    badge: 'ROBUSTNESS · OCCLUSION',
    description: 'Partial obstruction caused by overlapping instruments or tissue.',
    isSynthetic: true,
    syntheticNotice: 'Synthetic educational robustness example — not real surgical footage.',
    inputCandidates: [
      '/images/robustness/occlusion/original.png',
      '/images/robustness/occlusion/input.png',
    ],
    yolov8nCandidates: [
      '/images/robustness/occlusion/yolov8n.png',
      '/images/robustness/occlusion/yolov8n.jpg',
    ],
    yolo11nCandidates: [
      '/images/robustness/occlusion/yolo11n.png',
      '/images/robustness/occlusion/yolo11n.jpg',
    ],
  },
];
