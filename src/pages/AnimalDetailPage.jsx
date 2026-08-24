import React, { useState, useEffect } from 'react';
import { ArrowLeft, FolderOpen, Syringe, Activity, ShieldCheck, ClipboardList } from 'lucide-react';
import { farmerService } from '../services/farmerService';

export const AnimalDetailPage = ({ animalId, setActivePage }) => {
  const [animal, setAnimal] = useState(null);

  useEffect(() => {
    farmerService.getAnimalById(animalId || 'anim-1023').then(setAnimal);
  }, [animalId]);

  if (!animal) return <div className="p-8 text-center text-xs text-slate-500">Loading animal patient record...</div>;

  return (
    <div className="space-y-6">
      <button
        onClick={() => setActivePage('animals')}
        className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center space-x-1"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Animal Records</span>
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="bg-emerald-100 text-emerald-900 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-300">
              TAG #{animal.tagNumber}
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-2">{animal.name}</h1>
            <p className="text-xs text-slate-500">Farmer: <strong>{animal.farmerName}</strong></p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Health Condition</span>
            <span className="text-sm font-black text-red-600">{animal.healthStatus}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-400 font-semibold block">Species & Breed</span>
            <span className="font-bold text-slate-900">{animal.species} • {animal.breed}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-400 font-semibold block">Age / Sex</span>
            <span className="font-bold text-slate-900">{animal.age} / {animal.sex}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-400 font-semibold block">Weight</span>
            <span className="font-bold text-slate-900">{animal.weightKg} kg</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-400 font-semibold block">Last Vet Visit</span>
            <span className="font-bold text-slate-900">{animal.lastVisit}</span>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
            <ClipboardList className="w-4 h-4 text-emerald-800" />
            <span>Disease & Clinical History</span>
          </h3>
          <div className="space-y-2">
            {(animal.diseaseHistory || []).map((dh, idx) => (
              <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800">
                • {dh}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
