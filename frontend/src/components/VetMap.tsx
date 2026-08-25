// ============================================
// PashuCare — Premium Interactive Veterinary Map (Professional Clinical Grade)
// ID: 5861826288599815112
// ============================================

import React, { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, Calendar, MapPin, Clock, Locate, Plus, Minus, RotateCcw, Star } from 'lucide-react';
import type { Vet } from '../types';

// Map lifecycle & smooth controller
function MapController({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();

  useEffect(() => {
    // Repeated invalidation guarantees full tile coverage across layout transitions
    const timers = [
      setTimeout(() => map.invalidateSize(), 50),
      setTimeout(() => map.invalidateSize(), 200),
      setTimeout(() => map.invalidateSize(), 600),
      setTimeout(() => map.invalidateSize(), 1200),
    ];

    let resizeObserver: ResizeObserver | null = null;
    const container = map.getContainer();
    if (container && window.ResizeObserver) {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(container);
    }

    const handleWindowResize = () => map.invalidateSize();
    window.addEventListener('resize', handleWindowResize);

    return () => {
      timers.forEach(clearTimeout);
      if (resizeObserver && container) resizeObserver.unobserve(container);
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [map]);

  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  }, [center, zoom, map]);

  return null;
}

// In-map Zoom & Recenter Controls
function MapControls({
  onRecenter,
}: {
  onRecenter: () => void;
}) {
  const map = useMap();

  return (
    <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2 pointer-events-auto">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-md border border-[#e0e0e0] flex flex-col overflow-hidden">
        <button
          type="button"
          onClick={() => map.zoomIn()}
          aria-label="Zoom In"
          className="w-9 h-9 flex items-center justify-center text-[#1a1c1c] hover:bg-[#f3f3f4] transition-colors border-b border-[#e0e0e0]"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => map.zoomOut()}
          aria-label="Zoom Out"
          className="w-9 h-9 flex items-center justify-center text-[#1a1c1c] hover:bg-[#f3f3f4] transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={onRecenter}
        title="Reset map view"
        className="w-9 h-9 bg-white/95 backdrop-blur-md rounded-2xl shadow-md border border-[#e0e0e0] flex items-center justify-center text-[#1a1c1c] hover:bg-[#f3f3f4] transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5 text-[#414753]" />
      </button>
    </div>
  );
}

// =========================================================================
// Professional Vector SVG Pin Generator (100% Vector — ZERO Emojis)
// =========================================================================

