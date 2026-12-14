import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import {
  Upload,
  Download,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileSpreadsheet,
  Database,
  Cpu,
  ArrowRight,
  AlertCircle,
  X,
} from 'lucide-react';
import GalleryImageSlot from '../components/GalleryImageSlot';
import ConfusionMatrixCard from '../components/ConfusionMatrixCard';
import {
  EXPERIMENT_DATASET_INFO,
  MODEL_STATUSES,
  ACTUAL_MODEL_RESULTS,
  ACTUAL_CLASS_WISE_RESULTS,
  PERFORMANCE_INTERPRETATION,
  RTDETR_FUTURE_WORK,
} from '../data/experimentResultsData';
import {
  GALLERY_INTRO_SENTENCE,
  GALLERY_QUALITATIVE_DISCLAIMER,
  RTDETR_GALLERY_PENDING_MESSAGE,
  GALLERY_CASES,
  CONFUSION_MATRIX_COPY,
  CONFUSION_MATRICES_CONFIG,
} from '../data/experimentsGalleryData';
import {
  KAGGLE_PLACEHOLDER_STATE,
  KAGGLE_JSON_SCHEMA_TEMPLATE,
  parseKaggleMetricsCSV,
} from '../data/experimentTemplateData';

const CLASS_CHART_METRICS = [
  { key: 'map50', label: 'mAP@50 (%)' },
  { key: 'map50_95', label: 'mAP@50–95 (%)' },
  { key: 'precision', label: 'Precision (%)' },
  { key: 'recall', label: 'Recall (%)' },
];

