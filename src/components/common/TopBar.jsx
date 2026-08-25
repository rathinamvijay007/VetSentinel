import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOffline } from '../../context/OfflineContext';
import {
  Search,
  Bell,
  AlertTriangle,
  User,
  Wifi,
  WifiOff,
  ShieldCheck,
  ChevronDown,
  LogOut,
  Sliders,
} from 'lucide-react';
import { mockNotifications } from '../../data/mockData';

export const TopBar = ({ onSearch, activePage, setActivePage }) => {
  const { user, updateStatus, logout } = useAuth();
  const { networkMode, toggleNetworkMode } = useOffline();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = mockNotifications.filter((n) => !n.isRead).length;

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (onSearch) onSearch(e.target.value);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return { label: '● Active Duty', class: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'BUSY':
        return { label: '● Busy (In Treatment)', class: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'EMERGENCY_ONLY':
        return { label: '🔴 Emergency Only', class: 'bg-red-100 text-red-800 border-red-300' };
      case 'ON_LEAVE':
        return { label: '⚪ On Leave', class: 'bg-slate-100 text-slate-700 border-slate-300' };
      default:
        return { label: '● Active Duty', class: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    }
  };

  const currentStatus = getStatusBadge(user?.availabilityStatus);

  return (
    <header className="site-topbar sticky top-0 z-40 bg-white text-slate-800 border-b border-slate-200 shadow-[0_1px_3px_rgba(15,23,42,.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Search & Global Triage */}
        <div className="flex-1 max-w-lg flex items-center gap-3">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search farmer, case #, tag ID, or disease..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-300/70 transition-all"
            />
          </div>
        </div>

        {/* Right Controls: Connectivity, Alerts, Status & Profile */}
        <div className="flex items-center space-x-3">
          {/* Network Mode Switcher */}
          <button
            onClick={() =>
              toggleNetworkMode(
                networkMode === 'ONLINE' ? 'POOR' : networkMode === 'POOR' ? 'OFFLINE' : 'ONLINE'
              )
            }
            title="Click to toggle Network Connectivity Mode"
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center space-x-1.5 transition-all ${
              networkMode === 'ONLINE'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : networkMode === 'POOR'
                ? 'bg-amber-50 border-amber-200 text-amber-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {networkMode === 'OFFLINE' ? (
              <WifiOff className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            ) : (
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span className="hidden md:inline">{networkMode}</span>
          </button>

          {/* Emergency Alert Quick Jump */}
          <button
            onClick={() => setActivePage('cases')}
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 bg-[#b62b2b] hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>CRITICAL CASE #1023</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 relative transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white" />
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="p-3 bg-[#012d1d] text-white flex items-center justify-between">
                  <span className="text-xs font-bold">Emergency Alerts & Notifications</span>
                  <span className="text-[10px] bg-red-600 px-2 py-0.5 rounded-full font-bold">
                    {unreadCount} Unread
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {mockNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        setShowNotifs(false);
                        setActivePage('notifications');
                      }}
                      className="p-3 hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <div className="text-xs font-bold text-slate-900">{notif.title}</div>
                      <div className="text-xs text-slate-600 mt-1">{notif.message}</div>
                      <div className="text-[10px] text-slate-400 mt-1">{notif.time}</div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => {
                    setShowNotifs(false);
                    setActivePage('notifications');
                  }}
                  className="w-full py-2 bg-slate-50 text-center text-xs font-semibold text-emerald-800 hover:bg-slate-100 transition-colors border-t border-slate-200"
                >
                  View All Notifications
                </button>
              </div>
            )}
          </div>

          {/* Vet Availability Status Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border flex items-center space-x-1.5 transition-colors ${currentStatus.class}`}
            >
              <span>{currentStatus.label}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {showStatusMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-1 z-50">
                <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                  Set Availability Status
                </div>
                {[
                  { key: 'AVAILABLE', label: '● Active Duty' },
                  { key: 'BUSY', label: '● Busy (In Treatment)' },
                  { key: 'EMERGENCY_ONLY', label: '🔴 Emergency Only' },
                  { key: 'ON_LEAVE', label: '⚪ On Leave' },
                ].map((st) => (
                  <button
                    key={st.key}
                    onClick={() => {
                      updateStatus(st.key);
                      setShowStatusMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 font-medium text-slate-700 transition-colors"
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Profile Quick Access */}
          <button
            onClick={() => setActivePage('profile')}
            className="flex items-center space-x-2 pl-2 border-l border-slate-200"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center font-bold text-xs text-emerald-800">
              {user?.name
                ? user.name
                    .replace(/^(dr\.|dr|mr\.|mr|ms\.|ms)\s+/i, '')
                    .split(' ')
                    .filter(Boolean)
                    .map((n) => n[0])
                    .join('')
                    .substring(0, 2)
                    .toUpperCase()
                : 'AK'}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
