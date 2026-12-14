import React, { useState } from 'react';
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
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileSpreadsheet,
} from 'lucide-react';
import SurgicalSceneCanvas from '../components/SurgicalSceneCanvas';
import {
  KAGGLE_PLACEHOLDER_STATE,
  KAGGLE_JSON_SCHEMA_TEMPLATE,
  parseKaggleMetricsCSV,
} from '../data/experimentTemplateData';

function formatMetric(val, suffix = '') {
  if (val === null || val === undefined || Number.isNaN(val)) return 'Pending';
  return `${Number(val).toFixed(suffix === '%' ? 1 : 2)}${suffix}`;
}

export default function ExperimentsPage() {
  const [data, setData] = useState(KAGGLE_PLACEHOLDER_STATE);
  const [importStatus, setImportStatus] = useState(null);
  const [selectedFrameId, setSelectedFrameId] = useState('frame_01');
  const [galleryZoom, setGalleryZoom] = useState(1);

  const selectedFrame =
    data.galleryFrames.find((f) => f.id === selectedFrameId) || data.galleryFrames[0];

  const handleJsonUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        setData((prev) => ({
          ...prev,
          ...parsed,
          isImported: true,
        }));
        setImportStatus({
          type: 'success',
          msg: `Loaded genuine Kaggle JSON export: ${file.name}`,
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
        setData((prev) => ({
          ...prev,
          isImported: true,
          datasetName: `Imported CSV: ${file.name}`,
          models,
        }));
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

  const handlePredictionImageUpload = (modelKey, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setData((prev) => ({
      ...prev,
      galleryFrames: prev.galleryFrames.map((frame) =>
        frame.id === selectedFrame.id
          ? {
              ...frame,
              sourceType: 'KAGGLE_IMPORT',
              images: { ...frame.images, [modelKey]: url },
            }
          : frame
      ),
    }));
    setImportStatus({
      type: 'success',
      msg: `Loaded prediction image for ${modelKey.toUpperCase()} (${file.name})`,
    });
  };

  const handleArtifactImageUpload = (artifactType, modelKey, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (artifactType === 'confusion') {
      setData((prev) => ({
        ...prev,
        confusionMatrices: { ...prev.confusionMatrices, [modelKey]: url },
      }));
    }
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

  const handleResetPlaceholders = () => {
    setData(KAGGLE_PLACEHOLDER_STATE);
    setImportStatus(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Kaggle Integration Bar */}
      <div className="lab-panel p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-100">
                Experiment Results Dashboard & Model Comparison
              </h1>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                  data.isImported
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                }`}
              >
                {data.isImported ? 'KAGGLE DATA LOADED' : 'PLACEHOLDER SCHEMA · AWAITING KAGGLE EXPORT'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Compares YOLOv8, YOLO11, and RT-DETR across accuracy, speed, per-class AP, and surgical augmentation robustness. No synthetic benchmark numbers are fabricated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-cyan-500 hover:bg-cyan-400 text-[#060A13] font-semibold">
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
            {data.isImported && (
              <button
                type="button"
                onClick={handleResetPlaceholders}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs bg-[#10192B] border border-[#2C426B] text-slate-400 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {!data.isImported && (
          <div className="flex items-start gap-2.5 p-3 rounded bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>Scientific Integrity Notice:</strong> Empirical metrics currently show <code className="text-amber-300">Pending</code> placeholders until you upload your exported Kaggle validation JSON/CSV and prediction images. Use <em>JSON Schema Template</em> to format your Kaggle notebook export.
            </div>
          </div>
        )}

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

      {/* 1. Core Benchmark Table */}
      <section className="lab-panel overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1E2D4A] bg-[#10192B] flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200">
            01 · Overall Model Comparison ({data.datasetName})
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            Precision · Recall · mAP@0.5 · mAP@0.5:0.95 · Latency · FPS
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#060A13] text-slate-400 border-b border-[#1E2D4A]">
              <tr>
                <th className="px-4 py-2.5">Model</th>
                <th className="px-4 py-2.5">Precision</th>
                <th className="px-4 py-2.5">Recall</th>
                <th className="px-4 py-2.5">mAP@0.5</th>
                <th className="px-4 py-2.5">mAP@0.5:0.95</th>
                <th className="px-4 py-2.5">Latency (ms)</th>
                <th className="px-4 py-2.5">FPS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2D4A]">
              {data.models.map((m) => (
                <tr key={m.model} className="hover:bg-[#10192B]/60">
                  <td className="px-4 py-3 font-semibold text-cyan-300">{m.model}</td>
                  <td className="px-4 py-3 text-slate-300">{formatMetric(m.precision)}</td>
                  <td className="px-4 py-3 text-slate-300">{formatMetric(m.recall)}</td>
                  <td className="px-4 py-3 text-emerald-300">{formatMetric(m.map50)}</td>
                  <td className="px-4 py-3 text-violet-300">{formatMetric(m.map50_95)}</td>
                  <td className="px-4 py-3 text-orange-300">{formatMetric(m.latencyMs, ' ms')}</td>
                  <td className="px-4 py-3 text-slate-200">{formatMetric(m.fps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Charts: Per-Class AP & Augmentation Robustness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="lab-panel p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200">
              02 · Per-Class AP Comparison
            </h2>
            <span className="text-[10px] font-mono text-slate-400">
              {data.isImported ? 'Genuine Export' : 'Awaiting Data'}
            </span>
          </div>
          {data.isImported ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.perClassAP}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4A" />
                  <XAxis dataKey="className" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 1]} stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#2C426B', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="yolov8" name="YOLOv8" fill="#22D3EE" />
                  <Bar dataKey="yolo11" name="YOLO11" fill="#3B82F6" />
                  <Bar dataKey="rtdetr" name="RT-DETR" fill="#A78BFA" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChartPlaceholder title="Per-Class AP Chart Ready" />
          )}
        </section>

        <section className="lab-panel p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200">
              03 · Augmentation Robustness (Baseline vs Degraded)
            </h2>
            <span className="text-[10px] font-mono text-slate-400">
              Smoke · Blur · Specular · Occlusion · Combined
            </span>
          </div>
          {data.isImported ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.augmentations}>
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
            <EmptyChartPlaceholder title="Augmentation Robustness Chart Ready" />
          )}
        </section>
      </div>

      {/* 3. Side-by-Side Experiment Image Comparison Gallery */}
      <section className="lab-panel p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2D4A] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-orange-400" />
              04 · Side-by-Side Prediction Comparison Gallery
            </h2>
            <p className="text-xs text-slate-400">
              Compare the same surgical frame across YOLOv8, YOLO11, and RT-DETR. Import exported prediction images directly from Kaggle runs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedFrame.id}
              onChange={(e) => setSelectedFrameId(e.target.value)}
              className="bg-[#060A13] border border-[#2C426B] rounded px-2.5 py-1.5 text-xs font-mono text-slate-200"
            >
              {data.galleryFrames.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1 bg-[#060A13] border border-[#1E2D4A] rounded px-2 py-1">
              <button
                type="button"
                onClick={() => setGalleryZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
                className="text-slate-400 hover:text-white"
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
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { key: 'yolov8', name: 'YOLOv8', color: 'text-cyan-300', border: 'border-cyan-500/30' },
            { key: 'yolo11', name: 'YOLO11', color: 'text-blue-300', border: 'border-blue-500/30' },
            { key: 'rtdetr', name: 'RT-DETR', color: 'text-violet-300', border: 'border-violet-500/30' },
          ].map((m) => {
            const customUrl = selectedFrame.images?.[m.key];
            return (
              <div key={m.key} className={`lab-subpanel p-3 space-y-2.5 ${m.border}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-mono font-bold ${m.color}`}>{m.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#060A13] border border-[#1E2D4A] text-slate-400">
                    {customUrl ? 'KAGGLE OUTPUT' : 'AWAITING EXPORT'}
                  </span>
                </div>

                <div className="overflow-hidden rounded border border-[#1E2D4A] bg-[#060A13]">
                  <div
                    style={{
                      transform: `scale(${galleryZoom})`,
                      transformOrigin: 'center center',
                    }}
                    className="transition-transform duration-200"
                  >
                    <SurgicalSceneCanvas
                      width={380}
                      height={240}
                      sceneId={selectedFrame.sceneId}
                      customImageUrl={customUrl}
                      finalBoxes={selectedFrame.detections?.[m.key] || []}
                      className="w-full h-auto border-0"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded bg-[#060A13] hover:bg-[#162138] border border-[#2C426B] text-slate-300">
                    <Upload className="w-3 h-3" />
                    Load {m.name} Prediction
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePredictionImageUpload(m.key, e)}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[10px] font-mono text-slate-500">
                    {customUrl ? 'Imported PNG/JPG' : 'No predictions overlaid'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Confusion Matrices & PR Curves Import Slots */}
      <section className="lab-panel p-4 space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-slate-200">
          05 · Exported Confusion Matrices (Kaggle Artifacts)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['yolov8', 'yolo11', 'rtdetr'].map((key) => {
            const url = data.confusionMatrices[key];
            return (
              <div key={key} className="lab-subpanel p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="uppercase text-slate-200 font-semibold">{key} Confusion Matrix</span>
                  <label className="cursor-pointer text-[11px] text-cyan-400 hover:text-cyan-300">
                    [Upload PNG]
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleArtifactImageUpload('confusion', key, e)}
                      className="hidden"
                    />
                  </label>
                </div>
                {url ? (
                  <img src={url} alt={`${key} confusion matrix`} className="w-full rounded border border-[#1E2D4A]" />
                ) : (
                  <div className="h-36 rounded border border-dashed border-[#2C426B] bg-[#060A13] flex items-center justify-center text-[11px] font-mono text-slate-500 text-center px-4">
                    Awaiting Kaggle confusion_matrix.png export
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function EmptyChartPlaceholder({ title }) {
  return (
    <div className="h-64 rounded border border-dashed border-[#2C426B] bg-[#060A13] flex flex-col items-center justify-center text-center px-6 space-y-2">
      <div className="text-xs font-mono text-slate-300">{title}</div>
      <p className="text-[11px] text-slate-500 max-w-sm">
        Upload a Kaggle JSON or CSV export above to populate real experimental bars and augmentation curves.
      </p>
    </div>
  );
}
