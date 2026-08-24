import React, { useState } from 'react';
import { Bell, ShieldAlert, Calendar, MessageSquare } from 'lucide-react';
import { doctorProfile } from '../../data/mockData';

export const AlertPreferences = () => {
  const [prefs, setPrefs] = useState(doctorProfile.alertPreferences);

  const handleToggle = (key) => {
    setPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e5e2e1] p-5 shadow-xs">
      <div className="flex items-center gap-2 mb-5">
        <Bell className="w-5 h-5 text-[#012d1d]" />
        <h2 className="text-lg font-extrabold text-[#012d1d]">
          🔔 Emergency Alert Preferences
        </h2>
      </div>

      <div className="space-y-4">
        <label className="flex justify-between items-center cursor-pointer p-3 rounded-xl hover:bg-[#f6f3f2] transition-colors">
          <div className="pr-4">
            <p className="font-extrabold text-sm text-[#012d1d] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#ba1a1a]" />
              Emergency Outbreak Alerts
            </p>
            <p className="text-xs text-[#717973] mt-0.5 font-medium">
              Receive immediate high-risk case notifications within your service radius.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.outbreakAlerts}
            onChange={() => handleToggle('outbreakAlerts')}
            className="w-5 h-5 accent-[#012d1d] cursor-pointer shrink-0"
          />
        </label>

        <label className="flex justify-between items-center cursor-pointer p-3 rounded-xl hover:bg-[#f6f3f2] transition-colors border-t border-[#f0eded]">
          <div className="pr-4">
            <p className="font-extrabold text-sm text-[#012d1d] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#012d1d]" />
              New Appointment Requests
            </p>
            <p className="text-xs text-[#717973] mt-0.5 font-medium">
              Get notified when a farmer or dairy manager schedules a visit.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.appointmentRequests}
            onChange={() => handleToggle('appointmentRequests')}
            className="w-5 h-5 accent-[#012d1d] cursor-pointer shrink-0"
          />
        </label>

        <label className="flex justify-between items-center cursor-pointer p-3 rounded-xl hover:bg-[#f6f3f2] transition-colors border-t border-[#f0eded]">
          <div className="pr-4">
            <p className="font-extrabold text-sm text-[#012d1d] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#012d1d]" />
              Direct Messages & Dispatch Logs
            </p>
            <p className="text-xs text-[#717973] mt-0.5 font-medium">
              Messages from command center or active Pashu Sakhi field workers.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.directMessages}
            onChange={() => handleToggle('directMessages')}
            className="w-5 h-5 accent-[#012d1d] cursor-pointer shrink-0"
          />
        </label>
      </div>
    </div>
  );
};
