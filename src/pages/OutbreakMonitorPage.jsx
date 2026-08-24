import React, { useState } from 'react';
import { Flame, AlertTriangle, Shield, MapPin, FileText, Send, ArrowRight } from 'lucide-react';
import { mockOutbreaks } from '../data/mockData';
import { ReportModal } from '../components/reports/ReportModal';
import { useToast } from '../context/ToastContext';

export const OutbreakMonitorPage = () => {
  const [showReportModal, setShowReportModal] = useState(false);
  const { addToast } = useToast();

  const handleNotifyAuthorities = (district) => {
    addToast(`🚨 State Animal Husbandry Command Center notified of Outbreak Cluster in ${district}!`, 'warning');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Livestock Disease Outbreak & Epidemic Monitor
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Automated cluster detection engine for early epidemic containment and state escalation.
          </p>
        </div>
        <button
          onClick={() => setShowReportModal(true)}
          className="px-4 py-2.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2 transition-all"
        >
          <FileText className="w-4 h-4 text-emerald-400" />
          <span>GENERATE GOVERNMENT REPORT</span>
        </button>
      </div>

      {/* Primary Outbreak Alert Banner (Demo Scenario 3) */}
      <div className="bg-red-600 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden border border-red-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-red-400/40 pb-4 mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-950/60 rounded-xl border border-red-400/40 text-yellow-300 animate-bounce">
              <Flame className="w-7 h-7" />
            </div>
            <div>
              <span className="bg-yellow-400 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded uppercase">
                🚨 POSSIBLE OUTBREAK DETECTED
              </span>
              <h2 className="text-2xl font-black tracking-tight mt-1">Lumpy Skin Disease Cluster — Nashik, Maharashtra</h2>
            </div>
          </div>
          <button
            onClick={() => handleNotifyAuthorities('Nashik, Maharashtra')}
            className="px-5 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center space-x-2 transition-all"
          >
            <Send className="w-4 h-4" />
            <span>NOTIFY STATE AUTHORITIES</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-red-950/60 p-3 rounded-xl border border-red-400/30">
            <span className="text-red-200 block text-[11px]">Active Cases:</span>
            <span className="text-2xl font-black text-white">18 Cases</span>
          </div>
          <div className="bg-red-950/60 p-3 rounded-xl border border-red-400/30">
            <span className="text-red-200 block text-[11px]">Affected Farms:</span>
            <span className="text-2xl font-black text-white">12 Farms</span>
          </div>
          <div className="bg-red-950/60 p-3 rounded-xl border border-red-400/30">
            <span className="text-red-200 block text-[11px]">Critical Patients:</span>
            <span className="text-2xl font-black text-yellow-300">5 Critical</span>
          </div>
          <div className="bg-red-950/60 p-3 rounded-xl border border-red-400/30">
            <span className="text-red-200 block text-[11px]">Epidemic Trend:</span>
            <span className="text-2xl font-black text-red-200">Increasing</span>
          </div>
        </div>
      </div>

      {/* Outbreak Hotspot Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mockOutbreaks.map((ob) => (
          <div key={ob.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{ob.district}</span>
                <h3 className="font-bold text-sm text-slate-900">{ob.disease}</h3>
              </div>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold ${ob.severity === 'CRITICAL' ? 'bg-red-600 text-white' : 'bg-amber-500 text-slate-950'}`}>
                {ob.severity}
              </span>
            </div>

            <div className="space-y-1 text-xs text-slate-600">
              <div>Cluster Center: <strong>{ob.clusterCenter}</strong></div>
              <div>Detected: <strong>{ob.detectedAt}</strong></div>
              <div>Trend: <strong className="text-red-600">{ob.trend}</strong></div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={() => setShowReportModal(true)}
                className="flex-1 py-2 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1 transition-all"
              >
                <span>EXPORT OUTBREAK DOSSIER</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <ReportModal isOpen={showReportModal} onClose={() => setShowReportModal(false)} />
    </div>
  );
};
