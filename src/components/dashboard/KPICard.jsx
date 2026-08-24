import React from 'react';
import { ClipboardList, AlertTriangle, Stethoscope, Clock } from 'lucide-react';
import { kpiStats } from '../../data/mockData';

export const KPICards = ({ onEmergencyClick }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
      {/* Card 1: New Cases */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-[#e5e2e1] hover:shadow-md transition-all duration-200">
        <div className="flex justify-between items-start">
          <div className="p-2.5 bg-[#f6f3f2] rounded-xl text-[#012d1d]">
            <ClipboardList className="w-5 h-5" />
          </div>
          <span className="text-xs bg-[#cce6d0] text-[#012d1d] font-bold px-2.5 py-1 rounded-full">
            {kpiStats.newCases.subtext}
          </span>
        </div>
        <p className="text-xs md:text-sm font-semibold text-[#717973] mt-5">
          New Cases
        </p>
        <p className="text-3xl md:text-4xl font-extrabold text-[#012d1d] mt-0.5 tracking-tight">
          {kpiStats.newCases.count}
        </p>
      </div>

      {/* Card 2: Emergency (Distinct Highlighted Red background) */}
      <div
        onClick={onEmergencyClick}
        className="bg-[#ffdad6]/40 p-5 rounded-2xl border border-[#ba1a1a]/30 shadow-xs hover:shadow-md hover:bg-[#ffdad6]/60 transition-all duration-200 cursor-pointer group"
      >
        <div className="flex justify-between items-start">
          <div className="p-2.5 bg-[#ba1a1a] rounded-xl text-white shadow-xs group-hover:scale-110 transition-transform">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <span className="text-xs bg-[#ba1a1a] text-white font-bold px-2 py-0.5 rounded-full animate-pulse">
            URGENT
          </span>
        </div>
        <p className="text-xs md:text-sm font-bold text-[#ba1a1a] mt-5">
          Emergency
        </p>
        <p className="text-3xl md:text-4xl font-extrabold text-[#ba1a1a] mt-0.5 tracking-tight">
          {kpiStats.emergencyCount}
        </p>
      </div>

      {/* Card 3: Today's Visits */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-[#e5e2e1] hover:shadow-md transition-all duration-200">
        <div className="p-2.5 bg-[#f6f3f2] rounded-xl text-[#4c6452] w-fit">
          <Stethoscope className="w-5 h-5" />
        </div>
        <p className="text-xs md:text-sm font-semibold text-[#717973] mt-5">
          Today's Visits
        </p>
        <p className="text-3xl md:text-4xl font-extrabold text-[#012d1d] mt-0.5 tracking-tight">
          {kpiStats.todaysVisits}
        </p>
      </div>

      {/* Card 4: Pending Follow-ups */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-[#e5e2e1] hover:shadow-md transition-all duration-200">
        <div className="p-2.5 bg-[#f6f3f2] rounded-xl text-[#717973] w-fit">
          <Clock className="w-5 h-5" />
        </div>
        <p className="text-xs md:text-sm font-semibold text-[#717973] mt-5">
          Pending Follow-ups
        </p>
        <p className="text-3xl md:text-4xl font-extrabold text-[#012d1d] mt-0.5 tracking-tight">
          {kpiStats.pendingFollowups}
        </p>
      </div>
    </div>
  );
};
