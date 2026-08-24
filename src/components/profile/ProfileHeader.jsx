import React from 'react';
import { ShieldCheck, Award, FileText, CheckCircle2, Clock } from 'lucide-react';
import { doctorProfile } from '../../data/mockData';

export const ProfileHeader = () => {
  return (
    <div className="space-y-6">
      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-[#e5e2e1] p-6 text-center shadow-xs">
        <div className="w-28 h-28 mx-auto rounded-full bg-[#1b4332] text-white flex items-center justify-center text-3xl font-extrabold shadow-md ring-4 ring-[#cce6d0]">
          {doctorProfile.initials}
        </div>

        <h2 className="text-2xl font-extrabold text-[#012d1d] mt-4">
          {doctorProfile.name}
        </h2>

        <p className="text-sm text-[#717973] font-semibold">
          {doctorProfile.role}
        </p>

        <div className="mt-5 space-y-2">
          <div className="bg-[#cce6d0] text-[#012d1d] px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>✓ Verified Professional</span>
          </div>

          <div className="bg-[#ffdad6] text-[#ba1a1a] px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-2xs">
            <span className="w-2 h-2 bg-[#ba1a1a] rounded-full animate-ping"></span>
            <span>● Available for Emergency</span>
          </div>
        </div>
      </div>

      {/* Professional Details Card */}
      <div className="bg-white rounded-2xl border border-[#e5e2e1] p-5 shadow-xs">
        <h3 className="font-extrabold text-base text-[#012d1d] mb-4 pb-2 border-b border-[#f0eded]">
          Professional Credentials
        </h3>

        <div className="space-y-3.5 text-xs md:text-sm">
          <div>
            <span className="text-[#717973] font-medium block text-xs">Registration Number</span>
            <p className="font-mono font-bold text-[#012d1d] mt-0.5">{doctorProfile.registrationNumber}</p>
          </div>

          <div>
            <span className="text-[#717973] font-medium block text-xs">Qualifications</span>
            <p className="font-bold text-[#012d1d] mt-0.5">{doctorProfile.qualifications}</p>
          </div>

          <div>
            <span className="text-[#717973] font-medium block text-xs">Specialization</span>
            <p className="font-bold text-[#012d1d] mt-0.5">{doctorProfile.specialization}</p>
          </div>

          <div>
            <span className="text-[#717973] font-medium block text-xs">Clinical Experience</span>
            <p className="font-bold text-[#012d1d] mt-0.5">{doctorProfile.experience}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
