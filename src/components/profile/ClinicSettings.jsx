import React, { useState } from 'react';
import { Building2, MapPin, Compass } from 'lucide-react';
import { doctorProfile } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';

export const ClinicSettings = () => {
  const [clinicName, setClinicName] = useState(doctorProfile.clinicName);
  const [radius, setRadius] = useState(doctorProfile.serviceRadius);
  const [address, setAddress] = useState(doctorProfile.baseAddress);
  const { addToast } = useToast();

  const handleUpdateLocation = () => {
    addToast("Clinic base GPS coordinates synced with district GIS registry.", "success");
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e5e2e1] p-5 shadow-xs">
      <div className="flex items-center gap-2 mb-5">
        <Building2 className="w-5 h-5 text-[#012d1d]" />
        <h2 className="text-lg font-extrabold text-[#012d1d]">
          🏥 Primary Clinic / Base Station
        </h2>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs md:text-sm">
        <div>
          <label className="text-[#717973] font-bold block mb-1">
            Clinic / Command Center Name
          </label>
          <input
            type="text"
            value={clinicName}
            onChange={(e) => setClinicName(e.target.value)}
            className="w-full border border-[#e5e2e1] rounded-xl p-3 bg-[#f6f3f2] font-semibold outline-none focus:border-[#012d1d]"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-[#717973] font-bold">
              Emergency Service Radius
            </label>
            <span className="text-[#012d1d] font-extrabold bg-[#cce6d0] px-2.5 py-0.5 rounded-full text-xs">
              {radius} km
            </span>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full accent-[#012d1d] cursor-pointer mt-3"
          />
          <div className="flex justify-between text-[10px] text-[#717973] mt-1 font-semibold">
            <span>5 km</span>
            <span>50 km</span>
            <span>100 km</span>
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="text-[#717973] font-bold block mb-1">
            Official Base Address
          </label>
          <textarea
            rows="3"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border border-[#e5e2e1] rounded-xl p-3 bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
          ></textarea>
        </div>

        <div className="md:col-span-2 flex items-center justify-between pt-2 border-t border-[#f0eded]">
          <span className="text-xs text-[#717973] font-mono">
            GPS: 19.9975° N, 73.7898° E
          </span>

          <button
            type="button"
            onClick={handleUpdateLocation}
            className="px-4 py-2 rounded-xl bg-[#f6f3f2] hover:bg-[#cce6d0] text-[#012d1d] font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Update GIS Location</span>
          </button>
        </div>
      </div>
    </div>
  );
};
