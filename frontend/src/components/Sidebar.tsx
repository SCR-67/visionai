import React from 'react';
import {
  Home,
  LayoutDashboard,
  ScanEye,
  UserCheck,
  UserPlus,
  History,
  Cpu,
  Settings,
  Sparkles,
  ChevronRight,
  X,
} from 'lucide-react';

interface SidebarProps {
  currentRoute: string;
  navigate: (route: string) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  isDemoMode?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  navigate,
  mobileOpen,
  setMobileOpen,
  isDemoMode = true,
}) => {
  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analyze', label: 'Analyze Image', icon: ScanEye, badge: 'ConvNeXt' },
    { id: 'recognition', label: 'Face Recognition', icon: UserCheck },
    { id: 'register', label: 'Register Face', icon: UserPlus },
    { id: 'history', label: 'History', icon: History },
    { id: 'model', label: 'Model Info', icon: Cpu },
  ];

  const handleNav = (routeId: string) => {
    navigate(routeId);
    setMobileOpen(false);
  };

  const navContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        {/* Logo and Brand */}
        <div className="flex items-center justify-between pb-6 mb-4 border-b border-slate-800/80">
          <div
            onClick={() => handleNav('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 p-[1.5px] shadow-lg shadow-indigo-500/20 group-hover:shadow-cyan-500/30 transition-all duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-cyan-300">
                  VisionAI
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-700/50">
                  v1.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">ConvNeXt-Base AI</p>
            </div>
          </div>

          {/* Close button for mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
            Main Features
          </p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/90 to-purple-600/80 text-white shadow-lg shadow-indigo-500/20 border border-indigo-400/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700/50">
                    {item.badge}
                  </span>
                )}
                {isActive && !item.badge && (
                  <ChevronRight className="w-4 h-4 text-indigo-200/80" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom section: Settings & Status */}
      <div className="pt-4 border-t border-slate-800/80 space-y-3">
        {/* Model Status Indicator */}
        <div
          onClick={() => handleNav('model')}
          className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition cursor-pointer"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-medium text-slate-400">Model Engine</span>
            <span
              className={`w-2 h-2 rounded-full ${
                isDemoMode ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 shadow-emerald-400/50 shadow'
              }`}
            />
          </div>
          <p className="text-xs font-semibold text-slate-200 truncate">
            {isDemoMode ? 'Demo Mode (Standalone)' : 'ConvNeXt-Base (Trained)'}
          </p>
        </div>

        {/* Settings button */}
        <button
          onClick={() => handleNav('settings')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
            currentRoute === 'settings'
              ? 'bg-slate-800 text-white border border-slate-700'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-400 hover:text-cyan-400" />
          <span>Settings</span>
        </button>

        {/* Profile Card */}
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow">
            VA
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-200 truncate">College Project</p>
            <p className="text-[11px] text-slate-500 truncate">AI Computer Vision</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-r border-slate-800/80">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-950 border-r border-slate-800 z-50">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
