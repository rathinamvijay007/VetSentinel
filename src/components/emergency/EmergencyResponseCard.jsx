import React from 'react';
import { Navigation, Car, Clock, MapPin } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { doctorProfile } from '../../data/mockData';

export const EmergencyResponseCard = ({ distance = "8.2 km", eta = "14 min" }) => {
  const { addToast } = useToast();

  const handleNavigateClick = () => {
    addToast("Navigation started to Kumar Farm. Turn-by-turn guidance active.", "success");
  };

  return (
    <div className="bg-[#1b4332]/10 border border-[#1b4332]/20 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <span className="text-xs text-[#717973] font-bold uppercase tracking-wider block">
          Closest Available Vet
        </span>

        <h3 className="text-lg md:text-xl font-extrabold text-[#012d1d] mt-0.5">
          {doctorProfile.name} (You)
        </h3>

        <div className="flex items-center gap-4 mt-2 text-xs md:text-sm font-bold text-[#1b4332]">
          <span className="flex items-center gap-1.5 bg-[#cce6d0] px-2.5 py-1 rounded-lg">
            <Car className="w-4 h-4 text-[#012d1d]" />
            ETA: {eta}
          </span>

          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-[#012d1d]" />
            {distance}
          </span>
        </div>
      </div>

      <button
        onClick={handleNavigateClick}
        className="w-full md:w-auto bg-[#012d1d] text-white hover:bg-[#1b4332] font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shrink-0"
      >
        <Navigation className="w-4 h-4" />
        <span>Navigate</span>
      </button>
    </div>
  );
};
