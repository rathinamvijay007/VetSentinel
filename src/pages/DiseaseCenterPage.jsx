import React, { useState } from 'react';
import {
  Stethoscope,
  MapPin,
  Flame,
  Search,
  Filter,
  ShieldAlert,
  Layers,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { mockDiseasesDB, initialDiseaseCases, mockOutbreaks, diseaseMapCases } from '../data/mockData';
import { GoogleMapView } from '../components/map/GoogleMapView';

export const DiseaseCenterPage = ({ setActivePage, setSelectedCaseId }) => {
  const [activeTab, setActiveTab] = useState('map'); // 'map', 'all-diseases', 'viral', 'bacterial', 'zoonotic', 'outbreaks'
  const [search, setSearch] = useState('');
  const [selectedDiseasePin, setSelectedDiseasePin] = useState(mockDiseasesDB[0]);

  // Filter diseases by search and tab
  const getFilteredDiseases = () => {
    let result = [...mockDiseasesDB];
    if (activeTab === 'viral') {
      result = result.filter((d) => d.category.toLowerCase().includes('viral'));
    } else if (activeTab === 'bacterial') {
      result = result.filter((d) => d.category.toLowerCase().includes('bacterial'));
    } else if (activeTab === 'zoonotic') {
      result = result.filter((d) => d.category.toLowerCase().includes('zoonotic'));
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
      );
    }
    return result;
  };

  const filteredDiseases = getFilteredDiseases();

  return (
    <div className="min-w-0 space-y-6 overflow-x-auto">
      {/* Page Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
            <Stethoscope className="w-6 h-6 text-[#012d1d]" />
            <span>Livestock Disease Center & GIS Outbreak Intelligence</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time disease mapping, category breakdowns, clinical protocols, and specialist qualification requirements.
          </p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search disease, category, symptoms..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* DEDICATED DISEASE NAVIGATION BAR */}
      <div className="bg-[#012d1d] text-white rounded-2xl p-2 shadow-md flex items-center justify-between gap-2">
        <div className="flex items-center flex-wrap gap-1 w-full">
          {[
            { id: 'map', label: '🗺️ Disease GIS Map', icon: MapPin },
            { id: 'all-diseases', label: '📋 All Diseases Directory', icon: BookOpen },
            { id: 'viral', label: '🦠 Viral Infections', icon: Filter },
            { id: 'bacterial', label: '🧫 Bacterial Infections', icon: Filter },
            { id: 'zoonotic', label: '☣️ Zoonotic Diseases', icon: ShieldAlert },
            { id: 'outbreaks', label: '🔥 Outbreak Hotspots', icon: Flame },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                  isActive
                    ? 'bg-emerald-500 text-[#012d1d] shadow-sm scale-[1.02]'
                    : 'text-emerald-200 hover:bg-[#1b4332] hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB CONTENT: DISEASE GIS MAP VIEW */}
      {activeTab === 'map' && (
        <>
        <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6">
          {/* Google Maps View Component */}
          <div className="min-w-0 lg:col-span-1">
            <GoogleMapView
              center={{ lat: 19.9975, lng: 73.7898 }}
              selectedDisease={selectedDiseasePin}
              onSelectDisease={(pin) => {
                const found = mockDiseasesDB.find((d) => d.name.toLowerCase().includes(pin.disease.toLowerCase()));
                if (found) setSelectedDiseasePin(found);
              }}
            />
          </div>

          {/* Right Selected Disease Information Card */}
          <div className="min-w-0 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[10px] font-extrabold text-[#012d1d] uppercase tracking-wider block">
                  {selectedDiseasePin?.category}
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">{selectedDiseasePin?.name}</h3>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold block">Required Expertise:</span>
                  <span className="font-bold text-slate-800">{selectedDiseasePin?.requiredSpecialization}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Required Qualification:</span>
                  <span className="font-bold text-emerald-800 font-mono">{selectedDiseasePin?.requiredQualification}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Severity Rating:</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${selectedDiseasePin?.severity === 'CRITICAL' ? 'bg-red-600 text-white' : 'bg-amber-500 text-slate-950'}`}>
                    {selectedDiseasePin?.severity}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Clinical Symptoms:</span>
                  <p className="text-slate-600 leading-relaxed mt-0.5">{selectedDiseasePin?.description}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Treatment Level:</span>
                  <p className="text-emerald-900 font-bold mt-0.5">{selectedDiseasePin?.recommendedTreatmentLevel}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Reported animal cases by area</h2>
              <p className="text-xs text-slate-500 mt-0.5">{diseaseMapCases.length} geocoded records shown as individual markers on the live map.</p>
            </div>
            <span className="text-xs font-bold text-slate-600">{diseaseMapCases.reduce((total, item) => total + item.affectedAnimals, 0)} animals affected</span>
          </div>
          <div className="divide-y divide-slate-100">
            {diseaseMapCases.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  const disease = mockDiseasesDB.find((record) => item.disease.toLowerCase().includes(record.name.split(' (')[0].toLowerCase()));
                  if (disease) setSelectedDiseasePin(disease);
                }}
                className="w-full px-5 py-3 flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-1 text-left hover:bg-slate-50 transition-colors"
              >
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.severity === 'CRITICAL' ? 'bg-red-600' : item.severity === 'HIGH' ? 'bg-orange-500' : item.severity === 'MEDIUM' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                <span className="w-20 text-xs font-bold text-slate-500">#{item.caseNumber}</span>
                <span className="min-w-40 flex-1 text-xs font-bold text-slate-900">{item.disease}</span>
                <span className="text-xs text-slate-600">{item.animal}</span>
                <span className="text-xs text-slate-500">{item.area}</span>
                <span className="text-xs font-semibold text-slate-700">{item.affectedAnimals} affected</span>
              </button>
            ))}
          </div>
        </section>
        </>
      )}

      {/* TAB CONTENT: DISEASE DIRECTORY / CATEGORY VIEWS */}
      {activeTab !== 'map' && activeTab !== 'outbreaks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDiseases.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3 hover:shadow-md transition-all">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-extrabold text-[#012d1d] uppercase tracking-wider block">
                    {d.category}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900">{d.name}</h3>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${d.severity === 'CRITICAL' ? 'bg-red-600 text-white' : d.severity === 'HIGH' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'}`}>
                  {d.severity}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <div>Required Expertise: <strong className="text-slate-900">{d.requiredSpecialization}</strong></div>
                <div>Qualification: <strong className="text-emerald-800">{d.requiredQualification}</strong></div>
                <div>Recommended Action: <strong>{d.recommendedTreatmentLevel}</strong></div>
                <p className="text-[11px] text-slate-500 pt-1 line-clamp-2">{d.description}</p>
              </div>

              <button
                onClick={() => {
                  setSelectedDiseasePin(d);
                  setActiveTab('map');
                }}
                className="w-full py-2 bg-slate-100 hover:bg-[#012d1d] text-slate-800 hover:text-white font-bold text-xs rounded-xl border border-slate-200 flex items-center justify-center space-x-1.5 transition-all"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>LOCATE ON GIS MAP</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB CONTENT: OUTBREAK HOTSPOTS */}
      {activeTab === 'outbreaks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mockOutbreaks.map((ob) => (
            <div key={ob.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{ob.district}</span>
                  <h3 className="font-bold text-sm text-slate-900">{ob.disease}</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-red-600 text-white animate-pulse">
                  {ob.severity}
                </span>
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <div>Cluster Center: <strong>{ob.clusterCenter}</strong></div>
                <div>Active Cases: <strong className="text-red-600">{ob.activeCases} Cases ({ob.affectedFarms} Farms)</strong></div>
                <div>Epidemic Trend: <strong className="text-red-700">{ob.trend}</strong></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
