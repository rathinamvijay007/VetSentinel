import React from 'react';
import { ShieldAlert, ArrowRight } from 'lucide-react';

export const EmergencyBanner = ({ onViewCases }) => {
  return (
    <div className="bg-[#ba1a1a] text-white rounded-2xl p-5 shadow-lg border border-red-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-transform hover:scale-[1.005]">
      <div className="flex items-start md:items-center gap-4">
        <div className="p-3 bg-white/10 rounded-2xl shrink-0 animate-soft-pulse">
          <ShieldAlert className="w-8 h-8 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 bg-yellow-300 rounded-full animate-ping"></span>
            <h2 className="font-extrabold text-lg md:text-xl tracking-tight">
              🚨 3 HIGH-PRIORITY CASES NEED ATTENTION
            </h2>
          </div>
          <p className="text-sm text-red-100 mt-1 font-medium">
            Immediate triage required for suspected infectious outbreaks across Maharashtra.
          </p>
        </div>
      </div>

      <button
        onClick={onViewCases}
        className="w-full md:w-auto bg-white text-[#ba1a1a] hover:bg-red-50 font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer active:scale-95"
      >
        <span>View Cases</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};
