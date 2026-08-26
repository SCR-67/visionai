import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import {
  Settings as SettingsIcon,
  Server,
  Database,
  Sliders,
  RefreshCw,
  CheckCircle2,
  Cpu,
  Layers,
  Code2,
  HardDrive,
} from 'lucide-react';

export const Settings: React.FC = () => {
  const [health, setHealth] = useState<{ status: string; app: string; version: string; database: string } | null>(null);
  const [threshold, setThreshold] = useState<number>(0.65);
  const [testingPing, setTestingPing] = useState<boolean>(false);
  const { addToast } = useNotification();

  const checkHealth = async () => {
    setTestingPing(true);
    try {
      const data = await api.checkHealth();
      setHealth(data);
      addToast('Backend API is healthy and connected.', 'success', 'Connection OK');
    } catch (err) {
      addToast('Could not reach backend API at http://localhost:8000.', 'error', 'Connection Failed');
    } finally {
      setTestingPing(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const handleSaveThreshold = () => {
    localStorage.setItem('visionai_threshold', threshold.toString());
    addToast(`Face similarity threshold set to ${(threshold * 100).toFixed(0)}%.`, 'success', 'Saved');
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <SettingsIcon className="w-7 h-7 text-slate-400" />
          <span>System Settings & Environment</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Server health status, computer-vision parameters, and system specifications
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Server Status & Biometric Parameters */}
        <div className="lg:col-span-6 space-y-6">
          {/* Server Connectivity Card */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Server className="w-5 h-5 text-indigo-400" />
                <span>Backend FastAPI Server</span>
              </h3>
              <button
                onClick={checkHealth}
                disabled={testingPing}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingPing ? 'animate-spin' : ''}`} />
                <span>Ping Server</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400">Endpoint Status</span>
                <span className="flex items-center gap-1.5 font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{health ? 'Online & Healthy' : 'Checking...'}</span>
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400">Database Engine</span>
                <span className="font-semibold text-slate-200">SQLite (visionai.db)</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-slate-400">API Port</span>
                <span className="font-mono text-cyan-400">http://localhost:8000</span>
              </div>
            </div>
          </div>

          {/* Biometrics Threshold Config */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-cyan-400" />
              <span>Face Matching Strictness</span>
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold">
                  Default Similarity Threshold
                </span>
                <span className="font-mono font-bold text-cyan-400 text-sm">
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
                className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />

              <div className="flex justify-between text-[10px] text-slate-500">
                <span>More tolerant (40%)</span>
                <span>Balanced (65%)</span>
                <span>Strict (90%)</span>
              </div>

              <button
                onClick={handleSaveThreshold}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition shadow"
              >
                Save Preference
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Project Tech Stack & Model Specs */}
        <div className="lg:col-span-6 space-y-6">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-purple-400" />
              <span>College Project Tech Stack</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-indigo-400 font-bold block mb-1">Frontend</span>
                <span className="text-slate-300">React + TypeScript</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Vite, Tailwind CSS, Lucide</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-purple-400 font-bold block mb-1">Backend</span>
                <span className="text-slate-300">Python + FastAPI</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Uvicorn, REST Endpoints</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-cyan-400 font-bold block mb-1">Deep Learning</span>
                <span className="text-slate-300">ConvNeXt-Base</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Transfer Learning Backbone</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-emerald-400 font-bold block mb-1">Computer Vision</span>
                <span className="text-slate-300">OpenCV + NumPy</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Haar Cascades, 128-d Vectors</p>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-3 text-xs text-slate-400">
            <h4 className="font-bold text-white flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-slate-400" />
              <span>File Storage Layout</span>
            </h4>
            <ul className="space-y-1.5 list-disc list-inside">
              <li><strong className="text-slate-200">Registered Photos:</strong> <code className="font-mono text-cyan-300">backend/uploads/registered_faces/</code></li>
              <li><strong className="text-slate-200">Model Weights:</strong> <code className="font-mono text-indigo-300">backend/models_weights/convnext_base_model.keras</code></li>
              <li><strong className="text-slate-200">SQLite Database:</strong> <code className="font-mono text-purple-300">backend/database/visionai.db</code></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
