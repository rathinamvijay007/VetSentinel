import React, { useState } from 'react';
import { BarChart3, TrendingUp, Activity, PieChart } from 'lucide-react';
import { ReportModal } from '../components/reports/ReportModal';

export const AnalyticsPage = () => {
  const [showReportModal, setShowReportModal] = useState(false);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Veterinary Epidemiology Analytics</h1>
          <p className="text-xs text-slate-500 mt-1">
            Recovery rates, treatment outcomes, monthly emergency response performance, and district metrics.
          </p>
        </div>
        <button
          onClick={() => setShowReportModal(true)}
          className="px-4 py-2.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2 transition-all"
        >
          <span>EXPORT ANALYTICS REPORT</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
          <span className="text-xs font-bold text-slate-500 block uppercase">Overall Recovery Rate</span>
          <span className="text-3xl font-black text-emerald-600 mt-1 block">94.2%</span>
          <span className="text-[11px] text-slate-400 font-semibold mt-1 block">+2.1% from last month</span>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
          <span className="text-xs font-bold text-slate-500 block uppercase">Average Response Time</span>
          <span className="text-3xl font-black text-[#012d1d] mt-1 block">14.8 mins</span>
          <span className="text-[11px] text-slate-400 font-semibold mt-1 block">Target: &lt; 20 mins</span>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
          <span className="text-xs font-bold text-slate-500 block uppercase">AI Triage Accuracy</span>
          <span className="text-3xl font-black text-blue-600 mt-1 block">91.8%</span>
          <span className="text-[11px] text-slate-400 font-semibold mt-1 block">Based on 120 verified cases</span>
        </div>
      </div>

      <ReportModal isOpen={showReportModal} onClose={() => setShowReportModal(false)} />
    </div>
  );
};
