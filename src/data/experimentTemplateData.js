export const KAGGLE_PLACEHOLDER_STATE = {
  isImported: false,
  datasetName: 'Pending Kaggle Surgical Instrument Dataset Export',
  models: [
    {
      model: 'YOLOv8',
      precision: null,
      recall: null,
      map50: null,
      map50_95: null,
      latencyMs: null,
      fps: null,
    },
    {
      model: 'YOLO11',
      precision: null,
      recall: null,
      map50: null,
      map50_95: null,
      latencyMs: null,
      fps: null,
    },
    {
      model: 'RT-DETR',
      precision: null,
      recall: null,
      map50: null,
      map50_95: null,
      latencyMs: null,
      fps: null,
    },
  ],
  perClassAP: [
    { className: 'Bag', yolov8: null, yolo11: null, rtdetr: null },
    { className: 'Bipolar', yolov8: null, yolo11: null, rtdetr: null },
    { className: 'Clipper', yolov8: null, yolo11: null, rtdetr: null },
    { className: 'Grasper', yolov8: null, yolo11: null, rtdetr: null },
    { className: 'Hook', yolov8: null, yolo11: null, rtdetr: null },
    { className: 'Irrigator', yolov8: null, yolo11: null, rtdetr: null },
    { className: 'Scissors', yolov8: null, yolo11: null, rtdetr: null },
  ],
  augmentations: [
    { condition: 'Original Dataset', yolov8: null, yolo11: null, rtdetr: null },
    { condition: 'Smoke Augmentation', yolov8: null, yolo11: null, rtdetr: null },
    { condition: 'Blur Augmentation', yolov8: null, yolo11: null, rtdetr: null },
    { condition: 'Specular Reflection', yolov8: null, yolo11: null, rtdetr: null },
    { condition: 'Occlusion Augmentation', yolov8: null, yolo11: null, rtdetr: null },
    { condition: 'Combined Augmentation', yolov8: null, yolo11: null, rtdetr: null },
  ],
  prCurves: [],
  confusionMatrices: {
    yolov8: null,
    yolo11: null,
    rtdetr: null,
  },
  galleryFrames: [
    {
      id: 'frame_01',
      title: 'Frame 01 · Laparoscopic Scene (Placeholder Slot)',
      sceneId: 'cholecystectomy_01',
      sourceType: 'PLACEHOLDER',
      images: {
        yolov8: null,
        yolo11: null,
        rtdetr: null,
      },
      detections: {
        yolov8: [],
        yolo11: [],
        rtdetr: [],
      },
    },
    {
      id: 'frame_02',
      title: 'Frame 02 · Dual Instrument View (Placeholder Slot)',
      sceneId: 'two_tools',
      sourceType: 'PLACEHOLDER',
      images: {
        yolov8: null,
        yolo11: null,
        rtdetr: null,
      },
      detections: {
        yolov8: [],
        yolo11: [],
        rtdetr: [],
      },
    },
  ],
};

export const KAGGLE_JSON_SCHEMA_TEMPLATE = {
  datasetName: 'Cholec80 / m2cai16-tool-locations (Kaggle Run)',
  models: [
    {
      model: 'YOLOv8',
      precision: 0.0,
      recall: 0.0,
      map50: 0.0,
      map50_95: 0.0,
      latencyMs: 0.0,
      fps: 0.0,
    },
    {
      model: 'YOLO11',
      precision: 0.0,
      recall: 0.0,
      map50: 0.0,
      map50_95: 0.0,
      latencyMs: 0.0,
      fps: 0.0,
    },
    {
      model: 'RT-DETR',
      precision: 0.0,
      recall: 0.0,
      map50: 0.0,
      map50_95: 0.0,
      latencyMs: 0.0,
      fps: 0.0,
    },
  ],
  perClassAP: [
    { className: 'Grasper', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
    { className: 'Hook', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
    { className: 'Scissors', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
  ],
  augmentations: [
    { condition: 'Original Dataset', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
    { condition: 'Smoke Augmentation', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
    { condition: 'Blur Augmentation', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
    { condition: 'Specular Reflection', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
    { condition: 'Occlusion Augmentation', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
    { condition: 'Combined Augmentation', yolov8: 0.0, yolo11: 0.0, rtdetr: 0.0 },
  ],
};

/**
 * Parses a simple Kaggle CSV metrics file with headers:
 * model,precision,recall,map50,map50_95,latencyMs,fps
 */
export function parseKaggleMetricsCSV(csvText) {
  const lines = csvText
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one model row.');
  }

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const rows = lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim());
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i];
    });
    return {
      model: obj.model || 'Unknown',
      precision: Number(obj.precision) || 0,
      recall: Number(obj.recall) || 0,
      map50: Number(obj.map50) || 0,
      map50_95: Number(obj.map50_95) || 0,
      latencyMs: Number(obj.latencyms || obj.latency_ms) || 0,
      fps: Number(obj.fps) || 0,
    };
  });

  return rows;
}
