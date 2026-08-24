import React, { useState, useEffect } from 'react';
import { Search, Filter, AlertTriangle, ArrowRight, MapPin, Activity, Stethoscope } from 'lucide-react';
import { SeverityBadge } from '../components/cases/SeverityBadge';
import { caseService } from '../services/caseService';

export const CasesPage = ({ setActivePage, setSelectedCaseId, criticalOnly = false }) => {
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [speciesFilter, setSpeciesFilter] = useState('All');

  useEffect(() => {
    fetchCases();
  }, [search, severityFilter, statusFilter, speciesFilter, criticalOnly]);

  const fetchCases = async () => {
    const data = await caseService.getCases({
      search,
      severity: criticalOnly ? 'Critical' : severityFilter,
      status: statusFilter,
      species: speciesFilter,
    });
    setCases(data);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            {criticalOnly ? 'Critical Cases' : 'Disease Cases Management'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {criticalOnly
              ? 'Urgent cases requiring immediate triage and veterinary response.'
              : 'Filter by severity, status, and species. Prioritize critical emergency triages.'}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search farmer, case #, tag ID..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        {/* Severity Filter */}
        <div>
          <select
            value={criticalOnly ? 'Critical' : severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            disabled={criticalOnly}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-700"
          >
            <option value={criticalOnly ? 'Critical' : 'All'}>
              Severity: {criticalOnly ? 'Critical only' : 'All'}
            </option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-700"
          >
            <option value="All">Status: All</option>
            <option value="Assigned">Assigned</option>
            <option value="Accepted">Accepted</option>
            <option value="Transferred">Transferred</option>
            <option value="Under_Treatment">Under Treatment</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {/* Species Filter */}
        <div>
          <select
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none font-semibold text-slate-700"
          >
            <option value="All">Species: All</option>
            <option value="Cow">Cow</option>
            <option value="Buffalo">Buffalo</option>
            <option value="Goat">Goat</option>
            <option value="Sheep">Sheep</option>
            <option value="Poultry">Poultry</option>
          </select>
        </div>
      </div>

      {/* Cases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cases.map((c) => (
          <div
            key={c.id}
            className={`bg-white rounded-2xl shadow-sm border p-5 transition-all hover:shadow-md ${
              c.severity === 'CRITICAL'
                ? 'border-red-500 ring-1 ring-red-500/30'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <span className="font-black text-xs text-slate-900">CASE #{c.caseNumber}</span>
              <SeverityBadge severity={c.severity} />
            </div>

            <div className="space-y-2 mb-4">
              <h3 className="font-bold text-sm text-slate-900">{c.suspectedDisease}</h3>
              <p className="text-xs text-slate-600">
                Patient: <strong>{c.patient.species} ({c.patient.breed})</strong> • Tag: {c.patient.tagNumber}
              </p>
              <p className="text-xs text-slate-600">
                Farmer: <strong>{c.farmer.name}</strong> ({c.farmer.farmName})
              </p>
              <div className="flex items-center space-x-2 text-[11px] text-slate-500 pt-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>{c.farmer.village}, {c.farmer.district} ({c.distanceKm} km away)</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase">{c.status}</span>
              <button
                onClick={() => {
                  setSelectedCaseId(c.id);
                  setActivePage('case-detail');
                }}
                className="px-3 py-1.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-[10px] font-bold rounded-lg shadow-sm flex items-center space-x-1 transition-all"
              >
                <span>VIEW DETAILS</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
