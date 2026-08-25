// ============================================
// PashuCare — Interactive Disease Surveillance Outbreak Map
// ============================================

import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ShieldAlert, MapPin, Radio, Phone } from 'lucide-react';
import type { DiseaseOutbreakEvent } from '../types';

// Smooth Map Re-center and Invalidation Controller
function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    const timers = [
      setTimeout(() => map.invalidateSize(), 100),
      setTimeout(() => map.invalidateSize(), 400),
      setTimeout(() => map.invalidateSize(), 800),
    ];
    return () => timers.forEach(clearTimeout);
  }, [map]);

  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom, { duration: 1.0, easeLinearity: 0.25 });
    }
  }, [center, zoom, map]);

  return null;
}

// Custom Leaflet Icons Generator
function createFarmIcon(): L.DivIcon {
  return L.divIcon({
    className: 'custom-farm-marker',
    html: `
      <div style="
        position: relative;
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          width: 44px;
          height: 44px;
          border-radius: 9999px;
          background-color: rgba(0, 102, 204, 0.2);
          animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>
        <div style="
          width: 32px;
          height: 32px;
          border-radius: 9999px;
          background-color: #0066cc;
          border: 3px solid #ffffff;
          box-shadow: 0 4px 12px rgba(0, 102, 204, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 14px;
          font-weight: bold;
        ">
          🏠
        </div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  });
}

function createOutbreakIcon(severity: string, diseaseName: string): L.DivIcon {
  const isCritical = severity.toUpperCase() === 'CRITICAL' || severity.toUpperCase() === 'HIGH';
  const isMedium = severity.toUpperCase() === 'MEDIUM';

  const bgColor = isCritical ? '#d70015' : isMedium ? '#ff9500' : '#34c759';
  const ringColor = isCritical ? 'rgba(215, 0, 21, 0.25)' : isMedium ? 'rgba(255, 149, 0, 0.25)' : 'rgba(52, 199, 89, 0.25)';
  const pulseAnim = isCritical ? 'animation: pulse 1.5s infinite;' : '';

  // Get 3-letter acronym
  const initials = diseaseName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return L.divIcon({
    className: 'custom-outbreak-marker',
    html: `
      <div style="
        position: relative;
        width: 42px;
        height: 42px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          width: 40px;
          height: 40px;
          border-radius: 9999px;
          background-color: ${ringColor};
          ${pulseAnim}
        "></div>
        <div style="
          width: 32px;
          height: 32px;
          border-radius: 9999px;
          background-color: ${bgColor};
          border: 2.5px solid #ffffff;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-family: system-ui, -apple-system, sans-serif;
          font-weight: 800;
          font-size: 11px;
          letter-spacing: -0.5px;
        ">
          ${initials}
        </div>
      </div>
    `,
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -21],
  });
}

interface OutbreakMapProps {
  farmerLat: number;
  farmerLng: number;
  outbreaks: DiseaseOutbreakEvent[];
  selectedOutbreakId?: string | null;
  onSelectOutbreak?: (outbreak: DiseaseOutbreakEvent) => void;
}

export function IntelligenceOutbreakMap({
  farmerLat,
  farmerLng,
  outbreaks,
  selectedOutbreakId,
  onSelectOutbreak,
}: OutbreakMapProps) {
  const [selectedRadius, setSelectedRadius] = useState<number>(50); // km
  const [activeOutbreak, setActiveOutbreak] = useState<DiseaseOutbreakEvent | null>(null);

  useEffect(() => {
    if (selectedOutbreakId) {
      const match = outbreaks.find((o) => o.id === selectedOutbreakId);
      if (match) setActiveOutbreak(match);
    }
  }, [selectedOutbreakId, outbreaks]);

  const farmIcon = useMemo(() => createFarmIcon(), []);

  // Filter outbreaks by radius if selected
  const filteredOutbreaks = useMemo(() => {
    if (selectedRadius === 999) return outbreaks;
    return outbreaks.filter((o) => o.distance_km <= selectedRadius);
  }, [outbreaks, selectedRadius]);

  const mapCenter: [number, number] = useMemo(() => [farmerLat, farmerLng], [farmerLat, farmerLng]);

  return (
    <div className="relative w-full h-[520px] rounded-[24px] overflow-hidden border border-[#e0e0e0] bg-[#f3f3f4] shadow-sm flex flex-col">
      {/* Top Map Header Control Bar */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
        <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-full shadow-md border border-[#e0e0e0] flex items-center gap-2 text-xs font-semibold text-[#1a1c1c]">
          <Radio className="w-4 h-4 text-[#d70015] animate-pulse" />
          <span>Active Surveillance: <strong>{filteredOutbreaks.length} Confirmed Clusters</strong></span>
        </div>

        {/* Radius Filter Pills */}
        <div className="bg-white/95 backdrop-blur-md p-1 rounded-full shadow-md border border-[#e0e0e0] flex items-center gap-1 text-xs">
          {[
            { label: '15 km', value: 15 },
            { label: '50 km', value: 50 },
            { label: '150 km', value: 150 },
            { label: 'All India', value: 999 },
          ].map((r) => (
            <button
              key={r.value}
              onClick={() => setSelectedRadius(r.value)}
              className={`px-3 py-1 rounded-full font-bold transition-all text-[11px] ${
                selectedRadius === r.value
                  ? 'bg-[#0066cc] text-white shadow-xs'
                  : 'text-[#414753] hover:bg-[#f3f3f4]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map View */}
      <MapContainer
        center={mapCenter}
        zoom={selectedRadius <= 15 ? 12 : selectedRadius <= 50 ? 10 : 8}
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <MapController
          center={mapCenter}
          zoom={selectedRadius <= 15 ? 12 : selectedRadius <= 50 ? 10 : 8}
        />

        {/* Crisp Modern Carto Positron Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          maxZoom={19}
        />

        {/* Surveillance Radius Rings around Farmer's Farm */}
        <Circle
          center={[farmerLat, farmerLng]}
          radius={15000} // 15 km
          pathOptions={{
            color: '#d70015',
            fillColor: '#d70015',
            fillOpacity: 0.05,
            weight: 1.5,
            dashArray: '4, 4',
          }}
        />
        <Circle
          center={[farmerLat, farmerLng]}
          radius={50000} // 50 km
          pathOptions={{
            color: '#ff9500',
            fillColor: '#ff9500',
            fillOpacity: 0.03,
            weight: 1,
            dashArray: '6, 6',
          }}
        />

        {/* Farmer Location Pin */}
        <Marker position={[farmerLat, farmerLng]} icon={farmIcon}>
          <Popup className="custom-leaflet-popup">
            <div className="p-2 space-y-1 text-xs">
              <div className="font-bold text-[#0066cc] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Your Farm Location
              </div>
              <p className="text-[#86868b] text-[11px]">Primary Herd & Cattle Shed</p>
              <div className="text-[10px] bg-[#dfe8ff] text-[#004e9f] px-2 py-0.5 rounded font-mono font-bold">
                15 km & 50 km Surveillance Rings Active
              </div>
            </div>
          </Popup>
        </Marker>

        {/* Disease Outbreak Markers */}
        {filteredOutbreaks.map((ob) => {
          const icon = createOutbreakIcon(ob.severity, ob.disease_name);
          return (
            <Marker
              key={ob.id}
              position={[ob.latitude, ob.longitude]}
              icon={icon}
              eventHandlers={{
                click: () => {
                  setActiveOutbreak(ob);
                  if (onSelectOutbreak) onSelectOutbreak(ob);
                },
              }}
            >
              <Popup className="custom-leaflet-popup">
                <div className="p-2.5 max-w-[260px] space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider text-white ${
                        ob.severity === 'CRITICAL' || ob.severity === 'HIGH'
                          ? 'bg-[#d70015]'
                          : ob.severity === 'MEDIUM'
                          ? 'bg-[#ff9500]'
                          : 'bg-[#34c759]'
                      }`}
                    >
                      {ob.severity} RISK
                    </span>
                    <span className="text-[11px] font-bold text-[#0066cc]">
                      📍 {ob.distance_km} km away
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-[#1a1c1c] leading-tight">
                    {ob.disease_name}
                  </h4>

                  <p className="text-[11px] text-[#414753] leading-relaxed">
                    {ob.farmer_friendly_summary}
                  </p>

                  <div className="border-t border-[#e0e0e0] pt-2 flex items-center justify-between text-[11px]">
                    <span className="text-[#86868b]">Affects: {ob.affected_species.join(', ')}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveOutbreak(ob);
                        if (onSelectOutbreak) onSelectOutbreak(ob);
                      }}
                      className="font-bold text-[#0066cc] hover:underline"
                    >
                      View Advice →
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Selected Outbreak Detail Drawer (When Clicked) */}
      {activeOutbreak && (
        <div className="absolute bottom-4 left-4 right-4 z-[400] bg-white/95 backdrop-blur-md p-4 rounded-[20px] shadow-xl border border-[#e0e0e0] flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 text-white font-bold text-lg ${
                activeOutbreak.severity === 'CRITICAL' || activeOutbreak.severity === 'HIGH'
                  ? 'bg-[#d70015]'
                  : activeOutbreak.severity === 'MEDIUM'
                  ? 'bg-[#ff9500]'
                  : 'bg-[#34c759]'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#1a1c1c]">{activeOutbreak.disease_name}</span>
                <span className="text-[10px] bg-[#dfe8ff] text-[#004e9f] font-bold px-2 py-0.5 rounded-full">
                  {activeOutbreak.radius_label}
                </span>
              </div>
              <p className="text-xs text-[#414753] mt-0.5 line-clamp-1">{activeOutbreak.farmer_friendly_summary}</p>
              <div className="text-[11px] text-[#86868b] flex items-center gap-3 mt-1">
                <span>📍 Location: <strong>{activeOutbreak.district}, {activeOutbreak.state}</strong></span>
                <span>•</span>
                <span>Verified by: <strong>{activeOutbreak.sources[0]?.name || 'DAHD / ICAR-NIVEDI'}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveOutbreak(null)}
              className="px-3.5 py-2 border border-[#e0e0e0] hover:bg-[#f3f3f4] text-[#414753] rounded-full text-xs font-semibold"
            >
              Close
            </button>
            <a
              href="tel:1962"
              className="px-4 py-2 bg-[#d70015] hover:bg-[#ba1a1a] text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Helpline 1962</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
