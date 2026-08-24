import React from 'react';
import { User, MapPin, WifiOff, SmartphoneNfc } from 'lucide-react';

export const FarmerDetailsCard = ({ farmer }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#e5e2e1] p-5 shadow-xs">
      <div className="flex items-center gap-2 mb-4">
        <User className="w-5 h-5 text-[#012d1d]" />
        <h2 className="font-extrabold text-lg text-[#012d1d]">
          Farmer Details
        </h2>
      </div>

      <div className="space-y-3.5 text-sm">
        <div className="flex justify-between items-center pb-2 border-b border-[#f0eded]">
          <span className="text-[#717973] font-semibold">Farmer Name</span>
          <b className="text-[#012d1d] font-bold">{farmer.name}</b>
        </div>

        <div className="flex justify-between items-center pb-2 border-b border-[#f0eded]">
          <span className="text-[#717973] font-semibold">Location</span>
          <b className="text-[#012d1d] font-bold flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#012d1d]" />
            {farmer.location}
          </b>
        </div>

        <div>
          <span className="text-[#717973] font-semibold block mb-2">
            Connectivity Constraints
          </span>

          <div className="flex flex-wrap gap-2">
            <span className="bg-[#ffdad6] text-[#ba1a1a] font-extrabold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-2xs">
              <SmartphoneNfc className="w-3.5 h-3.5" />
              <span>No Smartphone</span>
            </span>

            <span className="bg-[#ffdad6] text-[#ba1a1a] font-extrabold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-2xs">
              <WifiOff className="w-3.5 h-3.5" />
              <span>No Internet</span>
            </span>
          </div>

          <p className="text-[11px] text-[#717973] mt-2 italic bg-[#f6f3f2] p-2 rounded-lg">
            * Case reported via Pashu Sakhi local field relay network.
          </p>
        </div>
      </div>
    </div>
  );
};
