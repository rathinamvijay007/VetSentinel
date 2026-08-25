// ============================================
// PashuCare — Cases, Case Details, Appointment Details, Profile Pages
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, Phone, MapPin, Check, LogOut, ArrowLeft, ShieldAlert } from 'lucide-react';
import { useTranslation, languageNames, availableLanguages } from '../i18n';
import { useAuthStore, useAccessibilityStore, useToastStore } from '../stores';
import { appointmentApi, caseApi } from '../services/api';
import { CaseCard } from '../components/cards';
import { LoadingSpinner, RiskBadge } from '../components/ui';
import type { Appointment, Case, Language } from '../types';

// ===================== Appointment Detail Page =====================

export function AppointmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [apt, setApt] = useState<Appointment | null>(null);
  const addToast = useToastStore((s) => s.addToast);

  useEffect(() => {
    appointmentApi.getById(id!).then((a) => setApt(a || null));
  }, [id]);

  if (!apt) return <LoadingSpinner text="Loading appointment details..." />;

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto gap-6 pb-12">
      <div className="flex items-center gap-4 pb-6 border-b border-[#e0e0e0]">
        <button
          onClick={() => navigate('/appointments')}
          className="p-2 rounded-full bg-[#f3f3f4] text-[#1a1c1c] hover:bg-[#e0e0e0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-[#1a1c1c] tracking-tight">Appointment Details</h1>
          <p className="text-sm text-[#86868b] mt-0.5">Booking Reference ID: {apt.id}</p>
        </div>
      </div>

      <div className="bg-white rounded-[18px] border border-[#e0e0e0] p-6 space-y-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#414753]">Visit Status</span>
          <span className="bg-[#dfe8ff] text-[#004e9f] px-3 py-1 rounded-full text-xs font-semibold capitalize">
            {apt.status}
          </span>
        </div>

        <dl className="divide-y divide-[#e0e0e0]/60 text-sm">
          <div className="py-3 flex justify-between">
            <dt className="text-[#86868b]">Scheduled Date & Time</dt>
            <dd className="font-semibold text-[#1a1c1c]">{apt.date} at {apt.time}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-[#86868b]">Veterinarian</dt>
            <dd className="font-semibold text-[#1a1c1c]">{apt.vetName}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-[#86868b]">Clinic / Hospital</dt>
            <dd className="text-[#414753]">{apt.vetClinicName}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-[#86868b]">Reason for Visit</dt>
            <dd className="text-[#1a1c1c] font-medium">{apt.reason}</dd>
          </div>
        </dl>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#e0e0e0]">
          <button
            onClick={() => window.open(`tel:${apt.vetPhone}`)}
            className="bg-[#fafafc] text-[#1a1c1c] border border-[#e0e0e0] px-4 py-2.5 rounded-full text-xs font-semibold hover:bg-[#f3f3f4] flex items-center justify-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call</span>
          </button>
          <button
            onClick={() =>
              window.open(`https://maps.google.com/?q=${apt.vetLocation?.latitude || 12.2253},${apt.vetLocation?.longitude || 79.0747}`)
            }
            className="bg-[#fafafc] text-[#1a1c1c] border border-[#e0e0e0] px-4 py-2.5 rounded-full text-xs font-semibold hover:bg-[#f3f3f4] flex items-center justify-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Directions</span>
          </button>
          <button
            onClick={() => navigate('/appointments')}
            className="bg-[#fafafc] text-[#1a1c1c] border border-[#e0e0e0] px-4 py-2.5 rounded-full text-xs font-semibold hover:bg-[#f3f3f4] flex items-center justify-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Reschedule</span>
          </button>
          <button
            onClick={() => {
              appointmentApi.cancel(apt.id);
              addToast({ message: 'Appointment cancelled', type: 'info' });
              navigate('/appointments');
            }}
            className="bg-[#ffdad6] text-[#d70015] px-4 py-2.5 rounded-full text-xs font-semibold hover:bg-red-200 flex items-center justify-center gap-1.5"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ===================== Cases Page =====================

export function CasesPage() {
  const navigate = useNavigate();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    caseApi.getAll().then((c) => {
      setCases(c);
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingSpinner text="Loading cases..." />;

  return (
    <div className="flex flex-col w-full gap-8 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#e0e0e0]">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1a1c1c] tracking-tight">My Cases</h1>
          <p className="text-sm sm:text-base text-[#86868b] mt-1">Tracking log of reported livestock symptoms and clinical diagnoses.</p>
        </div>
        <button
          onClick={() => navigate('/report')}
          className="bg-[#0066cc] text-white px-6 py-3 rounded-full text-xs font-semibold flex items-center gap-2 hover:bg-[#004e9f] transition-all hover:scale-95 shadow-md"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Report Sick Animal</span>
        </button>
      </div>

      {cases.length === 0 ? (
        <div className="bg-white border border-[#e0e0e0] rounded-[18px] p-12 text-center">
          <h3 className="text-base font-bold text-[#1a1c1c]">No reported health cases</h3>
          <button
            onClick={() => navigate('/report')}
            className="mt-4 bg-[#0066cc] text-white px-6 py-2.5 rounded-full text-xs font-semibold"
          >
            Report Sick Animal
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {cases.map((c) => (
            <CaseCard key={c.id} caseData={c} onClick={() => navigate(`/my-cases/${c.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}

// ===================== Case Detail Page =====================

export function CaseDetailPage() {
  const { t } = useTranslation();
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState<Case | null>(null);

  useEffect(() => {
    caseApi.getById(caseId!).then((c) => setCaseData(c || null));
  }, [caseId]);

  if (!caseData) return <LoadingSpinner text="Loading case record..." />;

  return (
    <div className="flex flex-col w-full max-w-3xl mx-auto gap-6 pb-12">
      <div className="flex items-center gap-4 pb-6 border-b border-[#e0e0e0]">
        <button
          onClick={() => navigate('/my-cases')}
          className="p-2 rounded-full bg-[#f3f3f4] text-[#1a1c1c] hover:bg-[#e0e0e0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-[#1a1c1c] tracking-tight">Case #{caseData.caseNumber}</h1>
          <p className="text-sm text-[#86868b] mt-0.5">
            Patient: <span className="font-semibold text-[#1a1c1c]">{caseData.animalName}</span> ({caseData.animalType.toUpperCase()})
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-white rounded-[18px] border border-[#e0e0e0] p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#414753]">Case Overview</h3>
            <div className="text-sm space-y-3">
              <div>
                <span className="text-[#86868b] block text-xs">Condition</span>
                <span className="font-bold text-[#1a1c1c]">{caseData.aiAssessment?.possibleCondition || 'Under Review'}</span>
              </div>
              {caseData.riskLevel && (
                <div>
                  <span className="text-[#86868b] block text-xs mb-1">Risk Level</span>
                  <RiskBadge level={caseData.riskLevel} />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => navigate(`/my-cases/${caseId || '1'}/chat`)}
              className="bg-[#0066cc] text-white py-3 rounded-full font-bold text-xs hover:bg-[#004e9f] transition-all hover:scale-95 shadow-xs flex items-center justify-center gap-1.5"
            >
              <span>💬 Message Assigned Doctor</span>
            </button>

            <button
              onClick={() => navigate('/report')}
              className="bg-[#f3f3f4] text-[#1a1c1c] border border-[#e0e0e0] py-2.5 rounded-full font-bold text-xs hover:bg-[#e8e8ea] transition-all"
            >
              Update Symptoms / Photos
            </button>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="bg-white rounded-[18px] border border-[#e0e0e0] p-6 space-y-6 shadow-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#414753]">
              Clinical Progression Timeline
            </h3>

            <div className="divide-y divide-[#e0e0e0]/60">
              {caseData.timeline.map((entry) => (
                <div key={entry.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                      entry.completed
                        ? 'bg-[#34C759] text-white'
                        : entry.current
                        ? 'border-2 border-[#0066cc] text-[#0066cc] font-bold'
                        : 'border border-[#e0e0e0] text-[#86868b]'
                    }`}
                  >
                    {entry.completed ? <Check className="w-4 h-4" /> : '•'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1a1c1c]">
                        {t.cases.timeline[entry.stage] || entry.title}
                      </p>
                      {entry.date && (
                        <span className="text-xs font-mono text-[#86868b]">
                          {entry.date} {entry.time}
                        </span>
                      )}
                    </div>
                    {entry.description && (
                      <p className="text-xs text-[#414753] mt-1">{entry.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===================== Profile Page =====================

export function ProfilePage() {
  const { t, language, setLanguage } = useTranslation();
  const navigate = useNavigate();
  const farmer = useAuthStore((s) => s.farmer);
  const logout = useAuthStore((s) => s.logout);
  const {
    highContrast,
    toggleHighContrast,
    reducedMotion,
    toggleReducedMotion,
  } = useAccessibilityStore();
  const addToast = useToastStore((s) => s.addToast);

  const handleLogout = () => {
    logout();
    addToast({ message: 'Logged out successfully', type: 'info' });
    navigate('/login');
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto gap-8 pb-12">
      <div className="flex items-center gap-4 pb-6 border-b border-[#e0e0e0]">
        <div>
          <h1 className="text-3xl font-bold text-[#1a1c1c] tracking-tight">{t.profile.title} & {t.nav.settings}</h1>
          <p className="text-sm text-[#86868b] mt-0.5">{t.profile.accountSettings}</p>
        </div>
      </div>

      {/* Account Profile Card */}
      <div className="bg-white rounded-[18px] border border-[#e0e0e0] p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#1a1c1c]">{farmer?.name || 'Ravi Kumar'}</h2>
            <p className="text-xs text-[#86868b] mt-0.5">{t.profile.phone}: {farmer?.phone || '+91 98765 43210'}</p>
          </div>
          <span className="text-xs bg-[#f5f5f7] border border-[#e0e0e0] text-[#1a1c1c] px-3 py-1 rounded-full font-mono">
            {farmer?.village || 'Thiruvannamalai'}, {farmer?.district || 'Tamil Nadu'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="p-4 bg-[#f9f9f9] rounded-2xl border border-[#e0e0e0] text-center">
            <span className="text-2xl font-bold text-[#1a1c1c]">{farmer?.totalAnimals || 12}</span>
            <p className="text-xs text-[#86868b] mt-0.5">{t.stats.totalAnimals}</p>
          </div>
          <div className="p-4 bg-[#f9f9f9] rounded-2xl border border-[#e0e0e0] text-center">
            <span className="text-2xl font-bold text-[#1a1c1c]">{farmer?.registeredAnimals || 12}</span>
            <p className="text-xs text-[#86868b] mt-0.5">{t.profile.registeredAnimals}</p>
          </div>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="bg-white rounded-[18px] border border-[#e0e0e0] divide-y divide-[#e0e0e0] shadow-sm overflow-hidden text-sm">
        {/* Language Selection */}
        <div className="p-6 space-y-3">
          <h3 className="font-bold text-[#1a1c1c] text-base">{t.language.title} ({t.profile.preferredLanguage})</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {availableLanguages.map((lang) => (
              <button
                key={lang}
                onClick={() => {
                  setLanguage(lang as Language);
                  addToast({ message: `${t.language.title}: ${languageNames[lang as Language]}`, type: 'success' });
                }}
                className={`p-3 rounded-full border text-xs font-semibold text-center transition-all ${
                  language === lang
                    ? 'bg-[#0066cc] text-white border-[#0066cc]'
                    : 'bg-[#fafafc] text-[#1a1c1c] border-[#e0e0e0] hover:bg-[#f3f3f4]'
                }`}
              >
                {languageNames[lang as Language]}
              </button>
            ))}
          </div>
        </div>

        {/* Accessibility options */}
        <div className="p-6 space-y-4">
          <h3 className="font-bold text-[#1a1c1c] text-base">Accessibility Options</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#414753] font-semibold">High Contrast Mode</span>
              <button
                onClick={toggleHighContrast}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border ${
                  highContrast ? 'bg-[#0066cc] text-white border-[#0066cc]' : 'bg-[#f3f3f4] text-[#1a1c1c] border-[#e0e0e0]'
                }`}
              >
                {highContrast ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-[#414753] font-semibold">Reduced Motion</span>
              <button
                onClick={toggleReducedMotion}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border ${
                  reducedMotion ? 'bg-[#0066cc] text-white border-[#0066cc]' : 'bg-[#f3f3f4] text-[#1a1c1c] border-[#e0e0e0]'
                }`}
              >
                {reducedMotion ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="bg-[#ffdad6] text-[#d70015] py-3 rounded-full font-bold text-sm hover:bg-red-200 transition-colors flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" />
        <span>Log Out</span>
      </button>
    </div>
  );
}
