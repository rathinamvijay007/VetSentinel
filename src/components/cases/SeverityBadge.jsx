import React from 'react';
import { AlertTriangle, AlertCircle, Info, ShieldAlert } from 'lucide-react';

export const SeverityBadge = ({ severity }) => {
  const sev = (severity || 'MEDIUM').toUpperCase();

  switch (sev) {
    case 'CRITICAL':
    case 'DANGER':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#ba1a1a] text-white text-xs font-black rounded-md border border-red-700 shadow-sm animate-pulse">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>🔴 DANGER — CRITICAL</span>
        </span>
      );
    case 'HIGH':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-500 text-slate-950 text-xs font-bold rounded-md">
          <AlertTriangle className="w-3.5 h-3.5 text-slate-950" />
          <span>ORANGE — HIGH</span>
        </span>
      );
    case 'MEDIUM':
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-yellow-400 text-yellow-950 text-xs font-semibold rounded-md">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>YELLOW — MEDIUM</span>
        </span>
      );
    case 'LOW':
    default:
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-medium rounded-md border border-emerald-300">
          <Info className="w-3.5 h-3.5" />
          <span>GREEN — LOW</span>
        </span>
      );
  }
};
