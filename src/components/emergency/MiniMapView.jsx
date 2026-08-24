import React, { useState } from 'react';
import { MapPin, Maximize2, Minimize2, Compass, Plus, Minus, RotateCcw } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const MiniMapView = () => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { addToast } = useToast();

  const handleCenter = () => {
    setZoomLevel(1);
    addToast("Map centered on your current response vehicle coordinates.", "info");
  };

  return (
    <div className={`bg-white rounded-2xl border border-[#e5e2e1] overflow-hidden shadow-xs transition-all ${
      isFullscreen ? 'fixed inset-4 z-[90] h-auto shadow-2xl ring-4 ring-[#012d1d]' : ''
    }`}>
      {/* Map Header */}
      <div className="p-3.5 bg-white border-b border-[#e5e2e1] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#ba1a1a]" />
          <span className="font-bold text-sm text-[#012d1d]">
            📍 Kumar Farm Location Map
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoomLevel(prev => Math.min(prev + 0.25, 2))}
            className="p-1.5 rounded-lg hover:bg-[#f6f3f2] text-[#414844]"
            title="Zoom In"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(prev => Math.max(prev - 0.25, 0.75))}
            className="p-1.5 rounded-lg hover:bg-[#f6f3f2] text-[#414844]"
            title="Zoom Out"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={handleCenter}
            className="p-1.5 rounded-lg hover:bg-[#f6f3f2] text-[#012d1d]"
            title="Center on me"
          >
            <Compass className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg hover:bg-[#f6f3f2] text-[#414844]"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Interactive Canvas/SVG Map background */}
      <div className="map-bg h-[280px] md:h-[320px] relative overflow-hidden select-none">
        <div
          className="w-full h-full relative transition-transform duration-300 origin-center"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          {/* Simulated Road Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <path
              d="M 50 240 Q 140 180, 240 120 T 360 80"
              fill="none"
              stroke="#012d1d"
              strokeWidth="4"
              strokeDasharray="6 6"
              className="animate-pulse"
            />
            <line x1="20" y1="200" x2="380" y2="200" stroke="#717973" strokeWidth="2" strokeDasharray="3 3" opacity="0.5" />
            <line x1="180" y1="20" x2="180" y2="300" stroke="#717973" strokeWidth="2" strokeDasharray="3 3" opacity="0.5" />
          </svg>

          {/* Marker 1: Doctor (You) */}
          <div className="absolute bottom-[22%] left-[18%] transform -translate-x-1/2 -translate-y-1/2 text-center group cursor-pointer">
            <div className="w-8 h-8 bg-[#012d1d] rounded-full border-2 border-white text-white flex items-center justify-center font-bold text-xs shadow-md group-hover:scale-110 transition-transform">
              🚗
            </div>
            <span className="text-[10px] bg-white text-[#012d1d] font-bold px-2 py-0.5 rounded-md shadow-xs border border-[#e5e2e1] block mt-1">
              You (Vet)
            </span>
          </div>

          {/* Marker 2: Emergency Location (Kumar Farm) */}
          <div className="absolute top-[22%] right-[22%] transform translate-x-1/2 -translate-y-1/2 text-center group cursor-pointer">
            <div className="relative">
              <div className="w-9 h-9 bg-[#ba1a1a] rounded-full border-2 border-white text-white flex items-center justify-center font-bold text-xs shadow-lg animate-soft-pulse">
                🚨
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-ping"></span>
            </div>
            <span className="text-[10px] bg-[#ffdad6] text-[#ba1a1a] font-extrabold px-2 py-0.5 rounded-md shadow-xs border border-red-300 block mt-1">
              Kumar Farm
            </span>
          </div>

          {/* Marker 3: Nearby Clinic Base */}
          <div className="absolute top-[48%] left-[45%] transform -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="w-6 h-6 bg-[#4c6452] rounded-full border border-white text-white flex items-center justify-center text-[10px]">
              🏥
            </div>
            <span className="text-[9px] bg-white text-[#717973] px-1.5 py-0.5 rounded block mt-0.5">
              Clinic Base
            </span>
          </div>
        </div>

        {/* Map Legend Overlay */}
        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs p-2.5 rounded-xl shadow-md border border-[#e5e2e1] text-[11px] font-semibold space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-[#012d1d] rounded-full"></span>
            <span>🟢 Doctor Unit</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-[#ba1a1a] rounded-full"></span>
            <span>🔴 Emergency Case</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-[#4c6452] rounded-full"></span>
            <span>🏥 Base Clinic</span>
          </div>
        </div>
      </div>
    </div>
  );
};
