import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Save, ShieldCheck, Stethoscope, Building, MapPin } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || 'Dr. Arun Kumar',
    email: user?.email || 'arun.kumar@vethealth.gov.in',
    phone: user?.phone || '+91 98765 10234',
    vetId: user?.vetId || 'VET-TN-2026-1023',
    registrationNumber: user?.registrationNumber || 'TN-VET-88421',
    qualification: user?.qualification || 'BVSc & AH',
    specialization: user?.specialization || 'Large Animal Medicine',
    experienceYears: user?.experienceYears || 8,
    clinicName: user?.clinicName || 'Nashik Veterinary Care Center',
    clinicAddress: user?.clinicAddress || 'Dindori Road, Nashik, Maharashtra',
    serviceRadiusKm: user?.serviceRadiusKm || 25,
  });

  const { addToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile(formData);
    addToast('Veterinarian profile & hospital credentials updated successfully!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Veterinarian Professional Profile</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage credentials, specialization, hospital details, and emergency service radius.
          </p>
        </div>
        <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
          <div className="w-10 h-10 rounded-full bg-[#012d1d] text-emerald-300 font-black text-sm flex items-center justify-center border border-emerald-500 shadow-sm">
            {formData.name
              ? formData.name
                  .replace(/^(dr\.|dr|mr\.|mr|ms\.|ms)\s+/i, '')
                  .split(' ')
                  .filter(Boolean)
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase()
              : 'VT'}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">{formData.name}</div>
            <div className="text-[10px] text-emerald-800 font-semibold">{formData.qualification}</div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        {/* Personal Details */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            Personal & Contact Credentials
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name:</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address:</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Phone:</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Professional & Qualifications */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            Professional Veterinary Accreditation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Registration Number:</label>
              <input
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-mono font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Qualification Degree:</label>
              <input
                type="text"
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Primary Specialization:</label>
              <input
                type="text"
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-semibold text-emerald-900"
              />
            </div>
          </div>
        </div>

        {/* Hospital & Service Radius */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            Hospital & Emergency Dispatch Settings
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hospital / Clinic Name:</label>
              <input
                type="text"
                value={formData.clinicName}
                onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-semibold"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Hospital Address:</label>
              <input
                type="text"
                value={formData.clinicAddress}
                onChange={(e) => setFormData({ ...formData, clinicAddress: e.target.value })}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2 transition-all"
          >
            <Save className="w-4 h-4 text-emerald-400" />
            <span>SAVE CHANGES</span>
          </button>
        </div>
      </form>
    </div>
  );
};
