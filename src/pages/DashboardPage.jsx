import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  Users,
  FolderOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { SeverityBadge } from '../components/cases/SeverityBadge';
import { caseService } from '../services/caseService';
import { useAuth } from '../context/AuthContext';

export const DashboardPage = ({ setActivePage, setSelectedCaseId }) => {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [timeFilter, setTimeFilter] = useState('7 days');

  const trendData = {
    '7 days': [
      { label: 'Mon', value: 4 }, { label: 'Tue', value: 7 }, { label: 'Wed', value: 5 },
      { label: 'Thu', value: 12 }, { label: 'Fri', value: 9 }, { label: 'Sat', value: 14 }, { label: 'Sun', value: 8 },
    ],
    '30 days': [
      { label: 'W1', value: 18 }, { label: 'W2', value: 24 }, { label: 'W3', value: 16 }, { label: 'W4', value: 29 },
    ],
    '1 year': [
      { label: 'Jan', value: 32 }, { label: 'Mar', value: 45 }, { label: 'May', value: 38 },
      { label: 'Jul', value: 56 }, { label: 'Sep', value: 41 }, { label: 'Nov', value: 49 },
    ],
  };
  const activeTrend = trendData[timeFilter];
  const maxTrendValue = Math.max(...activeTrend.map((point) => point.value));
  const chartWidth = 520;
  const chartHeight = 150;
  const chartPadding = { top: 12, right: 12, bottom: 28, left: 28 };
  const plotWidth = chartWidth - chartPadding.left - chartPadding.right;
  const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom;
  const trendPoints = activeTrend.map((point, index) => ({
    ...point,
    x: chartPadding.left + (index / Math.max(activeTrend.length - 1, 1)) * plotWidth,
    y: chartPadding.top + plotHeight - (point.value / maxTrendValue) * plotHeight,
  }));
  const trendPolyline = trendPoints.map((point) => `${point.x},${point.y}`).join(' ');

  useEffect(() => {
    caseService.getCases().then(setCases);
  }, []);

  const criticalCases = cases.filter((c) => c.severity === 'CRITICAL');
  const assignedCases = cases.filter((c) => c.status === 'ASSIGNED');
  const pendingCases = cases.filter((c) => c.status === 'ASSIGNED' || c.status === 'TRIAGE');
  const displayName = (user?.name || 'Dr. Arun').replace(/^(dr\.?\s+)/i, '');
  const currentDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-7">
      {/* Header Greeting */}
      <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,24,20,.04)] border border-[#dfe7df] p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.16em] font-bold text-emerald-700 mb-2">{currentDate}</p>
          <h1 className="text-[2rem] leading-none font-[family-name:var(--font-display)] font-semibold text-[#17211b] tracking-tight">
            {greeting}, Dr. {displayName}.
          </h1>
          <p className="text-sm text-slate-500 mt-3 leading-relaxed">
            Monitor livestock health, analyze AI preliminary triages, and respond to veterinary emergencies.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActivePage('cases')}
            className="px-4 py-2.5 bg-[#123525] hover:bg-[#1e4a34] text-white text-xs font-bold rounded-xl shadow-sm flex items-center space-x-2 transition-all"
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>VIEW ALL CASES ({cases.length})</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Total Cases', val: cases.length, color: 'border-slate-300 text-slate-900' },
          { label: 'Critical Cases', val: criticalCases.length, color: 'border-red-500 bg-red-50 text-red-700 font-black' },
          { label: 'Assigned Cases', val: assignedCases.length, color: 'border-emerald-500 text-emerald-900' },
          { label: 'Pending Cases', val: pendingCases.length, color: 'border-amber-500 text-amber-800' },
          { label: 'Active Treatments', val: 6, color: 'border-blue-500 text-blue-900' },
          { label: 'Resolved Cases', val: 24, color: 'border-teal-500 text-teal-800' },
          { label: 'Today Visits', val: 4, color: 'border-purple-500 text-purple-900' },
          { label: 'Follow-ups Due', val: 3, color: 'border-orange-500 text-orange-800' },
        ].map((kpi, idx) => (
          <div key={idx} className={`p-3.5 bg-white rounded-xl border ${kpi.color} shadow-[0_1px_2px_rgba(16,24,20,.03)] text-center`}>
            <div className="text-[10px] text-slate-500 uppercase tracking-wide font-bold truncate">{kpi.label}</div>
            <div className="text-2xl leading-none font-bold mt-2">{kpi.val}</div>
          </div>
        ))}
      </div>

      {/* Main Grid: Urgent Critical Case Widget + Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Urgent Critical Cases Banner Widget (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Clean Emergency Task Notifications Section */}
          <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,24,20,.04)] border border-[#dfe7df] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h2 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                  Emergency Triage Notifications
                </h2>
              </div>
              <span className="text-[10px] bg-red-100 text-red-800 px-2 py-0.5 rounded font-bold">
                {criticalCases.length} Critical Task(s)
              </span>
            </div>

            {criticalCases.length > 0 ? (
              <div className="space-y-3">
                {criticalCases.map((c) => (
                  <div key={c.id} className="relative group">
                    <div className="p-3.5 bg-red-50/70 hover:bg-red-100/80 border border-red-200 rounded-xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start space-x-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse mt-1 shrink-0" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-black text-xs text-red-950">
                              CASE #{c.caseNumber} • {c.suspectedDisease}
                            </span>
                            <span className="text-[10px] bg-red-200 text-red-900 font-extrabold px-2 py-0.5 rounded">
                              {c.patient?.species || 'Livestock'} ({c.patient?.breed || 'Local'})
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">
                            Farmer: <strong>{c.farmer.name}</strong> ({c.farmer.farmName}, {c.farmer.village}) • {c.distanceKm} km away
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                        <span className="text-[10px] text-slate-500 font-medium hidden md:inline">
                          Hover for AI Report ℹ️
                        </span>
                        <button
                          onClick={() => {
                            setSelectedCaseId(c.id);
                            setActivePage('cases');
                          }}
                          className="px-3.5 py-1.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-lg shadow-xs flex items-center space-x-1 transition-all"
                        >
                          <span>OPEN CASE</span>
                          <ArrowRight className="w-3.5 h-3.5 text-emerald-300" />
                        </button>
                      </div>
                    </div>

                    {/* AI Report Hover Popover */}
                    <div className="absolute left-0 right-0 top-full mt-2 z-50 hidden group-hover:block animate-in fade-in slide-in-from-top-1 duration-150 pointer-events-none">
                      <div className="bg-[#012d1d] text-white rounded-xl p-4 shadow-2xl border border-emerald-600 space-y-2">
                        <div className="flex items-center justify-between border-b border-emerald-800 pb-2">
                          <span className="text-xs font-bold text-emerald-300 flex items-center space-x-1">
                            <span>🤖 AI Preliminary Assessment:</span>
                            <span className="text-white font-extrabold">{c.suspectedDisease}</span>
                          </span>
                          <span className="bg-emerald-400 text-[#012d1d] text-[10px] font-black px-2 py-0.5 rounded-full">
                            Confidence: {c.aiAssessment?.confidence || '92%'}
                          </span>
                        </div>
                        <div className="text-xs space-y-1 text-emerald-100">
                          <div>
                            <strong className="text-emerald-300">Urgency Level:</strong>{' '}
                            <span className="text-red-300 font-bold uppercase">{c.aiAssessment?.recommendedUrgency || 'CRITICAL'}</span>
                          </div>
                          <div>
                            <strong className="text-emerald-300">Symptoms:</strong>{' '}
                            <span>{c.symptoms ? c.symptoms.join(', ') : 'High Fever, Nodules'}</span>
                          </div>
                          <div>
                            <strong className="text-emerald-300">AI Action Plan:</strong>{' '}
                            <span>{c.aiAssessment?.recommendedAction}</span>
                          </div>
                        </div>
                        <div className="text-[9px] text-emerald-400/70 pt-1 border-t border-emerald-900 italic">
                          ℹ️ Hover tooltip active — click "OPEN CASE" for complete triage dossier.
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No emergency triage notifications pending.</p>
            )}
          </div>

          {/* Case Trend Chart & Disease Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Trend Chart Mock */}
            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,24,20,.04)] border border-[#dfe7df] p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-800" />
                  <span>Disease Cases Trend</span>
                </h3>
                <div className="flex items-center space-x-1 text-[11px]">
                  {['7 days', '30 days', '1 year'].map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeFilter(tf)}
                      className={`px-2 py-0.5 rounded font-semibold transition-colors ${
                        timeFilter === tf ? 'bg-emerald-800 text-white' : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-40 bg-slate-50 rounded-xl border border-slate-100 p-2">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full h-full"
                  role="img"
                  aria-label={`Disease cases trend for ${timeFilter}: ${activeTrend.map((point) => `${point.label} ${point.value} cases`).join(', ')}`}
                >
                  {[0, 0.5, 1].map((ratio) => {
                    const y = chartPadding.top + plotHeight * ratio;
                    const value = Math.round(maxTrendValue * (1 - ratio));
                    return (
                      <g key={ratio}>
                        <line x1={chartPadding.left} x2={chartWidth - chartPadding.right} y1={y} y2={y} stroke="#dbe5df" strokeDasharray="3 4" />
                        <text x={chartPadding.left - 7} y={y + 3} textAnchor="end" fontSize="9" fill="#94a3b8">{value}</text>
                      </g>
                    );
                  })}
                  <polyline points={trendPolyline} fill="none" stroke="#012d1d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {trendPoints.map((point) => (
                    <g key={point.label} className="group">
                      <circle cx={point.x} cy={point.y} r="8" fill="transparent" />
                      <circle cx={point.x} cy={point.y} r="4" fill="#10b981" stroke="#012d1d" strokeWidth="2" />
                      <text x={point.x} y={chartHeight - 8} textAnchor="middle" fontSize="9" fontWeight="600" fill="#94a3b8">{point.label}</text>
                      <title>{`${point.label}: ${point.value} cases`}</title>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* Disease Distribution Pie/Bar Mock */}
            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,24,20,.04)] border border-[#dfe7df] p-5">
              <h3 className="text-xs font-bold text-slate-900 mb-3 flex items-center space-x-1.5">
                <Activity className="w-4 h-4 text-emerald-800" />
                <span>Disease Distribution</span>
              </h3>
              <div className="space-y-2 text-xs">
                {[
                  { name: 'Lumpy Skin Disease', pct: '45%', color: 'bg-red-600' },
                  { name: 'Foot & Mouth Disease (FMD)', pct: '25%', color: 'bg-amber-500' },
                  { name: 'Clinical Mastitis', pct: '15%', color: 'bg-emerald-600' },
                  { name: 'Respiratory Pneumonia', pct: '10%', color: 'bg-blue-600' },
                  { name: 'Other Infections', pct: '5%', color: 'bg-slate-400' },
                ].map((d, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                      <span>{d.name}</span>
                      <span>{d.pct}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${d.color}`} style={{ width: d.pct }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Today's Schedule */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,24,20,.04)] border border-[#dfe7df] p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-emerald-800" />
                <h3 className="font-bold text-xs text-slate-900 uppercase">Today's Schedule</h3>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                24 Aug 2026
              </span>
            </div>

            <div className="space-y-3">
              {[
                { time: '08:00 AM', title: 'Routine Ring Vaccination', farm: 'Singh Organic Dairy', type: 'Vaccination', status: 'Completed' },
                { time: '10:30 AM', title: 'Emergency Triage Case #1023', farm: 'Kumar Farm', type: 'Emergency', status: 'Urgent' },
                { time: '02:00 PM', title: 'Post-Surgery Follow-up', farm: 'Patel Livestock Farm', type: 'Follow-up', status: 'Scheduled' },
                { time: '04:30 PM', title: 'District Co-op Farm Inspection', farm: 'Devi Dairy Co-op', type: 'Inspection', status: 'Scheduled' },
              ].map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100/80 transition-colors">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-extrabold text-[#012d1d]">{item.time}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.status === 'Urgent' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`}>
                      {item.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
                  <p className="text-[11px] text-slate-500">{item.farm}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
