import React from 'react';
import { EmergencyBanner } from '../components/dashboard/EmergencyBanner';
import { KPICards } from '../components/dashboard/KPICard';
import { PriorityCaseCard } from '../components/dashboard/PriorityCaseCard';
import { ScheduleTimeline } from '../components/dashboard/ScheduleTimeline';
import { doctorProfile } from '../data/mockData';

export const Dashboard = ({ setActiveTab, onSelectCase }) => {
  const firstName = doctorProfile.name.split(' ')[1] || doctorProfile.name;

  return (
    <section className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl md:text-4xl font-extrabold text-[#012d1d] tracking-tight">
          Good morning, Dr. {firstName} 👋
        </h1>
        <p className="text-sm md:text-base text-[#717973] font-medium mt-1">
          Monitor livestock cases and respond to emergencies near you.
        </p>
      </div>

      {/* Emergency Banner Alert */}
      <EmergencyBanner onViewCases={() => setActiveTab('emergency')} />

      {/* KPI Stats Grid */}
      <KPICards onEmergencyClick={() => setActiveTab('emergency')} />

      {/* Dashboard Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6 pt-2">
        <div className="lg:col-span-2">
          <PriorityCaseCard
            onOpenCase={(caseId) => {
              if (onSelectCase) onSelectCase(caseId);
              setActiveTab('emergency');
            }}
            onViewAll={() => setActiveTab('emergency')}
          />
        </div>

        <div>
          <ScheduleTimeline />
        </div>
      </div>
    </section>
  );
};
