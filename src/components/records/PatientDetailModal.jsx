import React from 'react';
import { X, HeartPulse, User, MapPin, Calendar, FileText, Activity } from 'lucide-react';

export const PatientDetailModal = ({ patient, onClose }) => {
  if (!patient) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-[#e5e2e1] overflow-hidden">
        <div className="p-4 bg-[#012d1d] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-[#cce6d0]" />
            <h3 className="font-extrabold text-base">Patient Clinical Dossier</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 text-white/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="flex items-center justify-between pb-3 border-b border-[#f0eded]">
            <div>
              <h2 className="text-xl font-extrabold text-[#012d1d]">{patient.patientName}</h2>
              <p className="text-xs font-mono text-[#717973]">Tag ID: #{patient.id}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              patient.status === 'Emergency'
                ? 'bg-[#ffdad6] text-[#ba1a1a]'
                : patient.status === 'Follow-up'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}>
              {patient.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-[#f6f3f2] p-4 rounded-xl">
            <div>
              <span className="text-xs text-[#717973] font-semibold block">Farmer</span>
              <span className="font-bold text-[#012d1d]">{patient.farmerName}</span>
            </div>
            <div>
              <span className="text-xs text-[#717973] font-semibold block">Species & Breed</span>
              <span className="font-bold text-[#012d1d]">{patient.species} ({patient.breed || 'Standard'})</span>
            </div>
            <div>
              <span className="text-xs text-[#717973] font-semibold block">Age</span>
              <span className="font-bold text-[#012d1d]">{patient.age}</span>
            </div>
            <div>
              <span className="text-xs text-[#717973] font-semibold block">Last Visit</span>
              <span className="font-bold text-[#012d1d]">{patient.lastVisit}</span>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-[#012d1d] mb-1.5 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#012d1d]" />
              Diagnostic Symptoms & Treatment History
            </h4>
            <p className="p-3 bg-[#fcf9f8] border border-[#e5e2e1] rounded-xl text-xs md:text-sm text-[#414844] leading-relaxed">
              {patient.symptoms}
            </p>
          </div>

          <div className="pt-3 text-right border-t border-[#e5e2e1]">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#012d1d] text-white font-bold text-xs hover:bg-[#1b4332]"
            >
              Close Dossier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
