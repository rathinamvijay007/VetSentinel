import React, { useState } from 'react';
import { Clock, Calendar, CheckSquare } from 'lucide-react';
import { doctorProfile } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';

export const AvailabilitySettings = () => {
  const [schedule, setSchedule] = useState(doctorProfile.availability);
  const { addToast } = useToast();

  const handleToggleDay = (dayName) => {
    setSchedule(prev => prev.map(item =>
      item.day === dayName ? { ...item, enabled: !item.enabled } : item
    ));
  };

  const handleTimeChange = (dayName, field, value) => {
    setSchedule(prev => prev.map(item =>
      item.day === dayName ? { ...item, [field]: value } : item
    ));
  };

  const handleApplyToAll = () => {
    const monday = schedule.find(s => s.day === 'Monday') || { start: '09:00', end: '18:00' };
    setSchedule(prev => prev.map(item =>
      item.day === 'Sunday' ? item : { ...item, enabled: true, start: monday.start, end: monday.end }
    ));
    addToast("Monday working hours applied across all weekdays (Mon-Sat).", "info");
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e5e2e1] p-5 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#012d1d]" />
          <h2 className="text-lg font-extrabold text-[#012d1d]">
            🕒 Regular Weekly Availability
          </h2>
        </div>

        <button
          type="button"
          onClick={handleApplyToAll}
          className="text-xs bg-[#cce6d0] text-[#012d1d] hover:bg-[#1b4332] hover:text-white font-extrabold px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
        >
          Apply Mon hours to all
        </button>
      </div>

      <div className="space-y-2.5">
        {schedule.map((item) => (
          <div
            key={item.day}
            className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-xl border transition-all ${
              item.enabled
                ? 'bg-[#f6f3f2] border-[#e5e2e1]'
                : 'bg-gray-50 border-gray-200 opacity-60'
            }`}
          >
            <label className="flex items-center gap-3 cursor-pointer font-bold text-sm text-[#012d1d]">
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={() => handleToggleDay(item.day)}
                className="w-4 h-4 accent-[#012d1d] rounded cursor-pointer"
              />
              <span>{item.day}</span>
            </label>

            {item.enabled ? (
              <div className="flex items-center gap-2 mt-2 sm:mt-0">
                <input
                  type="time"
                  value={item.start}
                  onChange={(e) => handleTimeChange(item.day, 'start', e.target.value)}
                  className="border border-[#e5e2e1] bg-white rounded-lg p-1.5 text-xs font-semibold outline-none focus:border-[#012d1d]"
                />
                <span className="text-xs text-[#717973] font-medium">to</span>
                <input
                  type="time"
                  value={item.end}
                  onChange={(e) => handleTimeChange(item.day, 'end', e.target.value)}
                  className="border border-[#e5e2e1] bg-white rounded-lg p-1.5 text-xs font-semibold outline-none focus:border-[#012d1d]"
                />
              </div>
            ) : (
              <span className="text-xs font-semibold text-[#717973] mt-1 sm:mt-0">
                Unavailable
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
