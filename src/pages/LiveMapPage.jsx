import React, { useState } from 'react';
import { MapPin, Navigation, Compass, Layers, AlertTriangle, ShieldCheck } from 'lucide-react';
import { initialDiseaseCases } from '../data/mockData';

export const LiveMapPage = ({ setActivePage }) => {
  const [selectedCase, setSelectedCase] = useState(initialDiseaseCases[0]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Interactive Live GIS Map & Navigation</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time GPS routing from Veterinary Clinic to Farmer location with low-connectivity fallback mode.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="px-3 py-1.5 bg-slate-100 text-slate-800 text-xs font-bold rounded-lg border border-slate-200 flex items-center space-x-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-600" />
            <span>Layer: Satellite Triage</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Map Box Mock */}
        <div className="lg:col-span-2 bg-slate-900 rounded-2xl shadow-lg border border-slate-800 p-6 text-white min-h-[500px] flex flex-col justify-between relative overflow-hidden">
          {/* Simulated Map Canvas Overlay */}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />

          {/* Map Top Floating Overlay */}
          <div className="relative z-10 flex items-center justify-between bg-slate-950/80 backdrop-blur-md p-3 rounded-xl border border-slate-800">
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center space-x-1 text-emerald-400 font-bold">
                <MapPin className="w-4 h-4" />
                <span>📍 Vet Unit: Nashik Hub, Maharashtra</span>
              </span>
              <span>→</span>
              <span className="flex items-center space-x-1 text-red-400 font-bold">
                <MapPin className="w-4 h-4 animate-bounce" />
                <span>📍 Target: {selectedCase.farmer.farmName} ({selectedCase.distanceKm} km)</span>
              </span>
            </div>
            <span className="bg-emerald-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded">
              ETA: {selectedCase.etaMinutes} mins
            </span>
          </div>

          {/* Graphic Simulated Route Map Canvas */}
          <div className="relative z-10 my-auto text-center p-8 space-y-4">
            <div className="w-full h-48 bg-emerald-950/40 rounded-2xl border border-emerald-800/50 p-4 flex items-center justify-around relative">
              <div className="w-12 h-12 rounded-full bg-emerald-600/30 border-2 border-emerald-400 flex items-center justify-center font-bold text-xs text-emerald-200">
                🏥 VET
              </div>
              <div className="flex-1 h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 mx-4 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full shadow-md">
                  EN ROUTE (6.2 km)
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-600/30 border-2 border-red-500 flex items-center justify-center font-bold text-xs text-red-200 animate-pulse">
                🌾 FARM
              </div>
            </div>
          </div>

          {/* Map Bottom Floating Controls */}
          <div className="relative z-10 flex items-center justify-between bg-slate-950/80 backdrop-blur-md p-3 rounded-xl border border-slate-800 text-xs">
            <div className="flex items-center space-x-4">
              <span>Latitude: 19.9975° N</span>
              <span>Longitude: 73.7898° E</span>
            </div>
            <button
              onClick={() => alert(`Starting Live Voice Guided GPS Navigation to ${selectedCase.farmer.farmName}...`)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg flex items-center space-x-1.5 shadow-md"
            >
              <Navigation className="w-4 h-4" />
              <span>START TURN-BY-TURN NAVIGATION</span>
            </button>
          </div>
        </div>

        {/* Right Col: Select Active Emergency Route */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-4">
              Active Emergency Dispatch Routes
            </h3>
            <div className="space-y-3">
              {initialDiseaseCases.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSelectedCase(c)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    selectedCase.id === c.id
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-black text-slate-900">CASE #{c.caseNumber}</span>
                    <span className="text-red-700 font-bold text-[10px]">{c.distanceKm} km</span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-800">{c.suspectedDisease}</h4>
                  <p className="text-[11px] text-slate-500">{c.farmer.farmName} ({c.farmer.village})</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
