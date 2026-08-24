import React, { useState } from 'react';
import { MapPin, Compass, Plus, Minus, Maximize2, Minimize2, AlertTriangle, Building2, Calendar, Navigation, ArrowRight } from 'lucide-react';
import { mapLocationsData } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';

export const FullMapView = ({ onSelectCase }) => {
  const [filter, setFilter] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { addToast } = useToast();

  const filteredLocations = mapLocationsData.filter(loc => {
    if (filter === 'All') return true;
    if (filter === 'Emergency') return loc.type === 'Emergency';
    if (filter === 'Scheduled') return loc.type === 'Scheduled';
    if (filter === 'Clinics') return loc.type === 'Clinics';
    return true;
  });

  const handleCenterOnMe = () => {
    const vetLoc = mapLocationsData.find(l => l.id === 'vet');
    if (vetLoc) setSelectedLocation(vetLoc);
    setZoomLevel(1.2);
    addToast("Map centered on Dr. Arun Kumar mobile response unit.", "info");
  };

  const handleNavigate = (locationName) => {
    addToast(`GPS routing initiated for ${locationName}. Drive safe!`, "success");
  };

  return (
    <div className={`bg-white rounded-2xl border border-[#e5e2e1] overflow-hidden shadow-md flex flex-col ${
      isFullscreen ? 'fixed inset-4 z-[90] h-auto ring-4 ring-[#012d1d]' : 'h-[680px]'
    }`}>
      {/* Top Controls Bar */}
      <div className="p-4 bg-white border-b border-[#e5e2e1] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#012d1d]" />
          <h2 className="font-extrabold text-base text-[#012d1d]">
            📍 Rural Maharashtra District Live Map
          </h2>
          <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
            <span className="w-2 h-2 bg-emerald-600 rounded-full animate-ping"></span> Live GIS Feed
          </span>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-[#f6f3f2] p-1 rounded-xl border border-[#e5e2e1] text-xs font-bold">
          {['All', 'Emergency', 'Scheduled', 'Clinics'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                filter === type
                  ? 'bg-[#012d1d] text-white shadow-2xs'
                  : 'text-[#414844] hover:text-[#012d1d]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Zoom & Action Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoomLevel(prev => Math.min(prev + 0.2, 2.2))}
            className="p-2 rounded-lg bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#012d1d] font-bold"
            title="Zoom In"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(prev => Math.max(prev - 0.2, 0.8))}
            className="p-2 rounded-lg bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#012d1d] font-bold"
            title="Zoom Out"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={handleCenterOnMe}
            className="px-3 py-2 rounded-lg bg-[#cce6d0] text-[#012d1d] font-bold text-xs flex items-center gap-1 hover:bg-[#1b4332] hover:text-white transition-colors"
          >
            <Compass className="w-4 h-4" />
            <span>Center on Me</span>
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-lg bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#012d1d]"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Map Container */}
      <div className="map-bg flex-1 relative overflow-hidden select-none">
        <div
          className="w-full h-full relative transition-transform duration-300 origin-center"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          {/* Simulated Roads & Terrain overlay */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <path
              d="M 100 500 Q 300 300, 500 250 T 800 150"
              fill="none"
              stroke="#012d1d"
              strokeWidth="5"
              strokeDasharray="8 8"
              opacity="0.4"
            />
            <path
              d="M 250 100 Q 350 400, 700 550"
              fill="none"
              stroke="#717973"
              strokeWidth="3"
              strokeDasharray="4 4"
              opacity="0.3"
            />
          </svg>

          {/* Render Map Markers */}
          {filteredLocations.map((loc) => {
            const isSelected = selectedLocation?.id === loc.id;
            let markerBg = 'bg-[#012d1d] text-white';
            let iconText = '📍';

            if (loc.icon === 'emergency') {
              markerBg = 'bg-[#ba1a1a] text-white animate-soft-pulse';
              iconText = '🚨';
            } else if (loc.icon === 'clinic') {
              markerBg = 'bg-[#00452e] text-white';
              iconText = '🏥';
            } else if (loc.icon === 'scheduled') {
              markerBg = 'bg-amber-600 text-white';
              iconText = '📅';
            } else if (loc.icon === 'vet') {
              markerBg = 'bg-[#1b4332] text-white ring-4 ring-[#cce6d0]';
              iconText = '🚗';
            }

            return (
              <div
                key={loc.id}
                onClick={() => setSelectedLocation(loc)}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
                style={{ top: `${loc.lat}%`, left: `${loc.lng}%` }}
              >
                <div className={`w-10 h-10 rounded-full border-2 border-white flex items-center justify-center font-bold text-sm shadow-xl transition-all duration-200 ${markerBg} ${
                  isSelected ? 'scale-125 ring-4 ring-yellow-400' : 'group-hover:scale-110'
                }`}>
                  <span>{iconText}</span>
                </div>

                <span className="text-[11px] bg-white text-[#012d1d] font-bold px-2.5 py-1 rounded-lg shadow-md border border-[#e5e2e1] block mt-1 whitespace-nowrap text-center">
                  {loc.name.split(' - ')[0]}
                </span>
              </div>
            );
          })}
        </div>

        {/* Selected Pin Popup Drawer */}
        {selectedLocation && (
          <div className="absolute top-4 left-4 max-w-xs w-full bg-white rounded-2xl p-4 shadow-2xl border border-[#e5e2e1] z-30 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex justify-between items-start mb-2">
              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                selectedLocation.type === 'Emergency' ? 'bg-[#ffdad6] text-[#ba1a1a]' : 'bg-[#cce6d0] text-[#012d1d]'
              }`}>
                {selectedLocation.type}
              </span>
              <button
                onClick={() => setSelectedLocation(null)}
                className="text-xs text-[#717973] hover:text-[#012d1d] font-bold"
              >
                ✕ Close
              </button>
            </div>

            <h3 className="font-extrabold text-base text-[#012d1d]">
              {selectedLocation.name}
            </h3>

            <p className="text-xs text-[#717973] mt-1 font-medium">
              {selectedLocation.subtext}
            </p>

            <div className="mt-3 pt-3 border-t border-[#f0eded] flex gap-2">
              <button
                onClick={() => handleNavigate(selectedLocation.name)}
                className="flex-1 py-1.5 rounded-lg border border-[#012d1d] text-[#012d1d] hover:bg-[#012d1d] hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-1"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Navigate</span>
              </button>

              {selectedLocation.caseId && (
                <button
                  onClick={() => onSelectCase(selectedLocation.caseId)}
                  className="flex-1 py-1.5 rounded-lg bg-[#012d1d] text-white hover:bg-[#1b4332] text-xs font-bold transition-all flex items-center justify-center gap-1"
                >
                  <span>View Case</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Floating Legend */}
        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-xs p-3 rounded-2xl shadow-lg border border-[#e5e2e1] text-xs font-semibold space-y-2 z-10">
          <p className="text-[10px] font-extrabold uppercase text-[#717973] border-b pb-1">
            Map Legend
          </p>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-[#00452e] rounded-full"></span>
            <span>🏥 Clinic Base</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-[#ba1a1a] rounded-full"></span>
            <span>🔴 Emergency Case</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-amber-600 rounded-full"></span>
            <span>🟡 Scheduled Visit</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-[#1b4332] ring-2 ring-[#cce6d0] rounded-full"></span>
            <span>🚗 Dr. Arun Kumar (You)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
