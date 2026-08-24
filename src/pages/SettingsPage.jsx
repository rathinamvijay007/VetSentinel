import React from 'react';
import { Settings, Wifi, Database, Shield, RefreshCw } from 'lucide-react';
import { useOffline } from '../context/OfflineContext';
import { useToast } from '../context/ToastContext';

export const SettingsPage = () => {
  const { networkMode, toggleNetworkMode, pendingSyncCount } = useOffline();
  const { addToast } = useToast();

  const handleResetCache = () => {
    localStorage.clear();
    addToast('Local state cache cleared. Reloading mock data...', 'info');
    setTimeout(() => window.location.reload(), 1000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-xl font-black text-slate-900 tracking-tight">Application Settings & Sync Manager</h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure offline data persistence, low-bandwidth mode, and state synchronization.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            Connectivity & Offline Sync Controls
          </h3>
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <span className="font-bold text-xs text-slate-900">Current Network Mode:</span>
              <p className="text-[11px] text-slate-500">Toggle offline status to simulate low/no internet rural triage.</p>
            </div>
            <div className="flex items-center space-x-2">
              {['ONLINE', 'POOR', 'OFFLINE'].map((m) => (
                <button
                  key={m}
                  onClick={() => toggleNetworkMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    networkMode === m
                      ? 'bg-[#012d1d] text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            Google Maps API Integration
          </h3>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-xs text-slate-900">Google Maps API Key:</span>
                <p className="text-[11px] text-slate-500">Provide VITE_GOOGLE_MAPS_API_KEY for native 3D Satellite & Vector tiles.</p>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded font-bold">
                SDK LOADER READY
              </span>
            </div>
            <input
              type="password"
              placeholder="AIzaSy..."
              className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg font-mono"
            />
          </div>
        </div>
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <span className="font-bold text-xs text-slate-900">Reset Local Storage Cache:</span>
              <p className="text-[11px] text-slate-500">Restores all 25 disease cases, 20 farmers, and 30 animals to initial state.</p>
            </div>
            <button
              onClick={handleResetCache}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-sm flex items-center space-x-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>RESET DEMO DATA</span>
            </button>
          </div>
        </div>
      </div>
  );
};
