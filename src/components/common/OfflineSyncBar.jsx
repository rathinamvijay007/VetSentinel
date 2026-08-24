import React from 'react';
import { useOffline } from '../../context/OfflineContext';
import { Wifi, WifiOff, RefreshCw, AlertTriangle } from 'lucide-react';

export const OfflineSyncBar = () => {
  const { networkMode, pendingSyncCount, toggleNetworkMode } = useOffline();

  if (networkMode === 'ONLINE' && pendingSyncCount === 0) return null;

  return (
    <div
      className={`w-full py-2 px-4 flex items-center justify-between text-xs font-semibold ${
        networkMode === 'OFFLINE'
          ? 'bg-amber-600 text-white'
          : networkMode === 'POOR'
          ? 'bg-orange-600 text-white'
          : 'bg-emerald-700 text-white'
      }`}
    >
      <div className="flex items-center space-x-2">
        {networkMode === 'OFFLINE' ? (
          <WifiOff className="w-4 h-4 text-amber-200" />
        ) : networkMode === 'POOR' ? (
          <AlertTriangle className="w-4 h-4 text-orange-200" />
        ) : (
          <Wifi className="w-4 h-4 text-emerald-200" />
        )}
        <span>
          {networkMode === 'OFFLINE'
            ? '⚠️ OFFLINE MODE ACTIVE — Changes are saved locally and queued for auto-sync.'
            : networkMode === 'POOR'
            ? '⚡ LOW CONNECTIVITY DETECTED — Optimized lightweight mode enabled.'
            : `✓ Sync complete (${pendingSyncCount} pending)`}
        </span>
      </div>

      <div className="flex items-center space-x-3">
        {pendingSyncCount > 0 && (
          <span className="bg-black/30 px-2 py-0.5 rounded text-[11px]">
            {pendingSyncCount} Record(s) Pending Sync
          </span>
        )}
        <button
          onClick={() => toggleNetworkMode(networkMode === 'OFFLINE' ? 'ONLINE' : 'OFFLINE')}
          className="underline text-[11px] hover:text-white/80 transition-colors flex items-center space-x-1"
        >
          <RefreshCw className="w-3 h-3 inline mr-1" />
          {networkMode === 'OFFLINE' ? 'Simulate Reconnect' : 'Simulate Offline'}
        </button>
      </div>
    </div>
  );
};
