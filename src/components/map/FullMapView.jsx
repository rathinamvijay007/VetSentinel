import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Layers, MapPin, Maximize2, Minimize2, Navigation, Plus, Minus } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { diseaseMapCases } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';

const MAHARASHTRA_CENTER = [19.75, 76.75];
const VET_LOCATION = {
  id: 'vet',
  title: 'Nashik Veterinary Care Hub',
  subtext: 'District response unit · Nashik, Maharashtra',
  type: 'Clinics',
  lat: 19.9975,
  lng: 73.7898,
  color: '#302e5e',
};

const markerColor = (severity) => ({
  CRITICAL: '#dc2626',
  HIGH: '#ea580c',
  MEDIUM: '#ca8a04',
  LOW: '#16a34a',
}[severity] || '#64748b');

const markerIcon = (color, isVet = false) => L.divIcon({
  className: 'geographic-map-marker',
  html: `<span style="background:${color};${isVet ? 'box-shadow:0 0 0 5px rgba(48,46,94,.2);' : ''}">${isVet ? 'V' : '!'}</span>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -15],
});

export const FullMapView = ({ onSelectCase }) => {
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const [filter, setFilter] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { addToast } = useToast();

  const locations = useMemo(() => [
    VET_LOCATION,
    ...diseaseMapCases.map((caseRecord) => ({
      ...caseRecord,
      title: `Case #${caseRecord.caseNumber} · ${caseRecord.disease}`,
      subtext: `${caseRecord.farm} · ${caseRecord.area}`,
      type: 'Emergency',
      caseId: caseRecord.caseNumber,
      color: markerColor(caseRecord.severity),
    })),
  ], []);

  const filteredLocations = locations.filter((location) => filter === 'All' || location.type === filter);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return undefined;
    const map = L.map(mapElementRef.current, { zoomControl: false }).setView(MAHARASHTRA_CENTER, 7);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 19,
    }).addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = filteredLocations.map((location) => {
      const marker = L.marker([location.lat, location.lng], {
        icon: markerIcon(location.color, location.id === 'vet'),
        title: location.title,
      }).addTo(map);
      marker.bindPopup(`<strong>${location.title}</strong><br>${location.subtext}`);
      marker.on('click', () => setSelectedLocation(location));
      return marker;
    });
    return () => markersRef.current.forEach((marker) => marker.remove());
  }, [filteredLocations]);

  useEffect(() => {
    window.dispatchEvent(new Event('resize'));
    mapRef.current?.invalidateSize();
  }, [isFullscreen]);

  const handleCenterOnMe = () => {
    mapRef.current?.setView([VET_LOCATION.lat, VET_LOCATION.lng], 12);
    setSelectedLocation(VET_LOCATION);
    addToast('Map centered on the Nashik veterinary response unit.', 'info');
  };

  const handleNavigate = (location) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`, '_blank');
    addToast(`GPS routing opened for ${location.title}.`, 'success');
  };

  return (
    <div className={`bg-white rounded-2xl border border-[#e5e2e1] overflow-hidden shadow-md flex flex-col ${isFullscreen ? 'fixed inset-4 z-[90] h-auto ring-4 ring-[#012d1d]' : 'h-[680px]'}`}>
      <div className="p-4 bg-white border-b border-[#e5e2e1] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#012d1d]" />
          <h2 className="font-extrabold text-base text-[#012d1d]">Maharashtra Geographic Health Map</h2>
          <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">Satellite GIS</span>
        </div>
        <div className="flex items-center gap-1.5 bg-[#f6f3f2] p-1 rounded-xl border border-[#e5e2e1] text-xs font-bold">
          {['All', 'Emergency', 'Clinics'].map((type) => (
            <button key={type} onClick={() => setFilter(type)} className={`px-3 py-1.5 rounded-lg transition-all ${filter === type ? 'bg-[#012d1d] text-white shadow-2xs' : 'text-[#414844] hover:text-[#012d1d]'}`}>
              {type}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => mapRef.current?.zoomIn()} className="p-2 rounded-lg bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#012d1d]" title="Zoom in"><Plus className="w-4 h-4" /></button>
          <button onClick={() => mapRef.current?.zoomOut()} className="p-2 rounded-lg bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#012d1d]" title="Zoom out"><Minus className="w-4 h-4" /></button>
          <button onClick={handleCenterOnMe} className="px-3 py-2 rounded-lg bg-[#cce6d0] text-[#012d1d] font-bold text-xs flex items-center gap-1"><Compass className="w-4 h-4" />Center on me</button>
          <button onClick={() => setIsFullscreen((value) => !value)} className="p-2 rounded-lg bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#012d1d]" title="Toggle fullscreen">
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="relative flex-1">
        <div ref={mapElementRef} className="h-full w-full" aria-label="Geographic map of Maharashtra livestock health locations" />
        {selectedLocation && (
          <div className="absolute top-4 left-4 max-w-xs w-[calc(100%-2rem)] bg-white rounded-2xl p-4 shadow-2xl border border-[#e5e2e1] z-[500]">
            <div className="flex justify-between items-start mb-2">
              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${selectedLocation.type === 'Emergency' ? 'bg-[#ffdad6] text-[#ba1a1a]' : 'bg-[#e3e4ff] text-[#302e5e]'}`}>{selectedLocation.type}</span>
              <button onClick={() => setSelectedLocation(null)} className="text-xs text-[#717973] hover:text-[#012d1d] font-bold">Close</button>
            </div>
            <h3 className="font-extrabold text-base text-[#012d1d]">{selectedLocation.title}</h3>
            <p className="text-xs text-[#717973] mt-1 font-medium">{selectedLocation.subtext}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => handleNavigate(selectedLocation)} className="flex-1 py-1.5 rounded-lg border border-[#012d1d] text-[#012d1d] text-xs font-bold flex items-center justify-center gap-1"><Navigation className="w-3.5 h-3.5" />Navigate</button>
              {selectedLocation.caseId && <button onClick={() => onSelectCase(selectedLocation.caseId)} className="flex-1 py-1.5 rounded-lg bg-[#012d1d] text-white text-xs font-bold">View case</button>}
            </div>
          </div>
        )}
        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-xs p-3 rounded-2xl shadow-lg border border-[#e5e2e1] text-xs font-semibold space-y-2 z-[400]">
          <p className="text-[10px] font-extrabold uppercase text-[#717973] border-b pb-1 flex items-center gap-1"><Layers className="w-3 h-3" />Risk markers</p>
          {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((severity) => <div key={severity} className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: markerColor(severity) }} /><span>{severity}</span></div>)}
        </div>
      </div>
    </div>
  );
};
