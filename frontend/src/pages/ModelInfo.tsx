import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ModelInfo as ModelInfoType } from '../types';
import { useNotification } from '../context/NotificationContext';
import {
  Cpu,
  Layers,
  Sparkles,
  ArrowDown,
  RefreshCw,
  FolderDown,
  ShieldCheck,
  AlertCircle,
  FileCode,
  CheckCircle2,
  GitBranch,
  Fingerprint,
} from 'lucide-react';

export const ModelInfo: React.FC = () => {
  const [modelInfo, setModelInfo] = useState<ModelInfoType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [reloading, setReloading] = useState<boolean>(false);

  const { addToast } = useNotification();

  const fetchModelInfo = async () => {
    try {
      setLoading(true);
      const data = await api.getModelInfo();
      setModelInfo(data);
    } catch (err) {
      console.error('Failed to fetch model info:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModelInfo();
  }, []);

  const handleReload = async () => {
    setReloading(true);
    try {
      const resp = await api.reloadModelWeights();
      await fetchModelInfo();
      addToast(
        resp.result?.is_loaded
          ? 'Trained ConvNeXt-Base model weights loaded successfully!'
          : 'Weights directory scanned. Running in Demo Mode.',
        resp.result?.is_loaded ? 'success' : 'info',
        'Model Reloaded'
      );
    } catch (err) {
      addToast('Failed to reload model weights.', 'error', 'Reload Error');
    } finally {
      setReloading(false);
    }
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Cpu className="w-7 h-7 text-indigo-400" />
            <span>ConvNeXt-Base & Biometric Architecture</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Deep learning architecture specifications, transfer learning mechanics, and facial embedding comparison
          </p>
        </div>

        <button
          onClick={handleReload}
          disabled={reloading}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white glow-btn shadow-lg transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${reloading ? 'animate-spin' : ''}`} />
          <span>Reload Weights</span>
        </button>
      </div>

      {/* Model Weights Integration Status Card */}
      <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Active Runtime State
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">
              {modelInfo?.model_name || 'ConvNeXt-Base'} Engine
            </h3>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border ${
              modelInfo?.is_loaded
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 shadow-lg shadow-emerald-500/20'
                : 'bg-amber-950/80 text-amber-300 border-amber-500/50 shadow-lg shadow-amber-500/20'
            }`}
          >
            {modelInfo?.is_loaded ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Loaded Trained Weights</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Demo Mode — AI model not connected</span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
            <span className="font-semibold text-slate-400 flex items-center gap-1.5">
              <FolderDown className="w-4 h-4 text-cyan-400" />
              <span>Target Weights Location</span>
            </span>
            <code className="block p-2 rounded-lg bg-slate-950 font-mono text-cyan-300 break-all text-[11px]">
              backend/models_weights/convnext_base_model.keras
            </code>
            <p className="text-[11px] text-slate-400">
              The backend automatically searches this path on startup and when clicking "Reload Weights".
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
            <span className="font-semibold text-slate-400 flex items-center gap-1.5">
              <FileCode className="w-4 h-4 text-purple-400" />
              <span>Supported Formats</span>
            </span>
            <div className="flex gap-2">
              <span className="px-2 py-1 rounded bg-slate-950 border border-slate-700 font-mono text-indigo-300">
                .keras (Keras 3)
              </span>
              <span className="px-2 py-1 rounded bg-slate-950 border border-slate-700 font-mono text-indigo-300">
                .h5 (HDF5)
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Export your fine-tuned model via <code className="font-mono text-slate-300">model.save(...)</code> and copy it into the directory.
            </p>
          </div>
        </div>
      </div>

      {/* ConvNeXt-Base Architecture Deep Dive */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2.5">
            <Cpu className="w-6 h-6 text-cyan-400" />
            <span>Why ConvNeXt-Base for Image Classification?</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
            ConvNeXt modernizes the standard Convolutional Neural Network (ResNet) by incorporating key design improvements inspired by Vision Transformers (ViT) while maintaining convolutional inductive biases, extreme inference speed, and high sample efficiency.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-indigo-400 block">7x7 Depthwise Conv</span>
            <p className="text-xs text-slate-400">
              Expands receptive field per stage from 3x3 to 7x7, mimicking non-local self-attention windows.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-cyan-400 block">Inverted Bottleneck</span>
            <p className="text-xs text-slate-400">
              Features are expanded 4x in the hidden layer before channel projection, preventing representation collapse.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-purple-400 block">LayerNorm & GELU</span>
            <p className="text-xs text-slate-400">
              Replaces BatchNorm with LayerNorm and ReLU with smooth GELU activations for superior training stability.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-emerald-400 block">88.5M Parameters</span>
            <p className="text-xs text-slate-400">
              Optimal parameter-to-accuracy ratio for fine-grained image authenticity classification.
            </p>
          </div>
        </div>
      </section>

      {/* Visual Pipeline 1: Image Classification Flow */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-indigo-400" />
            <span>Image Classification Pipeline</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Sequential stages from raw upload to Softmax prediction and certainty scoring
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          {[
            { step: '1', title: 'Input Image', desc: 'Raw bytes (JPG/PNG)' },
            { step: '2', title: 'Preprocessing', desc: '224x224 Bicubic normalization' },
            { step: '3', title: 'ConvNeXt-Base', desc: '4 Stage Hierarchical Feature Extraction' },
            { step: '4', title: 'Classification Head', desc: 'Global Average Pool + Dense + Dropout' },
            { step: '5', title: 'Prediction Output', desc: 'REAL / FAKE + Confidence %' },
          ].map((item, idx) => (
            <React.Fragment key={idx}>
              <div className="w-full md:w-auto flex-1 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-1.5 shadow-md">
                <span className="w-6 h-6 rounded-full bg-indigo-950 border border-indigo-600 text-indigo-300 font-bold flex items-center justify-center mx-auto text-[11px]">
                  {item.step}
                </span>
                <h4 className="font-bold text-white">{item.title}</h4>
                <p className="text-[11px] text-slate-400">{item.desc}</p>
              </div>
              {idx < 4 && (
                <ArrowDown className="md:-rotate-90 w-4 h-4 text-slate-600 flex-shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Visual Pipeline 2: Face Recognition & Biometric Matching */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-cyan-400" />
            <span>Face Recognition Biometric Pipeline</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Face detection, feature embedding generation, and cosine distance comparison
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          {[
            { step: '1', title: 'Image', desc: 'Multi-person or portrait input' },
            { step: '2', title: 'Face Detection', desc: 'OpenCV Multi-scale Haar/DNN Cascade' },
            { step: '3', title: 'Face Crop & Align', desc: '96x96 Normalized Region of Interest' },
            { step: '4', title: '128-d Embedding', desc: 'Spatial-Gradient Histogram Vector' },
            { step: '5', title: 'Cosine DB Match', desc: 'Compare against enrolled SQLite records' },
            { step: '6', title: 'Identity Resolution', desc: 'Matched Name or Unknown' },
          ].map((item, idx) => (
            <React.Fragment key={idx}>
              <div className="w-full md:w-auto flex-1 p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-1 shadow-md">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-600 text-cyan-300 font-bold flex items-center justify-center mx-auto text-[10px]">
                  {item.step}
                </span>
                <h4 className="font-bold text-white text-xs">{item.title}</h4>
                <p className="text-[10px] text-slate-400">{item.desc}</p>
              </div>
              {idx < 5 && (
                <ArrowDown className="md:-rotate-90 w-3.5 h-3.5 text-slate-600 flex-shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>
    </div>
  );
};
