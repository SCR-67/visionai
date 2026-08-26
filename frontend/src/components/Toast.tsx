import React from 'react';
import { useNotification } from '../context/NotificationContext';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { notifications, removeToast } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-3 max-w-sm w-full pointer-events-none">
      {notifications.map((toast) => {
        let icon = <Info className="w-5 h-5 text-cyan-400" />;
        let borderStyle = 'border-cyan-500/40 shadow-cyan-500/20';
        let bgStyle = 'bg-slate-900/90 text-cyan-200';

        if (toast.type === 'success') {
          icon = <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
          borderStyle = 'border-emerald-500/40 shadow-emerald-500/20';
          bgStyle = 'bg-slate-900/90 text-emerald-200';
        } else if (toast.type === 'error') {
          icon = <AlertCircle className="w-5 h-5 text-rose-400" />;
          borderStyle = 'border-rose-500/40 shadow-rose-500/20';
          bgStyle = 'bg-slate-900/90 text-rose-200';
        } else if (toast.type === 'warning') {
          icon = <AlertTriangle className="w-5 h-5 text-amber-400" />;
          borderStyle = 'border-amber-500/40 shadow-amber-500/20';
          bgStyle = 'bg-slate-900/90 text-amber-200';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start p-4 rounded-xl border backdrop-blur-xl shadow-lg transition-all duration-300 transform translate-y-0 ${borderStyle} ${bgStyle}`}
          >
            <div className="flex-shrink-0 mr-3 mt-0.5">{icon}</div>
            <div className="flex-1 text-sm mr-2">
              {toast.title && <p className="font-semibold text-white mb-0.5">{toast.title}</p>}
              <p className="text-slate-300 leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
