import React from 'react';
import { FullMapView } from '../components/map/FullMapView';

export const LiveMap = ({ setActiveTab, onSelectCase }) => {
  return (
    <section className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl md:text-4xl font-extrabold text-[#012d1d] tracking-tight">
          Live Emergency Map
        </h1>
        <p className="text-sm md:text-base text-[#717973] font-medium mt-1">
          Monitor livestock emergencies, field agents, and veterinary dispatch locations in real-time.
        </p>
      </div>

      <FullMapView
        onSelectCase={(caseId) => {
          if (onSelectCase) onSelectCase(caseId);
          setActiveTab('emergency');
        }}
      />
    </section>
  );
};
