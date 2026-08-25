import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  AlertTriangle,
  FileText,
  Users,
  FolderOpen,
  Activity,
  MapPin,
  Flame,
  Calendar,
  ClipboardList,
  Syringe,
  Package,
  BarChart3,
  Bell,
  User,
  Settings,
  LogOut,
  Shield,
  Stethoscope,
} from 'lucide-react';

export const Sidebar = ({ activePage, setActivePage }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'cases', label: 'Disease Cases', icon: Activity, badge: '3 Active' },
    { id: 'critical', label: 'Critical Cases', icon: AlertTriangle, badge: '🔴 1' },
    { id: 'farmers', label: 'Farmer Records', icon: Users },
    { id: 'animals', label: 'Animal Records', icon: FolderOpen },
    { id: 'diseases', label: 'Disease Expertise', icon: Stethoscope },
    { id: 'map', label: 'Live Map', icon: MapPin },
    { id: 'outbreaks', label: 'Outbreak Monitor', icon: Flame, badge: 'Alert' },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'treatments', label: 'Treatment Records', icon: ClipboardList },
    { id: 'vaccinations', label: 'Vaccinations', icon: Syringe },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: '3' },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-slate-200 text-slate-600 min-h-screen">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-100 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-sm">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-slate-900 tracking-tight">VetSentinel</h1>
          <p className="text-[10px] text-slate-500 font-medium">Disease surveillance</p>
        </div>
      </div>

      {/* Vet Profile Card */}
      <div className="p-3 mx-3 my-3 bg-emerald-50 rounded-xl border border-emerald-100">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs border border-emerald-200">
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
          <div className="flex-1 min-w-0">
            <h2 className="text-xs font-bold text-slate-900 truncate">{user?.name || 'Dr. Arun Kumar'}</h2>
            <p className="text-[11px] text-emerald-700 truncate">{user?.role || 'Lead Veterinarian'}</p>
            <div className="flex items-center space-x-1 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[10px] text-emerald-700 font-semibold">Active Duty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto max-h-[calc(100vh-220px)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`nav-item w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-emerald-50 text-emerald-900 font-bold shadow-sm border border-emerald-200'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    item.id === 'critical'
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout Footer */}
      <div className="p-3 border-t border-slate-100">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium text-red-300 hover:bg-red-950/40 hover:text-red-200 transition-colors"
        >
          <LogOut className="w-4 h-4 text-red-400" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
