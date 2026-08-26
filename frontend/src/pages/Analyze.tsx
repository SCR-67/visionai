import React, { useState } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { ConfidenceMeter } from '../components/ConfidenceMeter';
import { FaceBoundingBoxOverlay } from '../components/FaceBoundingBoxOverlay';
import { api, ApiError } from '../services/api';
import { PredictionResult, FaceDetectionResult } from '../types';
import { useNotification } from '../context/NotificationContext';
import {
  ScanEye,
  Cpu,
  Layers,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Info,
  ShieldCheck,
  Zap,
  RotateCcw,
} from 'lucide-react';

export const Analyze: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [detectingFaces, setDetectingFaces] = useState<boolean>(false);
  
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [faceDetectionResult, setFaceDetectionResult] = useState<FaceDetectionResult | null>(null);
  const [showFaceOverlay, setShowFaceOverlay] = useState<boolean>(false);

  const { addToast } = useNotification();

  const handleImageSelected = (file: File, url: string) => {
    setSelectedFile(file);
    setPreviewUrl(url);
    setPredictionResult(null);
    setFaceDetectionResult(null);
    setShowFaceOverlay(false);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setPredictionResult(null);
    setFaceDetectionResult(null);
    setShowFaceOverlay(false);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      addToast('Please upload or select an image first.', 'warning', 'No Image Selected');
      return;
    }

    setAnalyzing(true);
    setPredictionResult(null);

    try {
      const result = await api.predictImage(selectedFile);
      setPredictionResult(result);
      addToast(
        `Analysis complete: ${result.prediction} (${(result.confidence * 100).toFixed(1)}%)`,
        'success',
        'ConvNeXt-Base Analyzed'
      );
    } catch (err: any) {
      const msg = err instanceof ApiError ? err.message : 'Failed to connect to AI server.';
      addToast(msg, 'error', 'Analysis Error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDetectFaces = async () => {
    if (!selectedFile) {
      addToast('Please upload an image first.', 'warning', 'No Image');
      return;
    }

    setDetectingFaces(true);
    try {
      const result = await api.detectFaces(selectedFile);
      setFaceDetectionResult(result);
      setShowFaceOverlay(true);
      if (result.faces_detected > 0) {
        addToast(
          `Detected ${result.faces_detected} face(s) in image.`,
          'success',
          'Face Detection Complete'
        );
      } else {
        addToast('No faces detected in this image.', 'info', 'Face Detection');
      }
    } catch (err: any) {
      const msg = err instanceof ApiError ? err.message : 'Face detection service failed.';
      addToast(msg, 'error', 'Detection Error');
    } finally {
      setDetectingFaces(false);
    }
  };

  const isReal = predictionResult?.prediction === 'REAL';
  const isFake = predictionResult?.prediction === 'FAKE';

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <ScanEye className="w-7 h-7 text-indigo-400" />
            <span>Image Analyzer</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Detect image authenticity with ConvNeXt-Base and inspect multi-scale facial bounding boxes
          </p>
        </div>

        {predictionResult && (
          <button
            onClick={handleClear}
            className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Analysis</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Image Uploader & Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Input Image</span>
              </h3>
              {previewUrl && (
                <span className="text-xs text-slate-500 font-mono">Image Ready</span>
              )}
            </div>

            {/* Display Either Face Bounding Box Canvas or Image Uploader */}
            {previewUrl && showFaceOverlay && faceDetectionResult ? (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <FaceBoundingBoxOverlay
                    imageSrc={previewUrl}
                    detectedFaces={faceDetectionResult.faces}
                    mode="detection"
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400 px-2">
                  <span>Faces Detected: <strong className="text-white">{faceDetectionResult.faces_detected}</strong></span>
                  <button
                    onClick={() => setShowFaceOverlay(false)}
                    className="text-cyan-400 hover:underline"
                  >
                    Switch to clean preview
                  </button>
                </div>
              </div>
            ) : (
              <ImageUploader
                onImageSelected={handleImageSelected}
                onClear={handleClear}
                selectedFile={selectedFile}
                previewUrl={previewUrl}
              />
            )}

            {/* Analysis Action Buttons */}
            {selectedFile && (
              <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className={`flex-1 glow-btn flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-white text-sm shadow-xl transition-all ${
                    analyzing ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {analyzing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Analyzing image with ConvNeXt-Base...</span>
                    </>
                  ) : (
                    <>
                      <ScanEye className="w-5 h-5" />
                      <span>Analyze with ConvNeXt-Base</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDetectFaces}
                  disabled={detectingFaces}
                  className={`glow-btn-cyan flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-bold text-white text-sm shadow-lg transition-all ${
                    detectingFaces ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                  title="Detect all faces in this image"
                >
                  {detectingFaces ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Layers className="w-4 h-4" />
                  )}
                  <span>Detect Faces</span>
                </button>
              </div>
            )}
          </div>

          {/* Detected Face Gallery */}
          {faceDetectionResult && (
            <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>Face Detection Inspection</span>
                </h4>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/50">
                  Faces Detected: {faceDetectionResult.faces_detected}
                </span>
              </div>

              {faceDetectionResult.faces_detected === 0 ? (
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-sm text-slate-400">
                  No faces detected in this image.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {faceDetectionResult.faces.map((face) => (
                    <div
                      key={face.face_number}
                      className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-white">
                        <span>Face {face.face_number}</span>
                        <span className="text-cyan-400 font-mono">
                          {(face.confidence * 100).toFixed(0)}% Conf
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Pos: [{face.x}, {face.y}] • Dim: {face.width}x{face.height}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Prediction Results & Confidence Meter */}
        <div className="lg:col-span-5 space-y-6">
          {analyzing ? (
            <div className="glass-panel-glow rounded-3xl p-10 text-center space-y-4 flex flex-col items-center justify-center min-h-[380px]">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                <div className="absolute inset-2 rounded-full border-4 border-cyan-500/20 border-b-cyan-400 animate-spin" style={{ animationDirection: 'reverse' }} />
              </div>
              <h3 className="text-lg font-bold text-white">
                Analyzing image with ConvNeXt-Base...
              </h3>
              <p className="text-xs text-slate-400 max-w-xs">
                Extracting deep convolutional feature maps and computing authenticity probability distributions.
              </p>
            </div>
          ) : predictionResult ? (
            <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800">
              {/* Demo Mode Notice if applicable */}
              {predictionResult.is_demo_mode && (
                <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-3 text-xs text-amber-200">
                  <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-300">Demo Mode — AI model not connected</p>
                    <p className="text-[11px] text-amber-200/80 mt-0.5 leading-snug">
                      Running deterministic feature & frequency analysis. Place your trained weights in <code className="font-mono text-amber-100">models_weights/convnext_base_model.keras</code> to activate full neural weights.
                    </p>
                  </div>
                </div>
              )}

              {/* Top Result Badge: REAL vs FAKE */}
              <div className="text-center space-y-3 pb-4 border-b border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Prediction Classification
                </p>
                <div
                  className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-2xl text-2xl sm:text-3xl font-black tracking-wide shadow-xl ${
                    isReal
                      ? 'bg-emerald-950/80 text-emerald-400 border-2 border-emerald-500/80 shadow-emerald-500/20'
                      : isFake
                      ? 'bg-rose-950/80 text-rose-400 border-2 border-rose-500/80 shadow-rose-500/20'
                      : 'bg-indigo-950/80 text-indigo-400 border-2 border-indigo-500/80'
                  }`}
                >
                  {isReal ? <CheckCircle2 className="w-7 h-7" /> : <AlertTriangle className="w-7 h-7" />}
                  <span>{predictionResult.prediction}</span>
                </div>
              </div>

              {/* Confidence Meter Section */}
              <div className="py-2">
                <ConfidenceMeter
                  confidence={predictionResult.confidence}
                  prediction={predictionResult.prediction}
                />
              </div>

              {/* Detailed Metrics Table */}
              <div className="space-y-2.5 pt-2 border-t border-slate-800/80 text-xs">
                <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-slate-900/60">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Model Backbone</span>
                  </span>
                  <span className="font-bold text-white">{predictionResult.model}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-slate-900/60">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-cyan-400" />
                    <span>AI Task</span>
                  </span>
                  <span className="font-semibold text-slate-200">{predictionResult.task}</span>
                </div>

                <div className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-slate-900/60">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Processing Time</span>
                  </span>
                  <span className="font-mono text-slate-200">
                    {predictionResult.processing_time_ms.toFixed(1)} ms
                  </span>
                </div>

                {predictionResult.probabilities && (
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 mt-3">
                    <span className="font-semibold text-slate-300 block">Class Probabilities</span>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40">
                        <span className="text-[10px] text-emerald-400 font-bold block">REAL</span>
                        <span className="font-mono font-bold text-emerald-300 text-sm">
                          {(predictionResult.probabilities.REAL * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-rose-950/40 border border-rose-800/40">
                        <span className="text-[10px] text-rose-400 font-bold block">FAKE</span>
                        <span className="font-mono font-bold text-rose-300 text-sm">
                          {(predictionResult.probabilities.FAKE * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-8 text-center space-y-4 border border-slate-800">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
                <ScanEye className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white">Ready for Analysis</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                Upload an image and click <strong className="text-white">Analyze with ConvNeXt-Base</strong> to execute deep learning classification and confidence inference.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
