import React, { useState, useEffect } from 'react';
import { Search, FolderOpen, Syringe, Activity, ArrowRight } from 'lucide-react';
import { farmerService } from '../services/farmerService';

export const AnimalRecordsPage = ({ setActivePage, setSelectedAnimalId }) => {
  const [animals, setAnimals] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    farmerService.getAnimals().then(setAnimals);
  }, []);

  const filtered = animals.filter(
    (a) =>
      a.tagNumber.toLowerCase().includes(search.toLowerCase()) ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.species.toLowerCase().includes(search.toLowerCase()) ||
      a.farmerName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Animal Patient Records</h1>
          <p className="text-xs text-slate-500 mt-1">
            Registered livestock tag directory, species, health status, and medical histories.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Tag #, species, farmer..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3 hover:shadow-md transition-all">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold text-[#012d1d] uppercase tracking-wider block">
                  TAG #{a.tagNumber}
                </span>
                <h3 className="font-bold text-sm text-slate-900">{a.name}</h3>
              </div>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold ${a.healthStatus === 'CRITICAL' ? 'bg-red-600 text-white animate-pulse' : 'bg-emerald-100 text-emerald-800'}`}>
                {a.healthStatus}
              </span>
            </div>

            <div className="space-y-1 text-xs text-slate-600">
              <div>Species / Breed: <strong>{a.species} • {a.breed}</strong></div>
              <div>Age / Sex: <strong>{a.age} • {a.sex}</strong></div>
              <div>Owner: <strong>{a.farmerName}</strong></div>
              <div>Vaccination Status: <strong className="text-emerald-800">{a.vaccinationStatus}</strong></div>
            </div>

            <button
              onClick={() => {
                setSelectedAnimalId(a.id);
                setActivePage('animal-detail');
              }}
              className="w-full py-2 bg-[#012d1d] hover:bg-[#1b4332] text-white font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-all"
            >
              <span>VIEW ANIMAL CLINICAL DOSSIER</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-300" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
