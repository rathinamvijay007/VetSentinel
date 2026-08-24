import React from 'react';
import { HeartPulse, Tag, Calendar, UserCheck } from 'lucide-react';

export const PatientDetailsCard = ({ patient }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#e5e2e1] p-5 shadow-xs">
      <div className="flex items-center gap-2 mb-4">
        <HeartPulse className="w-5 h-5 text-[#012d1d]" />
        <h2 className="font-extrabold text-lg text-[#012d1d]">
          Patient Details
        </h2>
      </div>

      <div className="space-y-3.5 text-sm">
        <div className="flex justify-between items-center pb-2 border-b border-[#f0eded]">
          <span className="text-[#717973] font-semibold">Species</span>
          <b className="text-[#012d1d] font-bold">🐄 {patient.species}</b>
        </div>

        <div className="flex justify-between items-center pb-2 border-b border-[#f0eded]">
          <span className="text-[#717973] font-semibold">Age</span>
          <b className="text-[#012d1d] font-bold">{patient.age}</b>
        </div>

        <div className="flex justify-between items-center pb-2 border-b border-[#f0eded]">
          <span className="text-[#717973] font-semibold">Tag ID</span>
          <b className="font-mono text-xs bg-[#f6f3f2] px-2 py-0.5 rounded text-[#012d1d]">
            #{patient.id}
          </b>
        </div>

        <div className="flex justify-between items-center pt-1">
          <span className="text-[#717973] font-semibold">Reported By</span>
          <b className="text-[#012d1d] font-bold flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            {patient.reportedBy}
          </b>
        </div>
      </div>
    </div>
  );
};
