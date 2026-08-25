// ============================================
// PashuCare — Card Components (Stitch Design System)
// ID: 5861826288599815112
// ============================================

import { MapPin, Clock, ChevronRight, Phone, Star } from 'lucide-react';
import type { Animal, Appointment, Case, Alert, Vet } from '../types';
import { useTranslation } from '../i18n';

// ===================== Animal Card =====================

interface AnimalCardProps {
  animal: Animal;
  onClick?: () => void;
}

export function AnimalCard({ animal, onClick }: AnimalCardProps) {
  const { t } = useTranslation();

  const isHealthy = animal.status === 'healthy';
  const statusBg = isHealthy ? 'bg-[#34C759]' : 'bg-[#0066CC]';

  return (
    <div
      onClick={onClick}
      className="bg-[#ffffff] border border-[#e0e0e0] rounded-[18px] p-6 hover:scale-[0.98] transition-transform duration-200 cursor-pointer flex flex-col items-center text-center group relative shadow-sm"
      role="button"
      tabIndex={0}
      aria-label={`${animal.name}, ${(t.animalTypes as Record<string, string>)[animal.type] || animal.type}`}
    >
      <div className="relative w-28 h-28 mb-4">
        {animal.photoUrl ? (
          <img
            src={animal.photoUrl}
            alt={animal.name}
            className="w-full h-full object-cover rounded-full shadow-md group-hover:shadow-lg transition-shadow"
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              if (!img.dataset.fallback) {
                img.dataset.fallback = '1';
                img.src = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=400&q=80';
              }
            }}
          />
        ) : (
          <div className="w-full h-full rounded-full bg-[#f3f3f4] border border-[#e0e0e0] flex items-center justify-center text-[#004e9f] font-bold text-2xl">
            {animal.name.charAt(0)}
          </div>
        )}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-xs">
          <div className={`w-4 h-4 rounded-full ${statusBg}`} />
        </div>
      </div>

      <h3 className="font-bold text-xl text-[#1a1c1c] tracking-tight mb-1">{animal.name}</h3>
      <p className="font-normal text-sm text-[#86868b] mb-4">
        {(t.animalTypes as Record<string, string>)[animal.type] || animal.type} • {animal.breed}
      </p>

      <div className="w-full bg-[#f5f5f7] rounded-xl p-3 flex justify-between items-center mt-auto text-xs">
        <span className="text-[#636264]">{t.animals.animalId}:</span>
        <span className="font-semibold uppercase tracking-wider text-[#1a1c1c]">{animal.animalId}</span>
      </div>
    </div>
  );
}

// ===================== Appointment Card =====================

interface AppointmentCardProps {
  appointment: Appointment;
  onClick?: () => void;
  compact?: boolean;
}

