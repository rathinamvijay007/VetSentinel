import React, { useState, useEffect } from 'react';
import { Search, Stethoscope, ShieldCheck, AlertTriangle } from 'lucide-react';
import { diseaseService } from '../services/diseaseService';

export const DiseasesDatabasePage = () => {
  const [diseases, setDiseases] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    diseaseService.getDiseases().then(setDiseases);
  }, []);

  const filtered = diseases.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase()) ||
      d.requiredSpecialization.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Disease Expertise & Qualification Matrix</h1>
          <p className="text-xs text-slate-500 mt-1">
            Searchable disease database with required veterinary specialization, severity level, and recommended protocol.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search disease, category, expertise..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#012d1d] text-white text-[11px] font-bold uppercase tracking-wider">
                <th className="p-4">Disease Name & Category</th>
                <th className="p-4">Required Specialization</th>
                <th className="p-4">Qualification</th>
                <th className="p-4">Severity</th>
                <th className="p-4">Recommended Treatment Protocol</th>
                <th className="p-4">Specialist Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{d.name}</div>
                    <div className="text-[10px] text-emerald-800 font-semibold">{d.category}</div>
                  </td>
                  <td className="p-4 font-semibold text-slate-700">{d.requiredSpecialization}</td>
                  <td className="p-4 font-mono text-[11px]">{d.requiredQualification}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${d.severity === 'CRITICAL' ? 'bg-red-600 text-white' : d.severity === 'HIGH' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'}`}>
                      {d.severity}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 text-[11px] max-w-xs">{d.recommendedTreatmentLevel}</td>
                  <td className="p-4 text-emerald-800 font-semibold text-[11px]">{d.specialistAvailability}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
