import React from 'react';
import { Menu, Zap, ShieldCheck, AlertCircle, ScanEye } from 'lucide-react';

interface NavbarProps {
  currentRoute: string;
  setMobileOpen: (open: boolean) => void;
  navigate: (route: string) => void;
  isDemoMode?: boolean;
  backendOnline?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  setMobileOpen,
  navigate,
  isDemoMode = true,
  backendOnline = true,
}) => {
  const getPageMeta = (route: string) => {
    switch (route) {
      case 'home':
        return { title: 'VisionAI Platform', subtitle: 'AI-Powered Image Detection & Face Recognition' };
      case 'dashboard':
        return { title: 'Analytics Dashboard', subtitle: 'Performance metrics, real vs fake distribution & analysis logs' };
      case 'analyze':
        return { title: 'ConvNeXt-Base Image Analyzer', subtitle: 'Deep learning classification & face detection overlay' };
      case 'recognition':
        return { title: 'Face Recognition System', subtitle: 'Identify registered individuals using deep facial feature matching' };
      case 'register':
        return { title: 'Register Identity', subtitle: 'Enroll face embeddings into the biometric database' };
      case 'history':
        return { title: 'Analysis History', subtitle: 'Log of recent classifications and recognition queries' };
      case 'model':
        return { title: 'Model Architecture & Weights', subtitle: 'ConvNeXt-Base specifications and transfer learning details' };
      case 'settings':
        return { title: 'System Settings', subtitle: 'Configure thresholds, model weights path & connectivity' };
      default:
        return { title: 'VisionAI', subtitle: 'AI Computer Vision Suite' };
    }
  };

  const meta = getPageMeta(currentRoute);

  return (
    <header className="sticky top-0 z-20 h-16 lg:h-20 bg-slate-950/70 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 flex items-center justify-between">
      {/* Left Title & Mobile Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div>
          <h1 className="text-base lg:text-xl font-bold text-white tracking-tight flex items-center gap-2">
            {meta.title}
          </h1>
          <p className="hidden sm:block text-xs text-slate-400 font-normal">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right Badges & Quick Action */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Backend Online Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs">
          <span
            className={`w-2 h-2 rounded-full ${
              backendOnline ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-rose-500 animate-ping'
            }`}
          />
          <span className="text-slate-300 font-medium">
            {backendOnline ? 'API Connected' : 'Connecting API...'}
          </span>
        </div>

        {/* Demo Mode / Active Model Badge */}
        <div
          onClick={() => navigate('model')}
          className={`cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            isDemoMode
              ? 'bg-amber-950/60 text-amber-300 border-amber-500/40 hover:bg-amber-900/60'
              : 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/60'
          }`}
          title={isDemoMode ? "Click to view model weight installation instructions" : "Trained ConvNeXt-Base model active"}
        >
          {isDemoMode ? (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Demo Mode</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">ConvNeXt-Base Active</span>
            </>
          )}
        </div>

        {/* Quick Action Button */}
        {currentRoute !== 'analyze' && (
          <button
            onClick={() => navigate('analyze')}
            className="glow-btn flex items-center gap-2 px-3.5 py-1.5 lg:py-2 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-lg"
          >
            <ScanEye className="w-4 h-4" />
            <span className="hidden sm:inline">Analyze</span>
          </button>
        )}
      </div>
    </header>
  );
};
