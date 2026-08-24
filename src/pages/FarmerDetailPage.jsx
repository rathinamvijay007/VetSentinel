import React, { useState, useEffect } from 'react';
import { Users, Phone, MapPin, WifiOff, FolderOpen, ArrowLeft } from 'lucide-react';
import { farmerService } from '../services/farmerService';

export const FarmerDetailPage = ({ farmerId, setActivePage }) => {
  const [farmer, setFarmer] = useState(null);

  useEffect(() => {
    farmerService.getFarmerById(farmerId || 'farm-1').then(setFarmer);
  }, [farmerId]);

  if (!farmer) return <div className="p-8 text-center text-xs text-slate-500">Loading farmer record...</div>;

  return (
    <div className="space-y-6">
      <button
        onClick={() => setActivePage('farmers')}
        className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center space-x-1"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Farmer Records</span>
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-xl font-black text-slate-900">{farmer.name}</h1>
            <p className="text-xs text-emerald-800 font-bold">{farmer.farmName}</p>
          </div>
          {!farmer.hasSmartphone && (
            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold px-3 py-1 rounded-lg flex items-center space-x-1">
              <WifiOff className="w-4 h-4 text-amber-700" />
              <span>LOW CONNECTIVITY / NO SMARTPHONE (COMMUNICATION VIA PASHU SAKHI)</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-500 block font-semibold">Location & District:</span>
            <span className="font-bold text-slate-800">{farmer.village}, {farmer.district}, {farmer.state}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-500 block font-semibold">Phone Contact:</span>
            <span className="font-bold text-slate-800">{farmer.phone}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="text-slate-500 block font-semibold">Farm Scale:</span>
            <span className="font-bold text-slate-800">{farmer.farmSizeAcres} Acres • {farmer.animalCount} Animals</span>
          </div>
        </div>

        {/* Case History Section */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-3">
            Farmer Emergency Case History
          </h3>
          <div className="space-y-2 text-xs">
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="font-black text-red-900">CASE #1023 — Lumpy Skin Disease</span>
                <p className="text-[11px] text-red-800">Reported 10:42 AM Today by Pashu Sakhi Meena • CRITICAL</p>
              </div>
              <span className="bg-red-600 text-white font-bold text-[10px] px-2.5 py-0.5 rounded">ASSIGNED</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800">CASE #1001 — Clinical Mastitis</span>
                <p className="text-[11px] text-slate-500">Reported 15 May 2025 • Resolved</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded">RESOLVED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
