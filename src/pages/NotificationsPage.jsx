import React from 'react';
import { Bell, AlertTriangle, MessageSquare, CheckCircle2 } from 'lucide-react';
import { mockNotifications } from '../data/mockData';

export const NotificationsPage = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-xl font-black text-slate-900 tracking-tight">Notification Center</h1>
        <p className="text-xs text-slate-500 mt-1">
          Real-time critical alerts, outbreak notifications, case updates, and system broadcasts.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 divide-y divide-slate-100 overflow-hidden">
        {mockNotifications.map((n) => (
          <div key={n.id} className="p-4 flex items-start space-x-4 hover:bg-slate-50 transition-colors">
            <div className={`p-2.5 rounded-xl text-white font-bold text-xs ${n.severity === 'RED' ? 'bg-red-600' : 'bg-blue-600'}`}>
              <Bell className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                <span>{n.title}</span>
                <span className="text-[10px] text-slate-400 font-mono">{n.time}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
