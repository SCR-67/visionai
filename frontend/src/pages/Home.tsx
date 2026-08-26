import React from 'react';
import {
  ScanEye,
  UserCheck,
  UserPlus,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';

interface HomeProps {
  navigate: (route: string) => void;
  isDemoMode?: boolean;
}

export const Home: React.FC<HomeProps> = ({ navigate, isDemoMode = true }) => {
  const featureCards = [
    {
      title: 'Image Detection',
      description: 'Classify visual authenticity (REAL vs FAKE) with advanced spatial frequency and artifact analysis.',
      icon: ScanEye,
      gradient: 'from-blue-500/20 to-indigo-500/20',
      border: 'hover:border-blue-500/50',
      iconColor: 'text-blue-400',
      action: () => navigate('analyze'),
    },
    {
      title: 'Face Detection',
      description: 'Locate multiple faces in high-resolution images with real-time multi-scale bounding box coordinates.',
      icon: Layers,
      gradient: 'from-cyan-500/20 to-teal-500/20',
      border: 'hover:border-cyan-500/50',
      iconColor: 'text-cyan-400',
      action: () => navigate('analyze'),
    },
    {
      title: 'Face Recognition',
      description: 'Extract 128-dimensional biometric embeddings and match against enrolled identities with high confidence.',
      icon: UserCheck,
      gradient: 'from-purple-500/20 to-pink-500/20',
      border: 'hover:border-purple-500/50',
      iconColor: 'text-purple-400',
      action: () => navigate('recognition'),
    },
    {
      title: 'Confidence Analysis',
      description: 'Granular mathematical certainty scoring with probability breakdowns, entropy ratios, and risk metrics.',
      icon: Activity,
      gradient: 'from-emerald-500/20 to-cyan-500/20',
      border: 'hover:border-emerald-500/50',
      iconColor: 'text-emerald-400',
      action: () => navigate('dashboard'),
    },
    {
      title: 'ConvNeXt-Base AI',
      description: 'Modernized 88.5M parameter pure convolutional vision backbone with 7x7 depthwise inverted bottlenecks.',
      icon: Cpu,
      gradient: 'from-indigo-500/20 to-purple-500/20',
      border: 'hover:border-indigo-500/50',
      iconColor: 'text-indigo-400',
      action: () => navigate('model'),
    },
  ];

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl glass-panel-glow p-8 sm:p-12 lg:p-16">
        {/* Background glow orb */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-gradient-to-tr from-cyan-500/15 via-blue-500/10 to-transparent blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-700 text-xs font-semibold text-cyan-300 shadow-md">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin-slow" />
            <span>ConvNeXt-Base Deep Learning Pipeline</span>
            {isDemoMode && (
              <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] border border-amber-500/40">
                Demo Ready
              </span>
            )}
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
              VisionAI
            </h1>
            <p className="text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-purple-200 to-cyan-300">
              AI-Powered Image Detection & Face Recognition
            </p>
          </div>

          {/* Description */}
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
            Analyze images using deep learning with <span className="text-white font-semibold">ConvNeXt-Base</span>, detect faces in real time, and identify registered people with high-precision biometric feature vectors.
          </p>

          {/* Action CTA Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              onClick={() => navigate('analyze')}
              className="glow-btn flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-white text-sm sm:text-base shadow-xl"
            >
              <ScanEye className="w-5 h-5" />
              <span>Analyze Image</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('recognition')}
              className="glow-btn-cyan flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-white text-sm sm:text-base shadow-xl"
            >
              <UserCheck className="w-5 h-5" />
              <span>Face Recognition</span>
            </button>

            <button
              onClick={() => navigate('register')}
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-700 transition"
            >
              <UserPlus className="w-4 h-4 text-purple-400" />
              <span>Register Face</span>
            </button>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Core Capabilities
            </h2>
            <p className="text-sm text-slate-400">
              Integrated vision modules powered by modern deep learning architectures
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featureCards.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <div
                key={index}
                onClick={feat.action}
                className={`glass-panel group relative overflow-hidden rounded-2xl border border-slate-800 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl cursor-pointer ${feat.border}`}
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.gradient} border border-slate-700/80 flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}
                >
                  <Icon className={`w-6 h-6 ${feat.iconColor}`} />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors mb-2">
                  {feat.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {feat.description}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-1.5 text-xs font-semibold text-slate-400 group-hover:text-cyan-400 transition-colors">
                  <span>Launch Tool</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}

          {/* Quick Dashboard shortcut card */}
          <div
            onClick={() => navigate('dashboard')}
            className="glass-panel group relative overflow-hidden rounded-2xl border border-slate-800 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-emerald-500/50 cursor-pointer bg-gradient-to-br from-slate-900/90 to-indigo-950/40"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
              <BarChart3 className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors mb-2">
              Live Analytics & History
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Explore aggregate detection history, confidence distribution histograms, and real-time database logs.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-1.5 text-xs font-semibold text-slate-400 group-hover:text-emerald-400 transition-colors">
              <span>View Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Highlights & Workflow Summary */}
      <section className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <span>VisionAI Processing Pipeline</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              End-to-end flow from image upload to ConvNeXt feature extraction and facial identity resolution
            </p>
          </div>
          <button
            onClick={() => navigate('model')}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Architecture Specs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs">
              <span className="w-5 h-5 rounded-full bg-indigo-950 border border-indigo-700 flex items-center justify-center text-[10px]">1</span>
              <span>Input & Normalization</span>
            </div>
            <p className="text-xs text-slate-400">
              Input image is loaded via PIL, sanitized, normalized to 224x224 RGB tensors with Bicubic interpolation.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-purple-400 font-bold text-xs">
              <span className="w-5 h-5 rounded-full bg-purple-950 border border-purple-700 flex items-center justify-center text-[10px]">2</span>
              <span>ConvNeXt-Base Backbone</span>
            </div>
            <p className="text-xs text-slate-400">
              7x7 depthwise convolutions and 4x inverted bottleneck stages extract high-dimensional semantic representations.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
              <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-700 flex items-center justify-center text-[10px]">3</span>
              <span>Classification & Biometrics</span>
            </div>
            <p className="text-xs text-slate-400">
              Softmax outputs REAL/FAKE class probabilities alongside 128-d cosine distance face recognition matching.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
