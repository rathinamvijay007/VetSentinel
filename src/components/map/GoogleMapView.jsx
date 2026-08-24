import React, { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Layers, Compass, ExternalLink, ShieldAlert } from 'lucide-react';
import { diseaseMapCases } from '../../data/mockData';

export const GoogleMapView = ({
  center = { lat: 19.9975, lng: 73.7898 }, // Nashik, Maharashtra center
  zoom = 12,
  selectedDisease,
  onSelectDisease,
}) => {
  const mapRef = useRef(null);
  const fallbackMapRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapType, setMapType] = useState('roadmap'); // roadmap, satellite, terrain
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  const markersData = [
    {
      id: 'vet-center',
      title: 'Nashik Veterinary Care Hub',
      lat: 19.9975,
      lng: 73.7898,
      type: 'VET',
      disease: 'Base Station',
      color: '#012d1d',
    },
    ...diseaseMapCases.map((caseRecord) => ({
      ...caseRecord,
      title: `Case #${caseRecord.caseNumber} · ${caseRecord.disease}`,
      type: 'DISEASE',
        color: caseRecord.severity === 'CRITICAL' ? '#dc2626' : '#facc15',
    })),
  ];

  useEffect(() => {
    if (!apiKey) return;

    const loader = new Loader({
      apiKey: apiKey,
      version: 'weekly',
      libraries: ['places', 'geometry'],
    });

    loader.load().then((google) => {
      if (!mapRef.current) return;

      const map = new google.maps.Map(mapRef.current, {
        center,
        zoom,
        mapTypeId: mapType,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }],
          },
        ],
      });

      // Add Markers
      markersData.forEach((m) => {
        const marker = new google.maps.Marker({
          position: { lat: m.lat, lng: m.lng },
          map,
          title: m.title,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: m.type === 'VET' ? 10 : 8,
            fillColor: m.color,
            fillOpacity: 0.9,
            strokeWeight: 2,
            strokeColor: '#ffffff',
          },
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; font-family: sans-serif; font-size: 12px; color: #1e293b;">
              <strong style="color: ${m.color}; font-size: 13px;">${m.title}</strong>
              <p style="margin: 4px 0 0 0; color: #64748b;">${m.animal || m.disease}</p>
              ${m.farm ? `<p style="margin: 2px 0 0 0; color: #64748b;">${m.farm}, ${m.area} · ${m.affectedAnimals} affected</p>` : ''}
            </div>
          `,
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
          if (onSelectDisease && m.type === 'DISEASE') {
            onSelectDisease(m);
          }
        });
      });

      setMapLoaded(true);
    }).catch((err) => {
      console.warn('Google Maps API Key not configured or error loading SDK:', err);
    });
  }, [apiKey, mapType]);

  useEffect(() => {
    if (apiKey || !fallbackMapRef.current) return undefined;

    const map = L.map(fallbackMapRef.current).setView([center.lat, center.lng], zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    markersData.forEach((markerData) => {
      const marker = L.circleMarker([markerData.lat, markerData.lng], {
        radius: markerData.type === 'VET' ? 9 : 8,
        fillColor: markerData.color,
        color: '#ffffff',
        weight: 2,
        fillOpacity: 0.9,
      }).addTo(map);

      marker.bindPopup(
        `<strong style="color: ${markerData.color};">${markerData.title}</strong><br />${markerData.animal || markerData.disease}${
          markerData.farm ? `<br />${markerData.farm}, ${markerData.area} · ${markerData.affectedAnimals} affected` : ''
        }`
      );
      marker.on('click', () => {
        if (onSelectDisease && markerData.type === 'DISEASE') onSelectDisease(markerData);
      });
    });

    return () => map.remove();
  }, [apiKey, center.lat, center.lng, zoom, onSelectDisease]);

  const openGoogleMapsDirections = (lat, lng) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  return (
    <div className="bg-slate-900 rounded-2xl shadow-xl border border-slate-800 p-4 text-white space-y-3 relative overflow-hidden">
      {/* Map Control Bar */}
      <div className="flex items-center justify-between bg-slate-950/90 backdrop-blur-md p-3 rounded-xl border border-slate-800 text-xs">
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-emerald-400" />
          <span className="font-extrabold text-emerald-300">Google Maps GIS Interface</span>
          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-700 px-2 py-0.5 rounded font-bold">
            {apiKey ? 'API SDK LIVE' : 'INTERACTIVE GIS TILE'}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => openGoogleMapsDirections(20.0059, 73.7933)}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded-lg flex items-center space-x-1 shadow-sm transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>OPEN IN GOOGLE MAPS</span>
          </button>
        </div>
      </div>

      {/* Map Canvas / Embed View */}
      <div className="w-full h-80 rounded-xl overflow-hidden border border-slate-800 relative bg-emerald-950/20">
        {apiKey ? (
          <div ref={mapRef} className="w-full h-full" />
        ) : (
          <div ref={fallbackMapRef} className="w-full h-full" aria-label="Interactive disease map" />
        )}
      </div>

      {/* Map Footer Legend */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
            <span>Critical area</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <span>Disease case</span>
          </span>
        </div>
        <span className="text-emerald-400 font-bold">Maharashtra disease surveillance grid</span>
      </div>
    </div>
  );
};
