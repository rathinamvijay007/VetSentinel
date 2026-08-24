import React from 'react';
import { MapPin, Navigation, ArrowRight, Activity, User, AlertCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const PriorityCaseCard = ({ onOpenCase, onViewAll }) => {
  const { addToast } = useToast();

  const handleNavigate = (e, farmName) => {
    e.stopPropagation();
    addToast(`Navigation route computed for ${farmName}. Live GPS activated.`, 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#ba1a1a]" />
          <h2 className="text-xl font-bold text-[#012d1d]">
            Priority Cases
          </h2>
        </div>
        <button
          onClick={onViewAll}
          className="text-xs md:text-sm text-[#012d1d] font-bold hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>View All ({3})</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Case 1: High Priority (Case #1023) */}
      <div
        onClick={() => onOpenCase('1023')}
        className="cursor-pointer bg-white rounded-2xl border border-[#e5e2e1] shadow-xs p-5 hover:shadow-lg transition-all duration-200 group border-l-4 border-l-[#ba1a1a]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#ffdad6] text-[#ba1a1a] text-xs px-2.5 py-1 rounded-md font-extrabold tracking-wide">
              HIGH PRIORITY
            </span>
            <span className="text-xs font-semibold text-[#717973]">
              Case #1023
            </span>
            <span className="text-xs bg-[#f6f3f2] text-[#414844] font-medium px-2.5 py-1 rounded-md flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#012d1d]" /> 6.2 km away
            </span>
          </div>

          <span className="text-xs font-semibold text-[#717973]">
            10:42 AM Today
          </span>
        </div>

        <h3 className="text-xl font-extrabold text-[#012d1d] group-hover:text-[#1b4332] transition-colors">
          Suspected Lumpy Skin Disease
        </h3>

        <div className="grid md:grid-cols-2 gap-3 mt-4 text-sm">
          <div className="flex items-center gap-2 text-[#414844] font-medium">
            <span>🐄</span>
            <span>Cow (4 yrs)</span>
          </div>

          <div className="flex items-center gap-2 text-[#414844] font-medium">
            <User className="w-4 h-4 text-[#717973]" />
            <span>Farmer: <strong>Kumar Farm</strong></span>
          </div>

          <div className="md:col-span-2 bg-[#f6f3f2] p-3 rounded-xl border border-[#e5e2e1] text-xs md:text-sm">
            <strong className="text-[#012d1d]">Reported Symptoms:</strong>{" "}
            <span className="text-[#414844]">High Fever, Skin nodules, Reduced milk yield</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#f0eded] flex items-center justify-between">
          <span className="text-xs text-[#717973] font-medium">
            Reported by: Pashu Sakhi Meena
          </span>

          <div className="flex gap-2">
            <button
              onClick={(e) => handleNavigate(e, "Kumar Farm")}
              className="px-3 py-1.5 rounded-lg border border-[#012d1d] text-[#012d1d] hover:bg-[#012d1d] hover:text-white text-xs font-bold transition-all flex items-center gap-1"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Navigate</span>
            </button>

            <button
              onClick={() => onOpenCase('1023')}
              className="px-4 py-1.5 rounded-lg bg-[#012d1d] text-white hover:bg-[#1b4332] text-xs font-bold shadow-xs transition-all flex items-center gap-1"
            >
              <span>Open Case</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Case 2: Medium Priority (Case #1024) */}
      <div
        onClick={() => onOpenCase('1024')}
        className="cursor-pointer bg-white rounded-2xl border border-[#e5e2e1] shadow-xs p-5 hover:shadow-md transition-all duration-200 border-l-4 border-l-[#00452e]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="bg-[#cce6d0] text-[#00452e] text-xs px-2.5 py-1 rounded-md font-bold">
              MEDIUM
            </span>
            <span className="text-xs font-semibold text-[#717973]">
              Case #1024
            </span>
            <span className="text-xs bg-[#f6f3f2] text-[#414844] font-medium px-2.5 py-1 rounded-md flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#012d1d]" /> 12.4 km away
            </span>
          </div>

          <span className="text-xs font-semibold text-[#717973]">
            09:15 AM
          </span>
        </div>

        <h3 className="text-lg font-bold text-[#012d1d]">
          Severe Lameness in Flock
        </h3>

        <div className="grid md:grid-cols-2 gap-3 mt-3 text-sm text-[#414844]">
          <div className="flex items-center gap-2">
            <span>🐑</span>
            <span>Sheep (Flock of 20)</span>
          </div>

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#717973]" />
            <span>Farmer: <strong>Singh</strong></span>
          </div>
        </div>

        <div className="mt-3 text-right">
          <button
            onClick={() => onOpenCase('1024')}
            className="text-xs text-[#012d1d] font-bold hover:underline"
          >
            Review Details →
          </button>
        </div>
      </div>
    </div>
  );
};
