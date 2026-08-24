import React from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { ProfileHeader } from '../components/profile/ProfileHeader';
import { ClinicSettings } from '../components/profile/ClinicSettings';
import { AvailabilitySettings } from '../components/profile/AvailabilitySettings';
import { AlertPreferences } from '../components/profile/AlertPreferences';
import { useToast } from '../context/ToastContext';

export const Profile = () => {
  const { addToast } = useToast();

  const handleSaveProfile = () => {
    addToast("Profile changes & availability schedule saved successfully.", "success");
  };

  return (
    <section className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-[#012d1d] tracking-tight">
            Profile Settings
          </h1>
          <p className="text-sm md:text-base text-[#717973] font-medium mt-1">
            Manage your credentials, clinic location, availability matrix, and alerts.
          </p>
        </div>

        <button
          onClick={handleSaveProfile}
          className="bg-[#012d1d] hover:bg-[#1b4332] text-white px-6 py-3 rounded-xl font-extrabold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Doctor Avatar Card & Credentials */}
        <div className="lg:col-span-1">
          <ProfileHeader />
        </div>

        {/* Right Column: Settings & Availability */}
        <div className="lg:col-span-2 space-y-6">
          <ClinicSettings />
          <AvailabilitySettings />
          <AlertPreferences />
        </div>
      </div>
    </section>
  );
};
