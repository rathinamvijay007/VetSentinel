import React from 'react';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => {
        let bgColor = 'bg-[#012d1d] text-white border-[#1b4332]';
        let Icon = Info;

        if (toast.type === 'success') {
          bgColor = 'bg-[#1b4332] text-white border-green-500/30';
          Icon = CheckCircle2;
        } else if (toast.type === 'error' || toast.type === 'emergency') {
          bgColor = 'bg-[#ba1a1a] text-white border-red-400/40';
          Icon = XCircle;
        } else if (toast.type === 'warning') {
          bgColor = 'bg-amber-800 text-white border-amber-600/40';
          Icon = AlertTriangle;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-xl border ${bgColor} transition-all duration-300 transform translate-y-0 animate-bounce-once`}
          >
            <div className="flex items-center gap-3">
              <Icon className="w-5 h-5 shrink-0" />
              <p className="text-sm font-medium leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 rounded-full hover:bg-white/20 transition-colors ml-2"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