function createProfessionalPin(type: string, isSelected: boolean = false, isUser: boolean = false) {
  if (isUser) {
    return L.divIcon({
      className: 'custom-user-gps-pin',
      html: `
        <div style="position: relative; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 36px; height: 36px; border-radius: 9999px; background: rgba(0, 102, 204, 0.2); animation: user-sonar 2.2s infinite ease-out;"></div>
          <div style="position: absolute; width: 22px; height: 22px; border-radius: 9999px; background: rgba(0, 102, 204, 0.35);"></div>
          <div style="position: relative; width: 14px; height: 14px; border-radius: 9999px; background: #0066cc; border: 2.5px solid #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -20],
    });
  }

  // Facility Color Schemes & Clean Vector Glyph Paths
  const facilityConfig: Record<
    string,
    {
      primaryColor: string;
      gradientEnd: string;
      shadowColor: string;
      label: string;
      svgIcon: string;
    }
  > = {
    government: {
      primaryColor: '#0066cc',
      gradientEnd: '#004e9f',
      shadowColor: 'rgba(0, 102, 204, 0.4)',
      label: 'Govt Hospital',
      // Hospital Cross Vector
      svgIcon: `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0066cc" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 6v12M6 12h12"/>
          <rect x="3" y="3" width="18" height="18" rx="4"/>
        </svg>
      `,
    },
    private: {
      primaryColor: '#7c3aed',
      gradientEnd: '#5b21b6',
      shadowColor: 'rgba(124, 58, 237, 0.4)',
      label: 'Private Clinic',
      // Stethoscope Vector
      svgIcon: `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4.5 3v5a3.5 3.5 0 0 0 7 0V3M6.25 15.5A3.75 3.75 0 0 0 10 19.25h1A3.75 3.75 0 0 0 14.75 15.5V11.5M18 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>
        </svg>
      `,
    },
    pashu_sakhi: {
      primaryColor: '#059669',
      gradientEnd: '#047857',
      shadowColor: 'rgba(5, 150, 105, 0.4)',
      label: 'Pashu Sakhi',
      // Community Health Shield Vector
      svgIcon: `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="M12 8v8M8 12h8"/>
        </svg>
      `,
    },
    mobile_unit: {
      primaryColor: '#dc2626',
      gradientEnd: '#b91c1c',
      shadowColor: 'rgba(220, 38, 38, 0.4)',
      label: 'Mobile Unit',
      // Emergency Mobile Vehicle Vector
      svgIcon: `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="1" y="3" width="15" height="13" rx="2"/>
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
          <circle cx="5.5" cy="18.5" r="2.5"/>
          <circle cx="18.5" cy="18.5" r="2.5"/>
          <path d="M7 8h3M8.5 6.5v3"/>
        </svg>
      `,
    },
  };

  const conf = facilityConfig[type] || facilityConfig.government;
  const width = isSelected ? 42 : 34;
  const height = isSelected ? 52 : 44;
  const anchorX = width / 2;
  const anchorY = height - 2;

  return L.divIcon({
    className: 'professional-vet-pin',
    html: `
      <div style="
        position: relative;
        width: ${width}px;
        height: ${height}px;
        display: flex;
        align-items: center;
        justify-content: center;
        filter: drop-shadow(0 ${isSelected ? '6px 12px' : '3px 8px'} ${conf.shadowColor});
        transform: ${isSelected ? 'scale(1.12) translateY(-4px)' : 'scale(1)'};
        transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        cursor: pointer;
      ">
        <!-- SVG Teardrop Pin Path with Ground Point -->
        <svg width="${width}" height="${height}" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pinGrad-${type}-${isSelected ? 'sel' : 'norm'}" x1="0" y1="0" x2="36" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="${conf.primaryColor}" />
              <stop offset="100%" stop-color="${conf.gradientEnd}" />
            </linearGradient>
          </defs>
          <!-- Teardrop Pin Body -->
          <path
            d="M18 45C18 45 33 28.5 33 17.5C33 8.93959 26.2843 2 18 2C9.71573 2 3 8.93959 3 17.5C3 28.5 18 45 18 45Z"
            fill="url(#pinGrad-${type}-${isSelected ? 'sel' : 'norm'})"
            stroke="#ffffff"
            stroke-width="${isSelected ? '2.5' : '2'}"
          />
          <!-- Inner Pure White Circular Medallion -->
          <circle cx="18" cy="17.5" r="10" fill="#ffffff" />
        </svg>

        <!-- Centered Clinical SVG Vector Icon -->
        <div style="
          position: absolute;
          top: ${isSelected ? 7 : 6}px;
          left: 50%;
          transform: translateX(-50%);
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        ">
          ${conf.svgIcon}
        </div>
      </div>
    `,
    iconSize: [width, height],
    iconAnchor: [anchorX, anchorY],
    popupAnchor: [0, -anchorY + 4],
  });
}

interface VetMapProps {
  vets: Vet[];
  userLocation: { latitude: number; longitude: number } | null;
  selectedVet: Vet | null;
  onSelectVet: (vet: Vet) => void;
  onBookAppointment: (vet: Vet) => void;
  onLocateMe: () => void;
  locating: boolean;
  defaultCenter?: [number, number];
}

export const VetMap: React.FC<VetMapProps> = ({
  vets,
  userLocation,
  selectedVet,
  onSelectVet,
  onBookAppointment,
  onLocateMe,
  locating,
  defaultCenter = [12.2253, 79.0747], // Default regional center: Thiruvannamalai, TN
}) => {
  const mapRef = useRef<L.Map | null>(null);

  // Determine current focus center & zoom level
  const { currentCenter, currentZoom } = useMemo(() => {
    if (selectedVet) {
      return {
        currentCenter: [selectedVet.location.latitude, selectedVet.location.longitude] as [number, number],
        currentZoom: 15,
      };
    }
    if (userLocation) {
      return {
        currentCenter: [userLocation.latitude, userLocation.longitude] as [number, number],
        currentZoom: 13,
      };
    }
    if (vets.length > 0 && vets[0].location.latitude && vets[0].location.longitude) {
      return {
        currentCenter: [vets[0].location.latitude, vets[0].location.longitude] as [number, number],
        currentZoom: 12,
      };
    }
    return {
      currentCenter: defaultCenter,
      currentZoom: 12,
    };
  }, [selectedVet, userLocation, vets, defaultCenter]);

  const handleRecenter = () => {
    if (mapRef.current) {
      mapRef.current.flyTo(currentCenter, currentZoom, { duration: 1 });
    }
  };

  return (
    <div className="w-full h-full min-h-[550px] lg:min-h-[650px] relative rounded-[22px] overflow-hidden border border-[#e0e0e0] bg-[#f5f5f7] shadow-sm">
      <MapContainer
        center={currentCenter}
        zoom={currentZoom}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%', minHeight: '550px' }}
        ref={mapRef}
        zoomControl={false}
      >
        <MapController center={currentCenter} zoom={currentZoom} />
        <MapControls onRecenter={handleRecenter} />

        {/* Clean, Fast CartoDB Voyager Tile Layer with Retina (@2x) Crisp High-DPI Rendering */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={20}
        />

        {/* User GPS Location Marker */}
        {userLocation && (
          <>
            <Marker
              position={[userLocation.latitude, userLocation.longitude]}
              icon={createProfessionalPin('user', false, true)}
            >
              <Popup>
                <div className="text-xs p-1 font-sans">
                  <p className="font-bold text-[#0066cc]">📍 Your Farm Location</p>
                  <p className="text-[11px] text-[#86868b] font-mono mt-0.5">
                    {userLocation.latitude.toFixed(4)}° N, {userLocation.longitude.toFixed(4)}° E
                  </p>
                </div>
              </Popup>
            </Marker>
            <Circle
              center={[userLocation.latitude, userLocation.longitude]}
              radius={1200}
              pathOptions={{
                color: '#0066cc',
                fillColor: '#0066cc',
                fillOpacity: 0.08,
                weight: 1.5,
              }}
            />
          </>
        )}

        {/* Vet Facility Markers */}
        {vets.map((vet) => {
          const lat = vet.location?.latitude;
          const lng = vet.location?.longitude;
          if (!lat || !lng) return null;

          const isSelected = selectedVet?.id === vet.id;

          return (
            <Marker
              key={vet.id}
              position={[lat, lng]}
              icon={createProfessionalPin(vet.type, isSelected)}
              eventHandlers={{
                click: () => onSelectVet(vet),
              }}
            >
              <Popup className="custom-leaflet-popup">
                <div className="p-3 space-y-3 min-w-[250px] max-w-[290px] font-sans text-xs">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-[#1a1c1c] text-sm leading-tight">{vet.name}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[11px] font-semibold text-[#0066cc] capitalize">
                            {vet.type.replace('_', ' ')}
                          </span>
                          <span className="text-[#86868b] text-[10px]">•</span>
                          <span className="text-[11px] text-amber-700 font-bold flex items-center gap-0.5">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                            {vet.rating || '4.8'}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 flex items-center gap-1 ${
                          vet.isOpen ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${vet.isOpen ? 'bg-emerald-600' : 'bg-red-600'}`} />
                        {vet.isOpen ? 'Open Now' : 'Closed'}
                      </span>
                    </div>
                  </div>

                  <div className="text-[#414753] space-y-1.5 text-xs bg-[#fafafc] p-2.5 rounded-xl border border-[#e0e0e0]/70">
                    {vet.address && (
                      <p className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-[#86868b] mt-0.5" />
                        <span className="truncate">{vet.address}</span>
                      </p>
                    )}
                    {vet.distance !== undefined && (
                      <p className="flex items-center gap-1.5 font-bold text-[#0066cc]">
                        <Navigation className="w-3.5 h-3.5" />
                        <span>{vet.distance} km away</span>
                        {vet.travelTime && <span className="text-[#86868b] font-normal">({vet.travelTime})</span>}
                      </p>
                    )}
                    {vet.openHours && (
                      <p className="flex items-center gap-1.5 text-[#86868b]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{vet.openHours}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#e0e0e0]/80">
                    <button
                      onClick={() => onBookAppointment(vet)}
                      className="bg-[#0066cc] text-white hover:bg-[#004e9f] py-2 px-3 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Book Visit</span>
                    </button>
                    <button
                      onClick={() => {
                        const origin = userLocation ? `${userLocation.latitude},${userLocation.longitude}` : '';
                        const dest = `${vet.location.latitude},${vet.location.longitude}`;
                        const url = origin
                          ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}`
                          : `https://www.google.com/maps/search/?api=1&query=${dest}`;
                        window.open(url, '_blank', 'noopener,noreferrer');
                      }}
                      className="bg-[#f3f3f4] text-[#1a1c1c] border border-[#e0e0e0] hover:bg-[#e8e8ea] py-2 px-3 rounded-full font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Navigation className="w-3.5 h-3.5 text-[#0066cc]" />
                      <span>Directions</span>
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Floating Glassmorphic Legend (Bottom-Left) */}
      <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-md border border-[#e0e0e0] rounded-2xl p-3.5 text-xs space-y-2 text-[#1a1c1c] shadow-lg pointer-events-auto min-w-[170px]">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#86868b] border-b border-[#e0e0e0] pb-1">
          Veterinary Facilities
        </p>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#0066cc] border-2 border-white shadow-xs" />
          <span className="font-semibold text-xs text-[#1a1c1c]">Govt Hospital</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#7c3aed] border-2 border-white shadow-xs" />
          <span className="text-xs text-[#414753]">Private Clinic</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#059669] border-2 border-white shadow-xs" />
          <span className="text-xs text-[#414753]">Pashu Sakhi</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#dc2626] border-2 border-white shadow-xs" />
          <span className="text-xs text-[#414753]">Mobile Unit</span>
        </div>
      </div>

      {/* Floating GPS Button (Bottom-Right) */}
      <button
        type="button"
        onClick={onLocateMe}
        disabled={locating}
        title="Find my real GPS location"
        className="absolute bottom-4 right-4 z-[400] bg-white/95 backdrop-blur-md hover:bg-[#fafafc] border border-[#e0e0e0] text-[#1a1c1c] px-4 py-2.5 rounded-full shadow-lg transition-all flex items-center gap-2 text-xs font-bold pointer-events-auto"
      >
        <Locate className={`w-4 h-4 text-[#0066cc] ${locating ? 'animate-spin' : ''}`} />
        <span>{locating ? 'Acquiring GPS...' : 'Locate Me'}</span>
      </button>
    </div>
  );
};

