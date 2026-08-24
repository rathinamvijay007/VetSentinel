import React from 'react';
import { Clock, Calendar, CheckCircle2, AlertCircle, MapPin } from 'lucide-react';
import { todaySchedule } from '../../data/mockData';

export const ScheduleTimeline = () => {
  return (
    <div className="bg-white rounded-2xl border border-[#e5e2e1] p-5 shadow-xs">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#012d1d]" />
          <h2 className="text-xl font-bold text-[#012d1d]">
            Today's Schedule
          </h2>
        </div>
        <span className="text-xs bg-[#f6f3f2] font-semibold text-[#717973] px-2.5 py-1 rounded-full">
          24 Aug 2026
        </span>
      </div>

      <div className="relative border-l-2 border-[#e5e2e1] pl-5 ml-2 space-y-6">
        {todaySchedule.map((item) => {
          return (
            <div key={item.id} className="relative group">
              {/* Dot on line */}
              <div
                className={`absolute -left-[27px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                  item.isCurrent
                    ? 'bg-emerald-600 ring-4 ring-emerald-100 animate-ping'
                    : item.status === 'Completed'
                    ? 'bg-[#717973]'
                    : 'bg-[#1b4332]'
                }`}
              ></div>

              <p
                className={`text-xs font-bold ${
                  item.isCurrent ? 'text-[#012d1d]' : 'text-[#717973]'
                }`}
              >
                {item.time}
              </p>

              {item.isCurrent ? (
                <div className="bg-[#cce6d0]/40 border border-[#cce6d0] p-3.5 rounded-xl mt-1.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <p className="font-extrabold text-[#012d1d] text-sm">
                      {item.title}
                    </p>
                    <span className="bg-[#1b4332] text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  </div>
                  {item.subtitle && (
                    <p className="text-xs font-semibold text-[#1b4332] mt-0.5">
                      {item.subtitle}
                    </p>
                  )}
                  <p className="text-xs text-[#414844] mt-1 flex items-center gap-1 font-medium">
                    <MapPin className="w-3 h-3 text-[#012d1d]" />
                    {item.location}
                  </p>
                </div>
              ) : item.status === 'Completed' ? (
                <div className="mt-1">
                  <p className="font-medium text-sm text-[#717973] line-through flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline" />
                    {item.title}
                  </p>
                  <p className="text-xs text-[#717973]">{item.location}</p>
                </div>
              ) : (
                <div className="mt-1">
                  <p className="font-semibold text-sm text-[#012d1d]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#717973] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#717973]" />
                    {item.location}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