export default function ExperimentsPage() {
  // Optional Kaggle import overlay state for future exports, augmentation plots, gallery images & confusion PNGs
  const [importedOverlay, setImportedOverlay] = useState(null);
  const [importStatus, setImportStatus] = useState(null);
  const [classMetric, setClassMetric] = useState('map50');
  const [selectedCaseId, setSelectedCaseId] = useState(GALLERY_CASES[0].id);
  const [galleryZoom, setGalleryZoom] = useState(1);

  // Per-case manual upload overrides (preserves custom upload capability)
  const [uploadedGalleryImages, setUploadedGalleryImages] = useState({});
  const [confusionMatrices, setConfusionMatrices] = useState({
    yolov8n: null,
    yolo11n: null,
  });
  const [enlargedMatrix, setEnlargedMatrix] = useState(null);

  const selectedCase =
    GALLERY_CASES.find((c) => c.id === selectedCaseId) || GALLERY_CASES[0];
  const caseOverrides = uploadedGalleryImages[selectedCase.id] || {};

  const classChartData = useMemo(
    () =>
      ACTUAL_CLASS_WISE_RESULTS.map((row) => ({
        className: row.className,
        YOLOv8n: row.yolov8n[classMetric],
        YOLO11n: row.yolo11n[classMetric],
      })),
    [classMetric]
  );

  const handleJsonUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        setImportedOverlay(parsed);
        if (parsed.confusionMatrices) setConfusionMatrices(parsed.confusionMatrices);
        setImportStatus({
          type: 'success',
          msg: `Loaded JSON export: ${file.name}`,
        });
      } catch (err) {
        setImportStatus({
          type: 'error',
          msg: `Invalid JSON file: ${err.message}`,
        });
      }
    };
    reader.readAsText(file);
  };

  const handleCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const models = parseKaggleMetricsCSV(ev.target.result);
        setImportedOverlay({
          datasetName: `Imported CSV: ${file.name}`,
          models,
        });
        setImportStatus({
          type: 'success',
          msg: `Loaded CSV metrics (${models.length} models) from ${file.name}`,
        });
      } catch (err) {
        setImportStatus({
          type: 'error',
          msg: `CSV parse error: ${err.message}`,
        });
      }
    };
    reader.readAsText(file);
  };

  const handlePredictionImageUpload = (slotKey, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedGalleryImages((prev) => ({
      ...prev,
      [selectedCase.id]: {
        ...(prev[selectedCase.id] || {}),
        [slotKey]: url,
      },
    }));
    setImportStatus({
      type: 'success',
      msg: `Loaded custom image for ${slotKey.toUpperCase()} (${file.name})`,
    });
  };

  const handleArtifactImageUpload = (modelKey, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setConfusionMatrices((prev) => ({ ...prev, [modelKey]: url }));
  };

  const downloadTemplateJson = () => {
    const blob = new Blob([JSON.stringify(KAGGLE_JSON_SCHEMA_TEMPLATE, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kaggle_surgical_metrics_template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetImported = () => {
    setImportedOverlay(null);
    setImportStatus(null);
    setUploadedGalleryImages({});
    setConfusionMatrices({ yolov8n: null, yolo11n: null });
  };

  const v8 = ACTUAL_MODEL_RESULTS[0];
  const v11 = ACTUAL_MODEL_RESULTS[1];

  return (
    <div className="space-y-6">
      {/* Header & Import Controls */}
      <div className="lab-panel p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-slate-100">
                Experimental Results — Independent Test-Set Evaluation
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border bg-emerald-500/15 border-emerald-500/40 text-emerald-300">
                EXPERIMENTAL · YOLOv8n & YOLO11n
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Measured evaluation results on the Surgical Instrument Detection test split. RT-DETR-L remains Future Work.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-[#060A13]">
              <Upload className="w-3.5 h-3.5" />
              Import JSON
              <input type="file" accept=".json" onChange={handleJsonUpload} className="hidden" />
            </label>
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#10192B] hover:bg-[#162138] border border-[#2C426B] text-slate-200">
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              Import CSV
              <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={downloadTemplateJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-[#10192B] hover:bg-[#162138] border border-[#2C426B] text-slate-200"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              JSON Schema Template
            </button>
            {importedOverlay && (
              <button
                type="button"
                onClick={handleResetImported}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs bg-[#10192B] border border-[#2C426B] text-slate-300 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Imports
              </button>
            )}
          </div>
        </div>

        {importStatus && (
          <div
            className={`flex items-center gap-2 p-2.5 rounded border text-xs font-mono ${
              importStatus.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{importStatus.msg}</span>
          </div>
        )}
      </div>

      {/* 1. Model Experiment Statuses */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {MODEL_STATUSES.map((st) => {
          const badgeClass =
            st.tone === 'cyan'
              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
              : st.tone === 'blue'
                ? 'bg-blue-500/15 text-blue-300 border-blue-500/40'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/40';
          return (
            <div key={st.id} className="lab-panel p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold font-mono text-slate-100">{st.model}</span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${badgeClass}`}>
                  {st.statusBadge}
                </span>
              </div>
              <p className="text-xs text-slate-300 flex items-start gap-2">
                {st.evaluated ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <span>{st.summary}</span>
              </p>
            </div>
          );
        })}
      </section>

      {/* 2. Dataset & Experimental Setup */}
      <section className="lab-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-2.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            Dataset & Evaluation Configuration ({EXPERIMENT_DATASET_INFO.evaluationType})
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            {EXPERIMENT_DATASET_INFO.hardware} · {EXPERIMENT_DATASET_INFO.framework}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs font-mono">
          <div className="lab-subpanel p-2.5 col-span-2">
            <div className="text-[10px] text-slate-400 uppercase">Dataset</div>
            <div className="text-slate-100 font-semibold mt-0.5">
              {EXPERIMENT_DATASET_INFO.name}
            </div>
          </div>
          <div className="lab-subpanel p-2.5">
            <div className="text-[10px] text-slate-400 uppercase">Train Images</div>
            <div className="text-slate-100 font-semibold mt-0.5">
              {EXPERIMENT_DATASET_INFO.splits.trainImages.toLocaleString()}
            </div>
          </div>
          <div className="lab-subpanel p-2.5">
            <div className="text-[10px] text-slate-400 uppercase">Val Images</div>
            <div className="text-slate-100 font-semibold mt-0.5">
              {EXPERIMENT_DATASET_INFO.splits.valImages.toLocaleString()}
            </div>
          </div>
          <div className="lab-subpanel p-2.5 border-cyan-500/30">
            <div className="text-[10px] text-cyan-300 uppercase">Test Images</div>
            <div className="text-cyan-200 font-semibold mt-0.5">
              {EXPERIMENT_DATASET_INFO.splits.testImages.toLocaleString()}
            </div>
          </div>
          <div className="lab-subpanel p-2.5 border-cyan-500/30">
            <div className="text-[10px] text-cyan-300 uppercase">Test Instances</div>
            <div className="text-cyan-200 font-semibold mt-0.5">
              {EXPERIMENT_DATASET_INFO.splits.testObjectInstances.toLocaleString()}
            </div>
          </div>
          <div className="lab-subpanel p-2.5">
            <div className="text-[10px] text-slate-400 uppercase">Image Size</div>
            <div className="text-slate-100 font-semibold mt-0.5">
              {EXPERIMENT_DATASET_INFO.imageSize}
            </div>
          </div>
          <div className="lab-subpanel p-2.5">
            <div className="text-[10px] text-slate-400 uppercase">Classes</div>
            <div className="text-slate-100 font-semibold mt-0.5">
              {EXPERIMENT_DATASET_INFO.classesCount}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono pt-1">
          <span className="text-slate-400">Class names (7):</span>
          {EXPERIMENT_DATASET_INFO.classNames.map((name) => (
            <span
              key={name}
              className="px-2 py-0.5 rounded bg-[#060A13] border border-[#1E2D4A] text-slate-200"
            >
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* 3. Actual YOLO Test Results + Evaluation Timing */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-8 lab-panel overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1E2D4A] bg-[#10192B] flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200">
              Independent Test-Set Results — YOLOv8n vs YOLO11n
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
              EXPERIMENTAL
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#060A13] text-slate-400 border-b border-[#1E2D4A]">
                <tr>
                  <th className="px-4 py-2.5">Metric</th>
                  <th className="px-4 py-2.5 text-right text-cyan-300">YOLOv8n</th>
                  <th className="px-4 py-2.5 text-right text-blue-300">YOLO11n</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2D4A]">
                <tr>
                  <td className="px-4 py-2.5 text-slate-300">Precision</td>
                  <td className="px-4 py-2.5 text-right text-slate-100 font-semibold">{v8.precision.toFixed(2)}%</td>
                  <td className="px-4 py-2.5 text-right text-slate-100 font-semibold">{v11.precision.toFixed(2)}%</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-300">Recall</td>
                  <td className="px-4 py-2.5 text-right text-slate-100 font-semibold">{v8.recall.toFixed(2)}%</td>
                  <td className="px-4 py-2.5 text-right text-slate-100 font-semibold">{v11.recall.toFixed(2)}%</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-300">mAP@50</td>
                  <td className="px-4 py-2.5 text-right text-emerald-300 font-semibold">{v8.map50.toFixed(2)}%</td>
                  <td className="px-4 py-2.5 text-right text-emerald-300 font-semibold">{v11.map50.toFixed(2)}%</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-300">mAP@50–95</td>
                  <td className="px-4 py-2.5 text-right text-violet-300 font-semibold">{v8.map50_95.toFixed(2)}%</td>
                  <td className="px-4 py-2.5 text-right text-violet-300 font-semibold">{v11.map50_95.toFixed(2)}%</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-300">
                    Inference time <span className="text-[10px] text-slate-500">(inference step/img)</span>
                  </td>
                  <td className="px-4 py-2.5 text-right text-orange-300">{v8.inferenceMs.toFixed(1)} ms</td>
                  <td className="px-4 py-2.5 text-right text-orange-300">{v11.inferenceMs.toFixed(1)} ms</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-300">Parameters</td>
                  <td className="px-4 py-2.5 text-right text-slate-200">{v8.parameters.toLocaleString()}</td>
                  <td className="px-4 py-2.5 text-right text-slate-200">{v11.parameters.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-300">GFLOPs</td>
                  <td className="px-4 py-2.5 text-right text-slate-200">{v8.gflops.toFixed(1)}</td>
                  <td className="px-4 py-2.5 text-right text-slate-200">{v11.gflops.toFixed(1)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 border-t border-[#1E2D4A] bg-[#060A13]/70 text-[11px] text-slate-400">
            Note: Reported inference time ({v8.inferenceMs.toFixed(1)} ms) reflects the forward inference step per image on NVIDIA Tesla T4, not total end-to-end pipeline latency.
          </div>
        </section>

        {/* Measured Evaluation Timing + Performance Interpretation */}
        <div className="xl:col-span-4 space-y-4">
          <section className="lab-panel overflow-hidden">
            <div className="px-4 py-3 border-b border-[#1E2D4A] bg-[#10192B] flex items-center justify-between">
              <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-orange-400" />
                Measured Stage Timing
              </h2>
              <span className="text-[10px] font-mono text-slate-400">ms / image</span>
            </div>
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#060A13] text-slate-400 border-b border-[#1E2D4A]">
                <tr>
                  <th className="px-4 py-2">Stage</th>
                  <th className="px-4 py-2 text-right text-cyan-300">YOLOv8n</th>
                  <th className="px-4 py-2 text-right text-blue-300">YOLO11n</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2D4A]">
                <tr>
                  <td className="px-4 py-2 text-slate-300">Preprocessing</td>
                  <td className="px-4 py-2 text-right text-slate-200">{v8.timing.preprocessingMs.toFixed(1)} ms</td>
                  <td className="px-4 py-2 text-right text-slate-200">{v11.timing.preprocessingMs.toFixed(1)} ms</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-slate-300">Inference</td>
                  <td className="px-4 py-2 text-right text-orange-300">{v8.timing.inferenceMs.toFixed(1)} ms</td>
                  <td className="px-4 py-2 text-right text-orange-300">{v11.timing.inferenceMs.toFixed(1)} ms</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-slate-300">Postprocessing</td>
                  <td className="px-4 py-2 text-right text-slate-200">{v8.timing.postprocessingMs.toFixed(1)} ms</td>
                  <td className="px-4 py-2 text-right text-slate-200">{v11.timing.postprocessingMs.toFixed(1)} ms</td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Performance Interpretation */}
          <section className="lab-panel p-4 space-y-2.5">
            <h2 className="text-xs font-mono uppercase tracking-wider text-emerald-300">
              Performance Interpretation
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {PERFORMANCE_INTERPRETATION.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                  <span className="leading-relaxed">{pt}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-slate-400 pt-2 border-t border-[#1E2D4A]">
              These findings apply to this dataset and experimental setup; neither model is universally superior across all surgical tasks.
            </p>
          </section>
        </div>
      </div>

      {/* 4. Class-Wise Chart & Breakdown Table */}
      <section className="lab-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2D4A] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Class-Wise Performance Comparison (7 Surgical Instrument Classes)
            </h2>
            <p className="text-xs text-slate-400">
              Independent test-set evaluation across 2,002 images (2,984 object instances).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {CLASS_CHART_METRICS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setClassMetric(m.key)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
                  classMetric === m.key
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-semibold'
                    : 'bg-[#060A13] border-[#1E2D4A] text-slate-400 hover:text-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={classChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4A" />
              <XAxis dataKey="className" stroke="#94A3B8" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} unit="%" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0B1220', borderColor: '#2C426B', fontSize: '12px' }}
                formatter={(val) => `${val}%`}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="YOLOv8n" fill="#22D3EE" radius={[3, 3, 0, 0]} />
              <Bar dataKey="YOLO11n" fill="#3B82F6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Exact Class-Wise Table */}
        <div className="overflow-x-auto border border-[#1E2D4A] rounded">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#060A13] text-slate-400 border-b border-[#1E2D4A]">
              <tr>
                <th className="px-3 py-2" rowSpan={2}>Class</th>
                <th className="px-3 py-1.5 text-center border-l border-[#1E2D4A] text-cyan-300" colSpan={4}>
                  YOLOv8n
                </th>
                <th className="px-3 py-1.5 text-center border-l border-[#1E2D4A] text-blue-300" colSpan={4}>
                  YOLO11n
                </th>
              </tr>
              <tr className="border-t border-[#1E2D4A]">
                <th className="px-3 py-1.5 text-right border-l border-[#1E2D4A]">P</th>
                <th className="px-3 py-1.5 text-right">R</th>
                <th className="px-3 py-1.5 text-right">mAP@50</th>
                <th className="px-3 py-1.5 text-right">mAP@50–95</th>
                <th className="px-3 py-1.5 text-right border-l border-[#1E2D4A]">P</th>
                <th className="px-3 py-1.5 text-right">R</th>
                <th className="px-3 py-1.5 text-right">mAP@50</th>
                <th className="px-3 py-1.5 text-right">mAP@50–95</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]">
              {ACTUAL_CLASS_WISE_RESULTS.map((row) => (
                <tr key={row.className} className="hover:bg-[#10192B]/60">
                  <td className="px-3 py-2 font-semibold text-slate-200">{row.className}</td>
                  <td className="px-3 py-2 text-right border-l border-[#1E2D4A] text-slate-300">{row.yolov8n.precisionStr}</td>
                  <td className="px-3 py-2 text-right text-slate-300">{row.yolov8n.recallStr}</td>
                  <td className="px-3 py-2 text-right text-emerald-300">{row.yolov8n.map50Str}</td>
                  <td className="px-3 py-2 text-right text-violet-300">{row.yolov8n.map50_95Str}</td>
                  <td className="px-3 py-2 text-right border-l border-[#1E2D4A] text-slate-300">{row.yolo11n.precisionStr}</td>
                  <td className="px-3 py-2 text-right text-slate-300">{row.yolo11n.recallStr}</td>
                  <td className="px-3 py-2 text-right text-emerald-300">{row.yolo11n.map50Str}</td>
                  <td className="px-3 py-2 text-right text-violet-300">{row.yolo11n.map50_95Str}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Dedicated RT-DETR-L — Future Work Section */}
      <section className="lab-panel p-5 border-amber-500/30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-100">{RTDETR_FUTURE_WORK.title}</h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300">
            FUTURE WORK · NOT EVALUATED
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {RTDETR_FUTURE_WORK.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
          {RTDETR_FUTURE_WORK.statuses.map((s) => (
            <div key={s.label} className="lab-subpanel p-3 flex items-center justify-between">
              <span className="text-slate-400">{s.label}</span>
              <span className={s.value === 'Available' ? 'text-emerald-300 font-semibold' : 'text-amber-300'}>
                {s.value}
              </span>
            </div>
          ))}
        </div>

        <div>
          <Link
            to="/rtdetr"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-violet-300 hover:text-violet-200 underline underline-offset-4"
          >
            Open RT-DETR Architecture Explorer (Educational Module)
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Optional Additional Imports: Imported JSON Overrides, Augmentation Robustness, Gallery & Confusion PNGs */}
      {importedOverlay?.models && (
        <section className="lab-panel p-4 space-y-2 border-cyan-500/40">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300">
              Imported Custom Export ({importedOverlay.datasetName || 'Uploaded Data'})
            </h2>
            <span className="text-[10px] font-mono text-emerald-300">CUSTOM FILE LOADED</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#060A13] text-slate-400 border-b border-[#1E2D4A]">
                <tr>
                  <th className="px-3 py-2">Model</th>
                  <th className="px-3 py-2">Precision</th>
                  <th className="px-3 py-2">Recall</th>
                  <th className="px-3 py-2">mAP@50</th>
                  <th className="px-3 py-2">mAP@50–95</th>
                  <th className="px-3 py-2">Latency (ms)</th>
                  <th className="px-3 py-2">FPS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2D4A]">
                {importedOverlay.models.map((m) => (
                  <tr key={m.model}>
                    <td className="px-3 py-2 text-cyan-300 font-semibold">{m.model}</td>
                    <td className="px-3 py-2">{m.precision ?? '—'}</td>
                    <td className="px-3 py-2">{m.recall ?? '—'}</td>
                    <td className="px-3 py-2">{m.map50 ?? '—'}</td>
                    <td className="px-3 py-2">{m.map50_95 ?? '—'}</td>
                    <td className="px-3 py-2">{m.latencyMs ?? '—'}</td>
                    <td className="px-3 py-2">{m.fps ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Augmentation Robustness Import Slot */}
      <section className="lab-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2D4A] pb-2">
          <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200">
            Augmentation Robustness Curves (Optional Kaggle JSON Import)
          </h2>
          <span className="text-[10px] font-mono text-slate-400">
            Smoke · Blur · Specular · Occlusion · Combined
          </span>
        </div>
        {importedOverlay?.augmentations ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={importedOverlay.augmentations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4A" />
                <XAxis dataKey="condition" stroke="#94A3B8" fontSize={10} />
                <YAxis domain={[0, 1]} stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#2C426B', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="yolov8" name="YOLOv8" stroke="#22D3EE" strokeWidth={2} />
                <Line type="monotone" dataKey="yolo11" name="YOLO11" stroke="#3B82F6" strokeWidth={2} />
                <Line type="monotone" dataKey="rtdetr" name="RT-DETR" stroke="#A78BFA" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-36 rounded border border-dashed border-[#2C426B] bg-[#060A13] flex items-center justify-center text-center px-6 text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-slate-500" />
              No synthetic augmentation curves are generated. Import a Kaggle JSON export containing augmentation runs to plot this chart.
            </span>
          </div>
        )}
      </section>

      {/* Side-by-Side Exported Prediction Image Gallery */}
      <section className="lab-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2D4A] pb-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-orange-400" />
                Side-by-Side Prediction Image Gallery (Import Exported Outputs)
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                QUALITATIVE VISUAL DEMO
              </span>
            </div>
            <p className="text-xs text-slate-300">{GALLERY_INTRO_SENTENCE}</p>
            <p className="text-[11px] text-slate-400 font-mono">
              {GALLERY_QUALITATIVE_DISCLAIMER}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCase.id}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              aria-label="Select visual condition"
              className="bg-[#060A13] border border-[#2C426B] rounded px-2.5 py-1.5 text-xs font-mono text-slate-200"
            >
              {GALLERY_CASES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1 bg-[#060A13] border border-[#1E2D4A] rounded px-2 py-1">
              <button
                type="button"
                onClick={() => setGalleryZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
                className="text-slate-400 hover:text-white"
                aria-label="Zoom out gallery"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono text-slate-300 w-10 text-center">
                {galleryZoom}×
              </span>
              <button
                type="button"
                onClick={() => setGalleryZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                className="text-slate-400 hover:text-white"
                aria-label="Zoom in gallery"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Compact Condition Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {GALLERY_CASES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCaseId(c.id)}
              className={`px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
                selectedCase.id === c.id
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-semibold'
                  : 'bg-[#060A13] border-[#1E2D4A] text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Selected Condition Context & Synthetic Disclaimer */}
        <div className="lab-subpanel p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="space-y-0.5">
            <span className="font-mono text-[10px] text-cyan-300 uppercase">
              {selectedCase.badge}
            </span>
            <p className="text-slate-200">{selectedCase.description}</p>
          </div>
          {selectedCase.syntheticNotice && (
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-200 shrink-0">
              {selectedCase.syntheticNotice}
            </span>
          )}
        </div>

        {/* 4-Panel Responsive Comparison Grid: Original Input | YOLOv8n | YOLO11n | RT-DETR-L */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Original Input Reference */}
          <div className="lab-subpanel p-3 space-y-2.5 border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-200">
                Original Input Image
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#060A13] border border-[#1E2D4A] text-slate-300">
                {selectedCase.isSynthetic ? 'SYNTHETIC INPUT' : 'INPUT FRAME'}
              </span>
            </div>

            <GalleryImageSlot
              customUrl={caseOverrides.input}
              candidates={selectedCase.inputCandidates}
              alt={`${selectedCase.label} original input`}
              pendingLabel="Input image pending"
              zoom={galleryZoom}
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="cursor-pointer inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded bg-[#060A13] hover:bg-[#162138] border border-[#2C426B] text-slate-300">
                <Upload className="w-3 h-3" />
                Load Input Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePredictionImageUpload('input', e)}
                  className="hidden"
                />
              </label>
              <span className="text-[10px] font-mono text-slate-500">
                Unannotated reference
              </span>
            </div>
          </div>

          {/* YOLOv8n & YOLO11n Actual Checkpoint Prediction Cards */}
          {[
            {
              key: 'yolov8n',
              name: 'YOLOv8n',
              color: 'text-cyan-300',
              border: 'border-cyan-500/30',
              candidates: selectedCase.yolov8nCandidates,
            },
            {
              key: 'yolo11n',
              name: 'YOLO11n',
              color: 'text-blue-300',
              border: 'border-blue-500/30',
              candidates: selectedCase.yolo11nCandidates,
            },
          ].map((m) => (
            <div key={m.key} className={`lab-subpanel p-3 space-y-2.5 ${m.border}`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-mono font-bold ${m.color}`}>{m.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                  CHECKPOINT OUTPUT
                </span>
              </div>

              <GalleryImageSlot
                customUrl={caseOverrides[m.key]}
                candidates={m.candidates}
                alt={`${m.name} prediction on ${selectedCase.label}`}
                pendingLabel="Prediction pending"
                zoom={galleryZoom}
              />

              <div className="flex items-center justify-between gap-2 pt-1">
                <label className="cursor-pointer inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded bg-[#060A13] hover:bg-[#162138] border border-[#2C426B] text-slate-300">
                  <Upload className="w-3 h-3" />
                  Load {m.name} Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePredictionImageUpload(m.key, e)}
                    className="hidden"
                  />
                </label>
                <span className="text-[10px] font-mono text-slate-500">
                  Actual exported file
                </span>
              </div>
            </div>
          ))}

          {/* RT-DETR-L Strict Future Work Slot (No fake outputs / no conceptual illustrations) */}
          <div className="lab-subpanel p-3 space-y-2.5 border-amber-500/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-amber-300">RT-DETR-L</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300">
                FUTURE WORK
              </span>
            </div>

            <div className="rounded border border-dashed border-amber-500/35 bg-[#060A13] aspect-[16/10] flex flex-col items-center justify-center text-center px-4 gap-2">
              <Clock className="w-5 h-5 text-amber-400" />
              <p className="text-xs text-slate-300 leading-relaxed">
                {RTDETR_GALLERY_PENDING_MESSAGE}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 text-[10px] font-mono text-amber-300/80">
              <span>Training: Not completed</span>
              <span>No synthetic output shown</span>
            </div>
          </div>
        </div>
      </section>

      {/* Exported Confusion Matrices */}
      <section className="lab-panel p-4 space-y-4">
        <div className="space-y-1 border-b border-[#1E2D4A] pb-3">
          <h2 className="text-sm font-semibold text-slate-100">
            Exported Confusion Matrices (Upload Artifact PNGs)
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            {CONFUSION_MATRIX_COPY.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <ConfusionMatrixCard
            config={CONFUSION_MATRICES_CONFIG.yolov8n}
            customUrl={confusionMatrices.yolov8n || confusionMatrices.yolov8}
            onUploadCustom={(e) => handleArtifactImageUpload('yolov8n', e)}
            onResetCustom={() =>
              setConfusionMatrices((prev) => ({ ...prev, yolov8n: null, yolov8: null }))
            }
            onEnlarge={setEnlargedMatrix}
          />

          <ConfusionMatrixCard
            config={CONFUSION_MATRICES_CONFIG.yolo11n}
            customUrl={confusionMatrices.yolo11n || confusionMatrices.yolo11}
            onUploadCustom={(e) => handleArtifactImageUpload('yolo11n', e)}
            onResetCustom={() =>
              setConfusionMatrices((prev) => ({ ...prev, yolo11n: null, yolo11: null }))
            }
            onEnlarge={setEnlargedMatrix}
          />

          {/* RT-DETR-L Strict Future Work Card */}
          <div className="lab-subpanel p-3.5 space-y-3 border-amber-500/30 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-amber-300">RT-DETR-L</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded border bg-amber-500/15 border-amber-500/40 text-amber-300">
                FUTURE WORK
              </span>
            </div>

            <div className="h-64 sm:h-72 rounded border border-dashed border-amber-500/35 bg-[#060A13] flex flex-col items-center justify-center text-center px-5 gap-2">
              <Clock className="w-5 h-5 text-amber-400" />
              <p className="text-xs text-slate-300 leading-relaxed">
                Training and independent test evaluation pending.
              </p>
            </div>

            <div className="text-[10px] font-mono text-amber-300/80 flex items-center justify-between">
              <span>Status: Pending evaluation</span>
              <span>No matrix displayed</span>
            </div>
          </div>
        </div>

        <div className="lab-subpanel p-3 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>{CONFUSION_MATRIX_COPY.footerNote}</span>
          <span className="text-[11px] font-mono text-slate-400">
            {CONFUSION_MATRIX_COPY.modeNote}
          </span>
        </div>
      </section>

      {/* Click-to-Enlarge Confusion Matrix Modal */}
      {enlargedMatrix && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={enlargedMatrix.title}
          onClick={() => setEnlargedMatrix(null)}
        >
          <div
            className="lab-panel max-w-4xl w-full p-4 space-y-3 border-cyan-500/40 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#1E2D4A] pb-2.5">
              <h3 className="text-sm font-mono font-semibold text-slate-100">
                {enlargedMatrix.title}
              </h3>
              <button
                type="button"
                onClick={() => setEnlargedMatrix(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono bg-[#10192B] border border-[#2C426B] text-slate-300 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
                Close
              </button>
            </div>
            <div className="bg-[#060A13] rounded border border-[#1E2D4A] p-2 flex items-center justify-center max-h-[78vh] overflow-auto">
              <img
                src={enlargedMatrix.src}
                alt={enlargedMatrix.title}
                className="max-w-full max-h-[74vh] object-contain block"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
