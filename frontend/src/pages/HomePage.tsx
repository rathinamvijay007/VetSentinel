import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert, Stethoscope, HeartPulse, AlertTriangle,
  Calendar, MapPin, ArrowRight, Clock, Info, CheckCircle2, Sparkles
} from 'lucide-react';
import { useAuthStore } from '../stores';
import { useTranslation } from '../i18n';
import { animalApi, caseApi, appointmentApi } from '../services/api';
import { PageSkeleton } from '../components/ui';
import { RiskBadge } from '../components/ui';
import GlassSurface from '../components/GlassSurface';
import type { Animal, Case, Appointment } from '../types';

export function HomePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const farmer = useAuthStore((s) => s.farmer);

  const [loading, setLoading] = useState(true);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const [a, c, apt] = await Promise.all([
          animalApi.getAll(),
          caseApi.getAll(),
          appointmentApi.getAll(),
        ]);
        setAnimals(a);
        setCases(c);
        setAppointments(apt);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <PageSkeleton />;

  const totalAnimals = animals.length || farmer?.totalAnimals || 0;
  const healthyCount = animals.filter((a) => a.status === 'healthy').length;
  const treatmentCount = animals.filter((a) => a.status === 'under_treatment').length;
  const attentionCount = animals.filter(
    (a) => a.status === 'needs_attention' || a.status === 'critical'
  ).length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t.greeting.morning : hour < 17 ? t.greeting.afternoon : t.greeting.evening;
  const upcomingAppointment = appointments.find((a) => a.status === 'confirmed' || a.status === 'pending') || appointments[0];

  return (
    <div className="flex flex-col w-full relative">
      {/* ===== Hero — sophisticated over green grain ===== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between w-full mb-10 sm:mb-12 gap-6 animate-floatIn">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
            <MapPin className="w-3.5 h-3.5 text-white/85" />
            <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-white/85">
              {farmer?.village || 'Thiruvannamalai • Rural Farm Zone'}
            </span>
            <span className="w-1 h-1 rounded-full bg-emerald-300 animate-pulse hidden sm:block" />
            <span className="text-[11px] font-medium text-white/60 hidden sm:block">Live Monitoring Active</span>
          </div>
          <h1
            className="text-[36px] sm:text-[52px] leading-[0.98] tracking-[-0.03em] text-white mb-3"
            style={{ fontFamily: "'Instrument Serif', serif", fontWeight: 400, textShadow: '0 2px 24px rgba(0,0,0,0.22)' }}
          >
            {greeting}, {farmer?.name || 'Ravi Kumar'}
          </h1>
          <p className="text-[16px] sm:text-[18px] leading-[1.5] text-white/72 font-light max-w-2xl flex items-center gap-2">
            <span className="hidden sm:inline w-8 h-px bg-white/25" aria-hidden="true" />
            {t.appSubtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            onClick={() => navigate('/report')}
            className="group relative bg-[#0f7a3a] hover:bg-[#116e35] active:scale-[0.98] transition-all duration-200 px-6 py-[13px] rounded-full flex items-center justify-center gap-2.5 shadow-[0_8px_24px_rgba(12,60,28,0.35),inset_0_1px_0_rgba(255,255,255,0.18)] border border-white/10"
          >
            <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center group-hover:bg-white/20 transition-colors">
              <ShieldAlert className="w-4 h-4 text-white" />
            </span>
            <span className="font-semibold text-[14.5px] tracking-[-0.01em] text-white pr-1">{t.report.title}</span>
            <span className="w-6 h-6 rounded-full bg-white text-[#0f5a2a] flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
          <button
            onClick={() => navigate('/find-vet')}
            className="bg-white/92 hover:bg-white text-[#0f281c] border border-white/60 backdrop-blur-md active:scale-[0.98] transition-all duration-200 px-6 py-[13px] rounded-full flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(16,40,24,0.12)]"
          >
            <Stethoscope className="w-[18px] h-[18px] text-[#0f5a2a]" />
            <span className="font-semibold text-[14.5px] tracking-[-0.01em]">{t.nav.findVet}</span>
          </button>
        </div>
      </div>

      {/* ===== Health Summary — premium liquid glass metric panels ===== */}
      <section className="mb-8 sm:mb-10 animate-floatIn-delay-1">
        <div className="flex items-center gap-3 mb-5">
          <span className="w-1.5 h-8 rounded-full bg-gradient-to-b from-emerald-300 to-[#0f7a3a] shadow-sm" aria-hidden="true" />
          <div>
            <h2
              className="text-[28px] leading-none text-white"
              style={{ fontFamily: "'Instrument Serif', serif", fontWeight: 400, textShadow: '0 1px 12px rgba(0,0,0,0.18)' }}
            >
              {t.animals.healthSummary}
            </h2>
            <p className="text-[12px] tracking-[0.08em] uppercase font-semibold text-white/55 mt-1">Livestock Overview • Updated just now</p>
          </div>
          <div className="ml-auto hidden sm:flex items-center gap-2 text-white/60 text-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="tracking-wide">Tap a card to filter</span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Total */}
          <GlassSurface
            borderRadius={18}
            blur={16}
            backgroundOpacity={0.74}
            saturation={1.4}
            className="p-[1px]"
            hoverEffect
          >
            <button
              onClick={() => navigate('/my-animals')}
              className="w-full text-left p-5 sm:p-6 flex flex-col gap-3 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-[0.08em] text-[#5a6b5f] uppercase">Total Herd</span>
                <span className="w-7 h-7 rounded-full bg-[#0f281c]/5 border border-[#0f281c]/10 flex items-center justify-center group-hover:bg-[#0f281c] group-hover:text-white transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-[38px] leading-none font-bold tracking-[-0.03em] text-[#0f281c]">{totalAnimals}</span>
                <span className="text-[11px] font-semibold tracking-widest uppercase px-2 py-1 rounded-full bg-[#0f281c] text-white">Head</span>
              </div>
              <span className="text-[13px] font-medium tracking-[-0.01em] text-[#5a6b5f]">{t.animals.title} • All registered</span>
              <div className="mt-1 h-1.5 rounded-full bg-[#0f281c]/10 overflow-hidden">
                <div className="h-full w-[72%] bg-gradient-to-r from-[#0f5a2a] to-emerald-400 rounded-full" />
              </div>
            </button>
          </GlassSurface>

          {/* Healthy */}
          <GlassSurface borderRadius={18} blur={16} backgroundOpacity={0.74} saturation={1.4} hoverEffect>
            <button onClick={() => navigate('/my-animals?filter=healthy')} className="w-full text-left p-5 sm:p-6 flex flex-col gap-3 group">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </span>
                <span className="text-[11px] font-semibold tracking-[0.08em] text-emerald-700 uppercase">{t.stats.healthy}</span>
              </div>
              <div className="text-[38px] leading-none font-bold tracking-[-0.03em] text-[#0f281c]">{healthyCount}</div>
              <span className="text-[13px] font-medium text-[#5a6b5f]">{t.status.healthy} • Optimal</span>
              <span className="text-[11px] font-semibold tracking-wide text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full w-fit mt-1">● Stable herd health</span>
            </button>
          </GlassSurface>

          {/* Treatment */}
          <GlassSurface borderRadius={18} blur={16} backgroundOpacity={0.74} saturation={1.4} hoverEffect>
            <button onClick={() => navigate('/my-animals?filter=treatment')} className="w-full text-left p-5 sm:p-6 flex flex-col gap-3 group">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#0f5a2a]/10 border border-[#0f5a2a]/15 flex items-center justify-center">
                  <HeartPulse className="w-4 h-4 text-[#0f5a2a]" />
                </span>
                <span className="text-[11px] font-semibold tracking-[0.08em] text-[#0f5a2a] uppercase">{t.stats.underTreatment}</span>
              </div>
              <div className="text-[38px] leading-none font-bold tracking-[-0.03em] text-[#0f281c]">{treatmentCount}</div>
              <span className="text-[13px] font-medium text-[#5a6b5f]">{t.status.under_treatment}</span>
              <span className="text-[11px] font-semibold tracking-wide text-[#0f5a2a] bg-[#e8f3ea] border border-[#cde5d1] px-2.5 py-1 rounded-full w-fit mt-1">● Vet monitored</span>
            </button>
          </GlassSurface>

          {/* Attention */}
          <GlassSurface borderRadius={18} blur={16} backgroundOpacity={0.74} saturation={1.4} hoverEffect>
            <button onClick={() => navigate('/my-animals?filter=attention')} className="w-full text-left p-5 sm:p-6 flex flex-col gap-3 group">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-red-500/12 border border-red-500/18 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-[#b4232a]" />
                </span>
                <span className="text-[11px] font-semibold tracking-[0.08em] text-[#b4232a] uppercase">{t.stats.needsAttention}</span>
              </div>
              <div className="text-[38px] leading-none font-bold tracking-[-0.03em] text-[#0f281c]">{attentionCount}</div>
              <span className="text-[13px] font-medium text-[#5a6b5f]">{t.status.needs_attention}</span>
              <span className={`text-[11px] font-semibold tracking-wide px-2.5 py-1 rounded-full w-fit mt-1 border ${attentionCount > 0 ? 'text-[#b4232a] bg-red-50 border-red-200' : 'text-[#5a6b5f] bg-black/5 border-black/5'}`}>
                {attentionCount > 0 ? '● Requires action' : '● All clear'}
              </span>
            </button>
          </GlassSurface>
        </div>
      </section>

      {/* ===== Main 2-Column Grid ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start animate-floatIn-delay-2">
        {/* Left: My Cases */}
        <section className="lg:col-span-8 flex flex-col gap-5 min-w-0">
          <GlassSurface borderRadius={20} blur={18} backgroundOpacity={0.78} saturation={1.35} className="overflow-hidden">
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#e7e7e5]/60 bg-gradient-to-r from-white/30 to-transparent">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#0f5a2a] shadow-[0_0_0_6px_rgba(15,90,42,0.12)]" aria-hidden="true" />
                <h3 className="text-[22px] leading-none text-[#0f281c]" style={{ fontFamily: "'Instrument Serif', serif", fontWeight: 400 }}>
                  {t.cases.title}
                </h3>
                <span className="hidden sm:inline-flex ml-2 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#5a6b5f] bg-black/[0.04] border border-black/5 px-2.5 py-1 rounded-full">
                  {cases.length} total
                </span>
              </div>
              <button
                onClick={() => navigate('/my-cases')}
                className="inline-flex items-center gap-1.5 font-semibold text-[13px] tracking-[-0.01em] text-[#0f5a2a] hover:text-[#0b3d1c] hover:gap-2 transition-all bg-[#0f5a2a]/8 hover:bg-[#0f5a2a]/12 border border-[#0f5a2a]/10 px-3.5 py-1.5 rounded-full"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {cases.length === 0 ? (
              <div className="p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#0f5a2a]/8 border border-[#0f5a2a]/10 flex items-center justify-center mx-auto mb-3">
                  <ShieldAlert className="w-6 h-6 text-[#0f5a2a]" />
                </div>
                <p className="font-semibold text-[15px] text-[#0f281c]">{t.cases.noCases}</p>
                <p className="text-[13px] text-[#6b7a6f] mt-1 mb-5 max-w-sm mx-auto">{t.cases.noCasesSubtitle}</p>
                <button onClick={() => navigate('/report')} className="bg-[#0f5a2a] text-white px-5 py-2.5 rounded-full font-semibold text-sm hover:bg-[#0b3d1c] transition-colors shadow-md">
                  {t.emergency.reportButton}
                </button>
              </div>
            ) : (
              <div className="flex flex-col">
                {/* header */}
                <div className="hidden sm:grid grid-cols-12 bg-[#fafaf7]/60 px-5 sm:px-6 py-3 border-b border-black/5 gap-2">
                  <div className="col-span-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#6b7a6f] uppercase">Animal</div>
                  <div className="col-span-3 text-[10.5px] font-semibold tracking-[0.08em] text-[#6b7a6f] uppercase hidden sm:block">Condition</div>
                  <div className="col-span-2 text-[10.5px] font-semibold tracking-[0.08em] text-[#6b7a6f] uppercase hidden md:block">Case #</div>
                  <div className="col-span-2 text-[10.5px] font-semibold tracking-[0.08em] text-[#6b7a6f] uppercase hidden lg:block">Risk</div>
                  <div className="col-span-1 text-right text-[10.5px] font-semibold tracking-[0.08em] text-[#6b7a6f] uppercase">Action</div>
                </div>

                {cases.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => navigate(`/my-cases/${c.id}`)}
                    className="grid grid-cols-12 px-5 sm:px-6 py-4 border-b border-black/[0.06] last:border-0 items-center hover:bg-white/55 transition-colors cursor-pointer group gap-2"
                  >
                    <div className="col-span-8 sm:col-span-4 flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#e8f3ea] to-white border border-[#cde5d1] flex items-center justify-center font-bold text-[13px] text-[#0f5a2a] shrink-0 shadow-sm">
                        {c.animalName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-[14px] leading-none tracking-[-0.01em] text-[#0f281c] truncate group-hover:text-[#0f5a2a] transition-colors">{c.animalName}</h4>
                        <span className="text-[11px] font-medium tracking-wide uppercase text-[#6b7a6f]">{c.animalType}</span>
                      </div>
                    </div>
                    <div className="col-span-3 hidden sm:flex items-center gap-2 min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6b7a6f] shrink-0" />
                      <span className="text-[13px] tracking-[-0.01em] text-[#0f281c] truncate">
                        {c.aiAssessment?.possibleCondition || 'Under review'}
                      </span>
                    </div>
                    <div className="col-span-2 hidden md:block text-[12px] font-medium tracking-wide text-[#6b7a6f] truncate">
                      {c.caseNumber}
                    </div>
                    <div className="col-span-2 hidden lg:block">
                      {c.riskLevel && <RiskBadge level={c.riskLevel} />}
                    </div>
                    <div className="col-span-4 sm:col-span-1 text-right">
                      <span className="inline-flex items-center justify-center font-semibold text-[13px] tracking-[-0.01em] text-[#0f5a2a] group-hover:text-white bg-[#0f5a2a]/10 group-hover:bg-[#0f5a2a] border border-[#0f5a2a]/15 px-3 py-1.5 rounded-full transition-colors">
                        View
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassSurface>

          {/* Health Tip — subtle glass */}
          <GlassSurface borderRadius={18} blur={14} backgroundOpacity={0.62} saturation={1.2} className="overflow-hidden">
            <div className="p-5 flex items-start gap-4">
              <div className="w-9 h-9 rounded-full bg-[#0f5a2a] flex items-center justify-center shrink-0 shadow-md border border-white/15">
                <Info className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="space-y-1 min-w-0">
                <h4 className="font-semibold text-[14px] tracking-[-0.01em] text-[#0f281c]">Preventive Health Tip for Today</h4>
                <p className="text-[13.5px] leading-[1.55] tracking-[-0.01em] text-[#3a4a3e]">
                  Keep drinking water containers clean and scrubbed daily with lime powder to prevent bacterial contamination and waterborne digestive infections during humid weather.
                </p>
              </div>
            </div>
          </GlassSurface>
        </section>

        {/* Right Column */}
        <aside className="lg:col-span-4 flex flex-col gap-5 w-full min-w-0">
          {/* Next Appointment */}
          <GlassSurface borderRadius={20} blur={18} backgroundOpacity={0.78} saturation={1.35}>
            <div className="p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-[#0f5a2a]/10 border border-[#0f5a2a]/12 flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-[#0f5a2a]" />
                  </span>
                  <h3 className="font-semibold text-[14px] tracking-[-0.01em] text-[#0f281c]">Next Appointment</h3>
                </div>
                <button onClick={() => navigate('/appointments')} className="text-[12px] font-semibold tracking-wide text-[#0f5a2a] hover:text-[#0b3d1c] bg-[#0f5a2a]/8 hover:bg-[#0f5a2a]/12 border border-[#0f5a2a]/10 px-3 py-1 rounded-full transition-colors">
                  View All
                </button>
              </div>

              {upcomingAppointment ? (
                <div className="rounded-2xl border border-[#dbe8dd] bg-gradient-to-br from-white to-[#f6fbf7] p-4 flex flex-col gap-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.08em] text-[#0f5a2a] uppercase bg-[#0f5a2a]/8 border border-[#0f5a2a]/12 px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Scheduled Visit
                    </span>
                    <h4 className="font-semibold text-[15px] tracking-[-0.01em] text-[#0f281c] mt-2.5">{upcomingAppointment.vetName}</h4>
                    <p className="text-[12px] font-medium text-[#6b7a6f]">{upcomingAppointment.vetClinicName || 'Equine Specialist • On-site Farm Call'}</p>
                  </div>

                  <div className="flex items-center gap-3 text-[12.5px] text-[#3a4a3e] pt-3 border-t border-dashed border-[#dbe8dd]">
                    <span className="inline-flex items-center gap-1.5 bg-white border border-black/5 px-2.5 py-1 rounded-full">
                      <Calendar className="w-3.5 h-3.5 text-[#0f5a2a]" />
                      <span className="font-semibold">{upcomingAppointment.date}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white border border-black/5 px-2.5 py-1 rounded-full">
                      <Clock className="w-3.5 h-3.5 text-[#0f5a2a]" />
                      <span>{upcomingAppointment.time}</span>
                    </span>
                  </div>

                  <button
                    onClick={() => navigate(`/appointments/${upcomingAppointment.id}`)}
                    className="w-full py-2.5 bg-[#0f281c] hover:bg-black text-white rounded-full font-semibold text-[13px] transition-all active:scale-[0.98] shadow-md flex items-center justify-center gap-1.5"
                  >
                    View Appointment Details <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="p-6 text-center rounded-2xl border border-dashed border-[#cde5d1] bg-[#f6fbf7]">
                  <p className="text-[13px] font-medium text-[#6b7a6f]">No upcoming visits scheduled.</p>
                  <button onClick={() => navigate('/appointments')} className="mt-3 inline-flex items-center gap-1.5 text-[#0f5a2a] font-semibold text-[13px] hover:gap-2 transition-all">
                    + Book Appointment
                  </button>
                </div>
              )}
            </div>
          </GlassSurface>

          {/* Regional Alert */}
          <GlassSurface borderRadius={20} blur={18} backgroundOpacity={0.78} saturation={1.35}>
            <div className="p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-red-50 border border-red-200 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-[#b4232a]" />
                  </span>
                  <h3 className="font-semibold text-[14px] tracking-[-0.01em] text-[#0f281c]">Regional Alert</h3>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.08em] text-white bg-[#b4232a] px-2.5 py-1 rounded-full uppercase shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Active
                </span>
              </div>

              <div className="rounded-2xl border border-red-200/60 bg-gradient-to-br from-red-50/70 to-white p-4 space-y-2.5">
                <p className="font-semibold text-[13.5px] leading-[1.45] tracking-[-0.01em] text-[#0f281c]">
                  Livestock disease detected within 10 km of your location.
                </p>
                <p className="text-[12.5px] leading-[1.6] tracking-[-0.01em] text-[#5a2a2c]">
                  Veterinary department recommends booster vaccinations against Foot and Mouth Disease (FMD) for non-vaccinated cattle.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b4232a]" />
                  <span className="text-[11px] font-semibold tracking-wide uppercase text-[#b4232a]">Tamil Nadu Animal Husbandry Dept.</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/alerts')}
                className="w-full py-2.5 bg-white hover:bg-[#0f281c] hover:text-white text-[#0f281c] border border-black/10 hover:border-[#0f281c] rounded-full font-semibold text-[13px] transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 shadow-sm"
              >
                View Advisory <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </GlassSurface>

          {/* Quick Actions — dark forest glass */}
          <GlassSurface variant="dark" borderRadius={20} blur={18} backgroundOpacity={0.0} saturation={1.2}>
            <div className="p-5 sm:p-6 flex flex-col gap-4 relative">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-300" />
                <h3 className="text-[16px] leading-none text-white tracking-[-0.01em]" style={{ fontFamily: "'Instrument Serif', serif" }}>
                  Quick Actions
                </h3>
                <span className="ml-auto text-[10px] font-semibold tracking-[0.08em] uppercase text-white/50 border border-white/10 px-2 py-1 rounded-full">Shortcuts</span>
              </div>
              <div className="flex flex-col gap-2.5">
                {[
                  { label: t.report.title, icon: ShieldAlert, to: '/report', desc: 'Urgent case' },
                  { label: t.nav.findVet, icon: Stethoscope, to: '/find-vet', desc: 'Nearby specialists' },
                  { label: t.nav.animals, icon: HeartPulse, to: '/my-animals', desc: 'Manage herd' },
                ].map((a) => {
                  const Icon = a.icon;
                  return (
                    <button
                      key={a.to}
                      onClick={() => navigate(a.to)}
                      className="group w-full bg-white/[0.08] hover:bg-white/[0.13] border border-white/10 hover:border-white/15 text-white py-3 rounded-xl font-medium text-[13.5px] transition-all active:scale-[0.98] flex items-center justify-between px-4 backdrop-blur-md"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-white text-[#0f281c] flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="flex flex-col items-start leading-none">
                          <span className="font-semibold tracking-[-0.01em]">{a.label}</span>
                          <span className="text-[11px] font-normal text-white/60">{a.desc}</span>
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] leading-[1.5] text-white/45 text-center pt-1 border-t border-white/10">
                Emergency? Use <span className="text-white font-semibold">Report Sick Animal</span> for priority triage.
              </p>
            </div>
          </GlassSurface>
        </aside>
      </div>
    </div>
  );
}
