import React, { useState, useEffect } from 'react';
import { Search, Users, Phone, MapPin, WifiOff, ArrowRight } from 'lucide-react';
import { farmerService } from '../services/farmerService';

export const FarmerRecordsPage = ({ setActivePage, setSelectedFarmerId }) => {
  const [farmers, setFarmers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    farmerService.getFarmers().then(setFarmers);
  }, []);

  const filtered = farmers.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.farmName.toLowerCase().includes(search.toLowerCase()) ||
      f.village.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Farmer Health Records</h1>
          <p className="text-xs text-slate-500 mt-1">
            Registered livestock owners, farm details, connectivity status, and case history.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search farmer name, farm, village..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((f) => (
          <div key={f.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">{f.name}</h3>
                <p className="text-xs text-emerald-800 font-semibold">{f.farmName}</p>
              </div>
              {!f.hasSmartphone && (
                <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded flex items-center space-x-1">
                  <WifiOff className="w-3 h-3 text-amber-700" />
                  <span>NO SMARTPHONE</span>
                </span>
              )}
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center space-x-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>{f.village}, {f.district}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{f.phone}</span>
              </div>
              <div className="pt-1 font-semibold text-slate-700">
                Animals: {f.animalCount} • Cases: {f.casesTotal} ({f.casesCritical} Critical)
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedFarmerId(f.id);
                setActivePage('farmer-detail');
              }}
              className="w-full py-2 bg-slate-100 hover:bg-[#012d1d] text-slate-800 hover:text-white font-bold text-xs rounded-xl border border-slate-200 flex items-center justify-center space-x-1.5 transition-all"
            >
              <span>VIEW FARM DOSSIER</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
