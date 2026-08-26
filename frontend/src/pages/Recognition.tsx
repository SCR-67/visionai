import React, { useState } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { FaceBoundingBoxOverlay } from '../components/FaceBoundingBoxOverlay';
import { api, ApiError } from '../services/api';
import { FaceRecognitionResult } from '../types';
import { useNotification } from '../context/NotificationContext';
import {
  UserCheck,
  Fingerprint,
  CheckCircle2,
  XCircle,
  Sliders,
  UserPlus,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

interface RecognitionProps {
  navigate: (route: string) => void;
}

export const Recognition: React.FC<RecognitionProps> = ({ navigate }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [recognizing, setRecognizing] = useState<boolean>(false);
  const [threshold, setThreshold] = useState<number>(0.65);
  const [recognitionResult, setRecognitionResult] = useState<FaceRecognitionResult | null>(null);

  const { addToast } = useNotification();

  const handleImageSelected = (file: File, url: string) => {
    setSelectedFile(file);
    setPreviewUrl(url);
    setRecognitionResult(null);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setRecognitionResult(null);
  };

  const handleRecognize = async () => {
    if (!selectedFile) {
      addToast('Please upload a face image to recognize.', 'warning', 'No Image Selected');
      return;
    }

    setRecognizing(true);
    setRecognitionResult(null);

    try {
      const result = await api.recognizeFaces(selectedFile, threshold);
      setRecognitionResult(result);

      if (result.matched_count > 0) {
        addToast(
          `Identified ${result.matched_count} registered person(s)!`,
          'success',
          'Match Found'
        );
      } else {
        addToast(
          result.faces_detected > 0
            ? 'Faces detected, but no matching identity found in registered database.'
            : 'No faces detected in this image.',
          'info',
          'Recognition Result'
        );
      }
    } catch (err: any) {
      const msg = err instanceof ApiError ? err.message : 'Recognition service error.';
      addToast(msg, 'error', 'Recognition Failed');
    } finally {
      setRecognizing(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <UserCheck className="w-7 h-7 text-cyan-400" />
            <span>Face Recognition System</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Detect faces, extract normalized 128-d feature embeddings, and match identities against registered people
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('register')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-500/20 transition"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register New Face</span>
          </button>

          {recognitionResult && (
            <button
              onClick={handleClear}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Recognition Workflow Visual Step Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-slate-800 hidden md:block">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
          <div className="flex items-center gap-1.5 text-indigo-400">
            <span className="w-5 h-5 rounded-full bg-indigo-950 border border-indigo-700 flex items-center justify-center text-[10px]">1</span>
            <span>Input Image</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <div className="flex items-center gap-1.5 text-purple-400">
            <span className="w-5 h-5 rounded-full bg-purple-950 border border-purple-700 flex items-center justify-center text-[10px]">2</span>
            <span>Detect Faces</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <div className="flex items-center gap-1.5 text-cyan-400">
            <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-700 flex items-center justify-center text-[10px]">3</span>
            <span>Extract 128-d Embedding</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <div className="flex items-center gap-1.5 text-teal-400">
            <span className="w-5 h-5 rounded-full bg-teal-950 border border-teal-700 flex items-center justify-center text-[10px]">4</span>
            <span>Cosine DB Comparison</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-5 h-5 rounded-full bg-emerald-950 border border-emerald-700 flex items-center justify-center text-[10px]">5</span>
            <span>Identity + Confidence</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Image Canvas & Upload */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Target Image for Recognition</span>
              </h3>
              {recognitionResult && (
                <span className="text-xs text-slate-400 font-mono">
                  {recognitionResult.processing_time_ms.toFixed(1)} ms
                </span>
              )}
            </div>

            {previewUrl && recognitionResult ? (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <FaceBoundingBoxOverlay
                    imageSrc={previewUrl}
                    recognizedFaces={recognitionResult.faces}
                    mode="recognition"
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                  <span>Faces Detected: <strong className="text-white">{recognitionResult.faces_detected}</strong></span>
                  <span>Matches Found: <strong className="text-emerald-400">{recognitionResult.matched_count}</strong></span>
                </div>
              </div>
            ) : (
              <ImageUploader
                onImageSelected={handleImageSelected}
                onClear={handleClear}
                selectedFile={selectedFile}
                previewUrl={previewUrl}
                label="Upload photo to recognize people"
              />
            )}

            {/* Threshold Slider & Recognition Trigger Button */}
            {selectedFile && (
              <div className="mt-6 pt-5 border-t border-slate-800/80 space-y-4">
                {/* Similarity Threshold Adjustment */}
                <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Similarity Threshold</span>
                    </span>
                    <span className="font-mono font-bold text-cyan-400">
                      {(threshold * 100).toFixed(0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.40"
                    max="0.90"
                    step="0.05"
                    value={threshold}
                    onChange={(e) => setThreshold(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Lenient (40%)</span>
                    <span>Standard (65%)</span>
                    <span>Strict (90%)</span>
                  </div>
                </div>

                <button
                  onClick={handleRecognize}
                  disabled={recognizing}
                  className={`w-full glow-btn-cyan flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white text-sm shadow-xl transition-all ${
                    recognizing ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {recognizing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Matching Face Embeddings with Database...</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-5 h-5" />
                      <span>Recognize Faces</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Matched Identities List */}
        <div className="lg:col-span-5 space-y-6">
          {recognizing ? (
            <div className="glass-panel-glow rounded-3xl p-10 text-center space-y-4 flex flex-col items-center justify-center min-h-[380px]">
              <div className="relative w-16 h-16">
                <Fingerprint className="w-16 h-16 text-cyan-400 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold text-white">Comparing Biometric Vectors</h3>
              <p className="text-xs text-slate-400 max-w-xs">
                Scanning database records and calculating cosine similarity across 128 feature dimensions...
              </p>
            </div>
          ) : recognitionResult ? (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white">Recognition Results</h3>
                  <p className="text-xs text-slate-400">
                    Enrolled DB Size: {recognitionResult.registered_db_count} people
                  </p>
                </div>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    recognitionResult.matched_count > 0
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                      : 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                  }`}
                >
                  {recognitionResult.matched_count > 0
                    ? `${recognitionResult.matched_count} Match Found`
                    : 'No Match'}
                </span>
              </div>

              {/* List of Detected Faces & Identities */}
              <div className="space-y-4">
                {recognitionResult.faces.map((face) => {
                  const isMatch = face.matched;
                  return (
                    <div
                      key={face.face_number}
                      className={`p-4 rounded-2xl border transition-all ${
                        isMatch
                          ? 'bg-emerald-950/20 border-emerald-500/40 shadow-lg shadow-emerald-500/5'
                          : 'bg-slate-900/60 border-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                              isMatch
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {isMatch ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : (
                              <XCircle className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                              Face {face.face_number}
                            </span>
                            <h4 className="text-base font-bold text-white">
                              {face.identity}
                            </h4>
                          </div>
                        </div>

                        <div className="text-right">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded ${
                              isMatch
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {face.status}
                          </span>
                          <p className="text-xs font-mono text-slate-400 mt-1">
                            {(face.confidence * 100).toFixed(1)}% Conf
                          </p>
                        </div>
                      </div>

                      {/* Similarity bar */}
                      <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>Similarity Score</span>
                          <span className="font-mono text-white">
                            {(face.similarity_score * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isMatch ? 'bg-emerald-400' : 'bg-slate-600'
                            }`}
                            style={{ width: `${Math.min(100, face.similarity_score * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* No match reminder */}
              {recognitionResult.matched_count === 0 && (
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center space-y-2">
                  <p className="text-xs text-slate-400">
                    Want this person to be recognized? Register their face in the database.
                  </p>
                  <button
                    onClick={() => navigate('register')}
                    className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 underline inline-flex items-center gap-1"
                  >
                    <span>Go to Face Registration</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-8 text-center space-y-4 border border-slate-800">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mx-auto text-cyan-400">
                <Fingerprint className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white">Identity Matcher</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                Upload a portrait or group photo to match detected facial vectors against enrolled people in SQLite.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
