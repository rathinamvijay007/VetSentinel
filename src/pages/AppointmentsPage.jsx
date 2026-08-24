import React, { useState } from 'react';
import { Calendar as CalendarIcon, Plus, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { mockAppointments } from '../data/mockData';
import { useToast } from '../context/ToastContext';

export const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState(mockAppointments);
  const { addToast } = useToast();

  const handleScheduleNew = () => {
    addToast('New appointment scheduled with Kumar Farm for tomorrow at 10:00 AM.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Appointments & Visit Schedule</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage routine visits, emergency triages, vaccinations, and follow-ups.
          </p>
        </div>
        <button
          onClick={handleScheduleNew}
          className="px-4 py-2.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2 transition-all"
        >
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>SCHEDULE FARM VISIT</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
          Scheduled Appointments (24 Aug 2026)
        </h3>

        <div className="space-y-3">
          {appointments.map((app) => (
            <div key={app.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-[#012d1d] text-emerald-300 font-black text-xs flex flex-col items-center justify-center border border-emerald-600">
                  <span>{app.time.split(' ')[0]}</span>
                  <span className="text-[9px] text-slate-300">{app.time.split(' ')[1]}</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{app.title}</h4>
                  <p className="text-[11px] text-slate-600">{app.farmerName} • {app.location}</p>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold ${app.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : app.status === 'ACTIVE' ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-200 text-slate-700'}`}>
                {app.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
