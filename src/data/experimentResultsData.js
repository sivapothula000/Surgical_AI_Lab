// Centralized actual experimental evaluation results and future-work registry.
// Only genuine reported test-set figures are stored here. Future RT-DETR-L quantitative
// metrics can be appended directly to `MODEL_BENCHMARKS` without rebuilding components.

export const EXPERIMENT_DATASET_INFO = {
  name: 'Surgical Instrument Detection Dataset',
  evaluationType: 'Independent Test-Set Evaluation',
  classesCount: 7,
  classNames: ['Bag', 'Bipolar', 'Clipper', 'Grasper', 'Hook', 'Irrigator', 'Scissors'],
  splits: {
    trainImages: 9236,
    valImages: 2957,
    testImages: 2002,
    testObjectInstances: 2984,
  },
  imageSize: '640 × 640',
  hardware: 'NVIDIA Tesla T4 GPU',
  framework: 'Ultralytics 8.4.237',
};

export const MODEL_STATUSES = [
  {
    id: 'yolov8n',
    model: 'YOLOv8n',
    statusBadge: 'COMPLETED',
    tone: 'cyan',
    summary: 'Training completed; independent test evaluation completed.',
    evaluated: true,
  },
  {
    id: 'yolo11n',
    model: 'YOLO11n',
    statusBadge: 'COMPLETED',
    tone: 'blue',
    summary: 'Training completed; independent test evaluation completed.',
    evaluated: true,
  },
  {
    id: 'rtdetr-l',
    model: 'RT-DETR-L',
    statusBadge: 'FUTURE WORK',
    tone: 'amber',
    summary: 'Future Work; training and quantitative evaluation not completed.',
    evaluated: false,
  },
];

// Overall independent test-set metrics (percentages stored verbatim with reported precision)
export const ACTUAL_MODEL_RESULTS = [
  {
    id: 'yolov8n',
    model: 'YOLOv8n',
    precision: 54.94,
    recall: 48.87,
    map50: 45.44,
    map50_95: 28.05,
    inferenceMs: 2.5,
    parameters: 3134165,
    gflops: 8.6,
    timing: {
      preprocessingMs: 0.5,
      inferenceMs: 2.5,
      postprocessingMs: 0.6,
    },
  },
  {
    id: 'yolo11n',
    model: 'YOLO11n',
    precision: 48.54,
    recall: 49.21,
    map50: 42.25,
    map50_95: 27.15,
    inferenceMs: 2.5,
    parameters: 2598509,
    gflops: 6.4,
    timing: {
      preprocessingMs: 0.6,
      inferenceMs: 2.5,
      postprocessingMs: 0.6,
    },
  },
];

// Exact per-class independent test-set metrics preserving exact string display + numeric plot values
export const ACTUAL_CLASS_WISE_RESULTS = [
  {
    className: 'Bag',
    yolov8n: { precision: 51.9, precisionStr: '51.9%', recall: 20.2, recallStr: '20.2%', map50: 21.1, map50Str: '21.1%', map50_95: 9.65, map50_95Str: '9.65%' },
    yolo11n: { precision: 46.0, precisionStr: '46.0%', recall: 23.0, recallStr: '23.0%', map50: 18.2, map50Str: '18.2%', map50_95: 8.23, map50_95Str: '8.23%' },
  },
  {
    className: 'Bipolar',
    yolov8n: { precision: 86.6, precisionStr: '86.6%', recall: 41.8, recallStr: '41.8%', map50: 60.6, map50Str: '60.6%', map50_95: 30.2, map50_95Str: '30.2%' },
    yolo11n: { precision: 70.8, precisionStr: '70.8%', recall: 47.3, recallStr: '47.3%', map50: 54.6, map50Str: '54.6%', map50_95: 31.9, map50_95Str: '31.9%' },
  },
  {
    className: 'Clipper',
    yolov8n: { precision: 30.6, precisionStr: '30.6%', recall: 33.3, recallStr: '33.3%', map50: 27.4, map50Str: '27.4%', map50_95: 16.3, map50_95Str: '16.3%' },
    yolo11n: { precision: 35.8, precisionStr: '35.8%', recall: 28.6, recallStr: '28.6%', map50: 23.5, map50Str: '23.5%', map50_95: 15.8, map50_95Str: '15.8%' },
  },
  {
    className: 'Grasper',
    yolov8n: { precision: 63.3, precisionStr: '63.3%', recall: 74.6, recallStr: '74.6%', map50: 71.6, map50Str: '71.6%', map50_95: 50.4, map50_95Str: '50.4%' },
    yolo11n: { precision: 59.5, precisionStr: '59.5%', recall: 75.9, recallStr: '75.9%', map50: 70.2, map50Str: '70.2%', map50_95: 48.7, map50_95Str: '48.7%' },
  },
  {
    className: 'Hook',
    yolov8n: { precision: 90.7, precisionStr: '90.7%', recall: 96.3, recallStr: '96.3%', map50: 97.8, map50Str: '97.8%', map50_95: 69.6, map50_95Str: '69.6%' },
    yolo11n: { precision: 91.4, precisionStr: '91.4%', recall: 96.8, recallStr: '96.8%', map50: 97.3, map50Str: '97.3%', map50_95: 68.6, map50_95Str: '68.6%' },
  },
  {
    className: 'Irrigator',
    yolov8n: { precision: 34.8, precisionStr: '34.8%', recall: 64.5, recallStr: '64.5%', map50: 29.1, map50Str: '29.1%', map50_95: 13.7, map50_95Str: '13.7%' },
    yolo11n: { precision: 22.5, precisionStr: '22.5%', recall: 60.2, recallStr: '60.2%', map50: 24.8, map50Str: '24.8%', map50_95: 12.7, map50_95Str: '12.7%' },
  },
  {
    className: 'Scissors',
    yolov8n: { precision: 26.6, precisionStr: '26.6%', recall: 11.4, recallStr: '11.4%', map50: 10.4, map50Str: '10.4%', map50_95: 6.49, map50_95Str: '6.49%' },
    yolo11n: { precision: 13.9, precisionStr: '13.9%', recall: 12.7, recallStr: '12.7%', map50: 7.18, map50Str: '7.18%', map50_95: 4.10, map50_95Str: '4.10%' },
  },
];

export const PERFORMANCE_INTERPRETATION = [
  'YOLOv8n achieved higher overall mAP@50 (45.44% vs 42.25%) and mAP@50–95 (28.05% vs 27.15%) on this test set.',
  'YOLO11n achieved slightly higher overall recall (49.21% vs 48.87%).',
  'YOLO11n has fewer parameters (2,598,509 vs 3,134,165) and lower GFLOPs (6.4 vs 8.6).',
  'Both models performed strongly on Hook detection (97.8% and 97.3% mAP@50).',
  'Scissors, Bag, Clipper, and Irrigator remain challenging classes on this dataset.',
];

export const RTDETR_FUTURE_WORK = {
  title: 'RT-DETR-L — Future Work',
  description:
    'RT-DETR-L architecture exploration is available in the educational visualization module. Dataset-specific fine-tuning and independent test evaluation have not yet been completed because of computational resource limitations.',
  statuses: [
    { label: 'Architecture visualization', value: 'Available' },
    { label: 'Dataset training', value: 'Not completed' },
    { label: 'Test evaluation', value: 'Pending' },
    { label: 'Quantitative comparison', value: 'Future work' },
  ],
};
