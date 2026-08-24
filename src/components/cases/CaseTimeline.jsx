import React from 'react';
import { Clock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export const CaseTimeline = ({ timeline }) => {
  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-200 p-5">
      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center space-x-1.5">
        <Clock className="w-4 h-4 text-emerald-800" />
        <span>Digital Case Audit Timeline</span>
      </h3>

      <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {(timeline || []).map((item, idx) => (
          <div key={idx} className="relative group">
            <div className="absolute -left-6 top-0.5 w-3.5 h-3.5 rounded-full bg-emerald-600 border-2 border-white ring-2 ring-emerald-100" />
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">{item.title}</span>
              <span className="text-[10px] text-slate-400 font-mono">{item.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
