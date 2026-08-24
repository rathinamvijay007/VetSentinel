import React from 'react';
import { Syringe, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import { mockVaccinations } from '../data/mockData';
import { useToast } from '../context/ToastContext';

export const VaccinationsPage = () => {
  const { addToast } = useToast();

  const handleRecordVaccine = () => {
    addToast('Vaccination entry saved for Tag #C1023 (FMD Oil Adjuvant).', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Livestock Vaccination Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track immunizations, ring vaccination schedules, and overdue booster dates.
          </p>
        </div>
        <button
          onClick={handleRecordVaccine}
          className="px-4 py-2.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2 transition-all"
        >
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>LOG VACCINATION ENTRY</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#012d1d] text-white text-[11px] font-bold uppercase">
                <th className="p-4">Animal Tag</th>
                <th className="p-4">Species</th>
                <th className="p-4">Farmer</th>
                <th className="p-4">Vaccine Name</th>
                <th className="p-4">Date Administered</th>
                <th className="p-4">Next Due Date</th>
                <th className="p-4">Immunization Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {mockVaccinations.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-900">#{v.animalTag}</td>
                  <td className="p-4">{v.species}</td>
                  <td className="p-4">{v.farmerName}</td>
                  <td className="p-4 font-semibold text-emerald-900">{v.vaccineName}</td>
                  <td className="p-4">{v.dateGiven}</td>
                  <td className="p-4 font-mono">{v.nextDueDate}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${v.status === 'OVERDUE' ? 'bg-red-600 text-white' : v.status === 'DUE_SOON' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'}`}>
                      {v.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