export function AppointmentCard({ appointment, onClick, compact }: AppointmentCardProps) {
  const { t } = useTranslation();

  const isToday = appointment.date === new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow = appointment.date === tomorrow.toISOString().split('T')[0];
  const dateLabel = isToday ? t.appointment.today : isTomorrow ? t.appointment.tomorrow : appointment.date;

  const statusColors: Record<string, string> = {
    confirmed: 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
    pending: 'bg-blue-500/10 text-blue-700 border-blue-200',
    completed: 'bg-gray-500/10 text-gray-700 border-gray-200',
    cancelled: 'bg-red-500/10 text-red-700 border-red-200',
    rescheduled: 'bg-amber-500/10 text-amber-700 border-amber-200',
  };

  return (
    <div className="bg-[#ffffff] border border-[#e0e0e0] rounded-[18px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:border-[#0066cc]/40 transition-colors">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-bold text-[#0066cc] uppercase tracking-wide">
            {dateLabel} • {appointment.time}
          </span>
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusColors[appointment.status]}`}>
            {t.appointment.status[appointment.status]}
          </span>
        </div>
        <h3 className="font-bold text-[#1a1c1c] text-base">{appointment.vetName}</h3>
        <p className="text-xs text-[#86868b]">{appointment.vetClinicName}</p>
        {!compact && (
          <p className="text-xs text-[#414753] mt-2 bg-[#f5f5f7] p-2.5 rounded-xl border border-[#e0e0e0]/60">
            {appointment.reason}
          </p>
        )}
      </div>

      {onClick && (
        <button
          onClick={onClick}
          className="bg-[#fafafc] text-[#1a1c1c] border border-[#e0e0e0] px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#f3f3f4] transition-colors self-start sm:self-center"
        >
          {t.animals.viewDetails}
        </button>
      )}
    </div>
  );
}

// ===================== Case Card =====================

interface CaseCardProps {
  caseData: Case;
  onClick?: () => void;
}

export function CaseCard({ caseData, onClick }: CaseCardProps) {
  const { t } = useTranslation();
  const statusLabel = t.cases.timeline[caseData.status] || caseData.status;

  const updatedDate = new Date(caseData.updatedAt);
  const isToday = updatedDate.toDateString() === new Date().toDateString();
  const timeStr = updatedDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = isToday ? `Today, ${timeStr}` : updatedDate.toLocaleDateString('en-IN');

  return (
    <div className="bg-[#ffffff] border border-[#e0e0e0] rounded-[18px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:border-[#0066cc]/40 transition-colors">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-mono text-xs font-bold text-[#004e9f] bg-[#dfe8ff] px-2 py-0.5 rounded-full">
            {caseData.caseNumber}
          </span>
          <span className="bg-[#f5f5f7] text-[#1a1c1c] text-xs font-medium px-2.5 py-0.5 rounded-full border border-[#e0e0e0]">
            {statusLabel}
          </span>
        </div>
        <h3 className="font-bold text-[#1a1c1c] text-base mt-2">{caseData.animalName}</h3>
        {caseData.aiAssessment && (
          <p className="text-xs text-[#86868b] mt-0.5">{caseData.aiAssessment.possibleCondition}</p>
        )}
        <p className="text-xs text-[#86868b] mt-2 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-[#414753]" />
          {t.cases.lastUpdated}: {dateStr}
        </p>
      </div>

      {onClick && (
        <button
          onClick={onClick}
          className="bg-[#0066cc] text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#004e9f] transition-all hover:scale-95 self-start sm:self-center"
        >
          {t.cases.trackCase}
        </button>
      )}
    </div>
  );
}

// ===================== Health Alert Card =====================

interface HealthAlertCardProps {
  alert: Alert;
  onClick?: () => void;
  compact?: boolean;
}

export function HealthAlertCard({ alert, onClick, compact }: HealthAlertCardProps) {
  const { t } = useTranslation();
  const isHigh = alert.severity === 'high';

  return (
    <div
      className={`bg-[#ffffff] border rounded-[18px] p-5 shadow-sm transition-all ${
        isHigh ? 'border-l-4 border-l-[#d70015] border-[#e0e0e0]' : 'border-l-4 border-l-[#0066cc] border-[#e0e0e0]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                isHigh ? 'text-[#d70015]' : 'text-[#0066cc]'
              }`}
            >
              {alert.type === 'disease'
                ? t.healthAlert.diseaseAlert
                : alert.type === 'vaccination'
                ? t.alerts.vaccinationReminders
                : t.alerts.seasonalTips}
            </span>
            {alert.distance && (
              <span className="text-xs text-[#86868b]">
                • {alert.distance} km {t.healthAlert.distanceFromFarm}
              </span>
            )}
          </div>
          <h3 className="font-bold text-[#1a1c1c] text-base">{alert.title}</h3>
          {!compact && <p className="text-xs text-[#414753] mt-1">{alert.description}</p>}
        </div>

        {onClick && (
          <button
            onClick={onClick}
            className="bg-[#fafafc] text-[#1a1c1c] border border-[#e0e0e0] px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#f3f3f4] transition-colors shrink-0"
          >
            {t.healthAlert.viewAlert}
          </button>
        )}
      </div>
    </div>
  );
}

// ===================== Vet Card =====================

interface VetCardProps {
  vet: Vet;
  onClick?: () => void;
  onCall?: () => void;
  onBook?: () => void;
  onDirections?: () => void;
}

export function VetCard({ vet, onClick, onCall, onBook }: VetCardProps) {
  return (
    <div className="bg-[#ffffff] rounded-[18px] p-5 border border-[#e0e0e0] hover:shadow-lg transition-all duration-300 group relative overflow-hidden flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-3">
          <div className="flex gap-3 items-center">
            <div className="w-12 h-12 rounded-full bg-[#f3f3f4] overflow-hidden border border-[#e0e0e0] flex-shrink-0 flex items-center justify-center font-bold text-[#004e9f]">
              {vet.photoUrl ? (
                <img src={vet.photoUrl} alt={vet.name} className="w-full h-full object-cover" />
              ) : (
                vet.name.charAt(0)
              )}
            </div>
            <div>
              <h3
                onClick={onClick}
                className="font-bold text-base text-[#1a1c1c] leading-tight hover:text-[#0066cc] cursor-pointer transition-colors"
              >
                {vet.name}
              </h3>
              <p className="text-xs text-[#414753] capitalize">{vet.type.replace('_', ' ')}</p>
            </div>
          </div>
          <div className="bg-[#f3f3f4] px-2.5 py-1 rounded-md text-[#1a1c1c] flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-[#0066cc] text-[#0066cc]" />
            <span className="text-xs font-semibold">{vet.rating || 4.8}</span>
          </div>
        </div>

        <div className="flex gap-4 mb-4 text-xs text-[#414753]">
          {vet.distance !== undefined && (
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#86868b]" />
              <span>{vet.distance} mi</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#86868b]" />
            <span>{vet.isOpen ? 'Available' : 'Closed'}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onBook || onClick}
          className="flex-1 bg-[#0066cc] text-white hover:bg-[#004e9f] transition-transform duration-200 active:scale-95 py-2.5 rounded-full font-semibold text-xs text-center shadow-sm"
        >
          Book Visit
        </button>
        <button
          onClick={onCall}
          className="w-10 h-10 flex items-center justify-center bg-[#fafafc] text-[#1a1c1c] border border-[#e0e0e0] hover:bg-[#f3f3f4] transition-colors rounded-full flex-shrink-0"
        >
          <Phone className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ===================== Quick Action Card =====================

interface QuickActionProps {
  label: string;
  onClick: () => void;
  badge?: number;
}

export function QuickActionCard({ label, onClick, badge }: QuickActionProps) {
  return (
    <button
      onClick={onClick}
      className="bg-[#ffffff] border border-[#e0e0e0] rounded-[18px] p-4 flex items-center justify-between text-left hover:bg-[#f5f5f7] transition-all"
      aria-label={label}
    >
      <span className="text-sm font-semibold text-[#1a1c1c]">{label}</span>
      <div className="flex items-center gap-2">
        {badge !== undefined && badge > 0 && (
          <span className="bg-[#d70015] text-white text-xs font-bold rounded-full px-2 py-0.5">
            {badge}
          </span>
        )}
        <ChevronRight className="w-4 h-4 text-[#86868b]" />
      </div>
    </button>
  );
}
