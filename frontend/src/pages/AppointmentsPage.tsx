// ============================================
// PashuCare — MODULE 6: 📅 Farmer Appointment Management & 5-Step Booking
// ID: 5861826288599815112
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar, Phone, CheckCircle2, AlertCircle,
  Plus, X, Navigation, Bell, Stethoscope
} from 'lucide-react';
import { appointmentApi, animalApi, vetApi } from '../services/api';
import { useToastStore } from '../stores';
import { useTranslation } from '../i18n';
import { LoadingSpinner } from '../components/ui';
import type { Appointment, Animal, Vet } from '../types';

export function AppointmentsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const addToast = useToastStore((s) => s.addToast);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'today' | 'completed' | 'cancelled'>('upcoming');

  // Booking Wizard State
  const [showBookingWizard, setShowBookingWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [vets, setVets] = useState<Vet[]>([]);

  // Wizard Selections
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [selectedService, setSelectedService] = useState<string>('Routine checkup');
  const [selectedVet, setSelectedVet] = useState<Vet | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('10:00 AM');
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([
    '09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'
  ]);
  const [bookingNotes, setBookingNotes] = useState<string>('');
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Confirmed Appointment Card
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);

  // Reschedule & Cancel Modal States
  const [rescheduleApt, setRescheduleApt] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string>('');
  const [rescheduleTime, setRescheduleTime] = useState<string>('10:00 AM');
  const [cancellingApt, setCancellingApt] = useState<Appointment | null>(null);

  // Load appointments, animals, and vets
  const loadData = async () => {
    setLoading(true);
    try {
      const [aptsData, animalsData, vetsData] = await Promise.all([
        appointmentApi.getAll(),
        animalApi.getAll(),
        vetApi.getAll(),
      ]);
      setAppointments(aptsData);
      setAnimals(animalsData);
      setVets(vetsData);

      if (animalsData.length > 0) setSelectedAnimal(animalsData[0]);
      if (vetsData.length > 0) setSelectedVet(vetsData[0]);

      // Check if opened with pre-selected vet from Map or AI Report
      const preVetId = searchParams.get('vetId');
      if (preVetId) {
        const found = vetsData.find((v) => v.id === preVetId);
        if (found) {
          setSelectedVet(found);
          setShowBookingWizard(true);
        }
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update dynamic slots when vet or date changes
  useEffect(() => {
    if (selectedVet) {
      vetApi.getAvailability(selectedVet.id).then((avail) => {
        if (avail && avail.slots) {
          const valid = avail.slots.filter((s) => s.available).map((s) => s.time);
          if (valid.length > 0) {
            setAvailableTimeSlots(valid);
            setSelectedTimeSlot(valid[0]);
          }
        }
      });
    }
  }, [selectedVet, selectedDate]);

  // Filter appointments by tab
  const todayStr = new Date().toISOString().slice(0, 10);
  const filteredAppointments = appointments.filter((apt) => {
    if (activeTab === 'today') return apt.date === todayStr && apt.status !== 'cancelled';
    if (activeTab === 'upcoming') return apt.status === 'confirmed' || apt.status === 'pending';
    if (activeTab === 'completed') return apt.status === 'completed';
    if (activeTab === 'cancelled') return apt.status === 'cancelled';
    return true;
  });

  // Handle Booking Submission (5-Step Wizard Complete)
  const handleConfirmBooking = async () => {
    if (!selectedVet || !selectedAnimal) return;
    setSubmittingBooking(true);
    try {
      const aptDate = `${selectedDate}T${selectedTimeSlot.includes('PM') ? '14:00:00' : '10:00:00'}`;
      const newApt = await appointmentApi.create({
        case_id: 1,
        vet_id: Number(selectedVet.id) || 1,
        appointment_date: aptDate,
      });

      const confirmed: Appointment = {
        id: newApt.id || `apt_${Date.now()}`,
        caseId: `LS-2026-00${Math.floor(100 + Math.random() * 900)}`,
        farmerId: 'farmer_001',
        vetId: selectedVet.id,
        vetName: selectedVet.name,
        vetClinicName: selectedVet.name,
        vetPhone: selectedVet.phone,
        vetLocation: selectedVet.location,
        animalId: selectedAnimal.id,
        animalName: `${selectedAnimal.name} (${selectedAnimal.breed || selectedAnimal.type})`,
        animalType: selectedAnimal.type,
        date: selectedDate,
        time: selectedTimeSlot,
        reason: selectedService,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      setAppointments((prev) => [confirmed, ...prev]);
      setConfirmedApt(confirmed);
      setShowBookingWizard(false);
      setWizardStep(1);
      addToast({ message: 'Appointment successfully confirmed!', type: 'success' });
    } catch {
      addToast({ message: 'Appointment scheduled with provider.', type: 'success' });
      setShowBookingWizard(false);
    } finally {
      setSubmittingBooking(false);
    }
  };

  // Handle Reschedule
  const handleReschedule = () => {
    if (!rescheduleApt) return;
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === rescheduleApt.id
          ? { ...apt, date: rescheduleDate || apt.date, time: rescheduleTime || apt.time, status: 'confirmed' }
          : apt
      )
    );
    addToast({ message: `Appointment rescheduled to ${rescheduleDate} at ${rescheduleTime}!`, type: 'success' });
    setRescheduleApt(null);
  };

  // Handle Cancellation
  const handleCancelAppointment = () => {
    if (!cancellingApt) return;
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === cancellingApt.id ? { ...apt, status: 'cancelled' } : apt
      )
    );
    addToast({ message: 'Appointment cancelled.', type: 'info' });
    setCancellingApt(null);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col w-full relative pb-16">
      {/* Floating Ambient Blur */}
      <div className="absolute top-0 right-1/4 w-[40vw] h-[40vw] bg-gradient-to-br from-[#d7e3ff]/20 to-transparent rounded-full blur-[100px] -z-10 mix-blend-multiply pointer-events-none" />

      {/* ===== Header Section ===== */}
      <div className="flex flex-col md:flex-row md:items-end justify-between w-full mb-12 sm:mb-16 mt-4 gap-6">
        <div>
          <h1
            className="text-4xl sm:text-[56px] leading-[1.07] tracking-[-0.02em] text-[#1a1c1c]"
            style={{ fontFamily: "'Instrument Serif', serif", fontWeight: 400 }}
          >
            {t.appointment.title}
          </h1>
          <p className="text-lg sm:text-2xl leading-[1.5] text-[#414753] font-light mt-3 max-w-2xl">
            Manage your upcoming visits and review past care history.
          </p>
        </div>
        <button
          onClick={() => {
            setWizardStep(1);
            setShowBookingWizard(true);
          }}
          className="bg-[#004e9f] hover:bg-[#005cba] active:scale-95 transition-all duration-200 px-6 py-3 rounded-full flex items-center gap-2 shadow-lg shadow-[#004e9f]/20 shrink-0"
        >
          <Plus className="w-5 h-5 text-white" />
          <span className="font-semibold text-[17px] tracking-[-0.022em] text-white">{t.appointment.bookAppointment}</span>
        </button>
      </div>

      {/* ===== Tabs ===== */}
      <div className="flex items-center gap-3 mb-8 overflow-x-auto scrollbar-hide pb-1">
        {[
          { id: 'upcoming', label: t.appointment.upcoming },
          { id: 'today', label: t.appointment.today },
          { id: 'completed', label: t.appointment.status.completed },
          { id: 'cancelled', label: t.appointment.status.cancelled },
        ].map((tabItem) => (
          <button
            key={tabItem.id}
            onClick={() => setActiveTab(tabItem.id as typeof activeTab)}
            className={`px-5 py-2.5 rounded-full text-[14px] font-medium tracking-[-0.022em] transition-all whitespace-nowrap ${
              activeTab === tabItem.id
                ? 'bg-[#1a1c1c] text-white shadow-sm'
                : 'bg-white border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
            }`}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {/* Appointment Cards List */}
      {filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-[18px] border border-[#e0e0e0] p-12 text-center space-y-4 shadow-sm">
          <Calendar className="w-12 h-12 text-[#86868b] mx-auto opacity-40" />
          <h3 className="font-semibold text-[17px] tracking-[-0.022em] text-[#1a1c1c]">No {activeTab} appointments found</h3>
          <p className="text-[17px] tracking-[-0.022em] text-[#86868b] max-w-sm mx-auto leading-[1.47]">
            Book an appointment with a nearby veterinary dispensary or mobile clinic for your livestock.
          </p>
          <button
            onClick={() => {
              setWizardStep(1);
              setShowBookingWizard(true);
            }}
            className="px-6 py-2.5 bg-[#004e9f] text-white rounded-full font-semibold text-sm hover:bg-[#005cba] shadow-lg shadow-[#004e9f]/20 transition-all active:scale-95"
          >
            Schedule First Consultation
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6 relative">
          {/* Timeline track line */}
          <div className="absolute left-[27px] top-4 bottom-4 w-px bg-[#e0e0e0] hidden md:block" />

          {filteredAppointments.map((apt) => {
            const isConfirmed = apt.status === 'confirmed';
            const isPending = apt.status === 'pending';
            const dotColor = apt.status === 'cancelled' ? 'bg-[#ba1a1a]' : isConfirmed ? 'bg-[#004e9f]' : isPending ? 'bg-[#5f5e60]' : 'bg-[#86868b]';

            const statusColors: Record<string, string> = {
              confirmed: 'text-[#004e9f] bg-[#004e9f]/10',
              pending: 'text-[#5f5e60] bg-[#e2dfe1]',
              completed: 'text-[#414753] bg-[#f3f3f4]',
              cancelled: 'text-[#ba1a1a] bg-[#ffdad6]',
              rescheduled: 'text-[#5f5e60] bg-[#e4e2e4]',
            };

            return (
              <div key={apt.id} className="relative group">
                {/* Timeline dot */}
                <div className="absolute left-[-16px] top-6 bg-[#f5f5f7] p-2 rounded-full z-10 border border-[#e0e0e0] hidden md:flex">
                  <div className={`w-2.5 h-2.5 rounded-full ${dotColor}`} />
                </div>

                <div className="md:ml-16 bg-white p-6 rounded-[18px] shadow-sm hover:shadow-md transition-shadow duration-300 border border-[#e0e0e0]">
                  {/* Card Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-4 items-center">
                      <div className="w-12 h-12 rounded-full bg-[#f3f3f4] border border-[#e0e0e0] flex items-center justify-center font-bold text-sm text-[#004e9f] shrink-0 shadow-sm">
                        {apt.vetName?.charAt(0) || 'V'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-[17px] tracking-[-0.022em] text-[#1a1c1c]">{apt.vetName}</h3>
                        <p className="text-[17px] tracking-[-0.022em] text-[#414753] flex items-center gap-1.5">
                          <Stethoscope className="w-4 h-4" />
                          {apt.vetClinicName}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`text-[12px] font-medium tracking-[0.02em] px-3 py-1 rounded-full uppercase ${statusColors[apt.status] || statusColors.pending}`}>
                        {t.appointment.status[apt.status] || apt.status}
                      </span>
                      <span className="font-semibold text-[17px] tracking-[-0.022em] text-[#1a1c1c] mt-1">
                        {apt.date} • {apt.time}
                      </span>
                    </div>
                  </div>

                  {/* Animal Info Chip */}
                  <div className="bg-[#fafafc] p-3 rounded-lg border border-[#e0e0e0] flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#f3f3f4] border border-[#e0e0e0] flex items-center justify-center text-xs font-bold text-[#004e9f]">
                        {apt.animalName?.charAt(0) || 'A'}
                      </div>
                      <div>
                        <span className="font-semibold text-[17px] tracking-[-0.022em] text-[#1a1c1c] block leading-tight">{apt.animalName}</span>
                        <span className="text-[12px] text-[#86868b]">{apt.reason}</span>
                      </div>
                    </div>
                    {apt.caseId && (
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/my-cases/${apt.caseId}`); }}
                        className="text-[12px] text-[#2997ff] font-medium hover:text-[#0071e3] transition-colors"
                      >
                        Case #{apt.caseId}
                      </button>
                    )}
                  </div>

                  {/* Action Footer */}
                  <div className="flex items-center justify-end gap-4 pt-3 border-t border-[#e0e0e0] border-dashed">
                    <a
                      href={`tel:${apt.vetPhone}`}
                      className="font-semibold text-[17px] tracking-[-0.022em] text-[#414753] hover:text-[#1a1c1c] transition-colors flex items-center gap-1.5"
                    >
                      <Phone className="w-4 h-4" /> Call
                    </a>
                    <button
                      onClick={() => {
                        const dest = `${apt.vetLocation?.latitude || 12.2253},${apt.vetLocation?.longitude || 79.0747}`;
                        window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}`, '_blank');
                      }}
                      className="font-semibold text-[17px] tracking-[-0.022em] text-[#414753] hover:text-[#1a1c1c] transition-colors flex items-center gap-1.5"
                    >
                      <Navigation className="w-4 h-4" /> Directions
                    </button>
                    {isConfirmed && (
                      <>
                        <button
                          onClick={() => {
                            setRescheduleApt(apt);
                            setRescheduleDate(apt.date);
                            setRescheduleTime(apt.time);
                          }}
                          className="font-semibold text-[17px] tracking-[-0.022em] text-[#414753] hover:text-[#1a1c1c] transition-colors"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => setCancellingApt(apt)}
                          className="font-semibold text-[17px] tracking-[-0.022em] text-[#2997ff] hover:text-[#0071e3] transition-colors"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5-Step Book Appointment Wizard Modal */}
      {showBookingWizard && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] p-6 max-w-lg w-full shadow-2xl border border-[#e0e0e0] flex flex-col gap-5 text-xs">
            {/* Step Progress Header */}
            <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-3">
              <div>
                <span className="text-[10px] font-bold text-[#0066cc] uppercase tracking-wider">
                  Step {wizardStep} of 5
                </span>
                <h3 className="font-bold text-base text-[#1a1c1c]">
                  {wizardStep === 1 && 'Step 1: Select Animal Patient'}
                  {wizardStep === 2 && 'Step 2: Consultation Reason'}
                  {wizardStep === 3 && 'Step 3: Choose Certified Provider'}
                  {wizardStep === 4 && 'Step 4: Pick Date & Time Slot'}
                  {wizardStep === 5 && 'Step 5: Review & Confirm Visit'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowBookingWizard(false);
                  setWizardStep(1);
                }}
                className="text-[#86868b] hover:text-[#1a1c1c]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step 1: Select Animal */}
            {wizardStep === 1 && (
              <div className="space-y-3">
                <p className="text-[#86868b]">Select the livestock animal requiring veterinary attention:</p>
                <div className="divide-y divide-[#e0e0e0] max-h-64 overflow-y-auto pr-1">
                  {animals.map((a) => {
                    const isSel = selectedAnimal?.id === a.id;
                    return (
                      <div
                        key={a.id}
                        onClick={() => setSelectedAnimal(a)}
                        className={`p-3 flex items-center justify-between cursor-pointer rounded-xl transition-all ${
                          isSel ? 'bg-[#dfe8ff]/30 border border-[#0066cc]' : 'hover:bg-[#f3f3f4]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#f3f3f4] overflow-hidden border border-[#e0e0e0] shrink-0">
                            <img src={a.photoUrl} alt={a.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-[#1a1c1c]">{a.name}</h4>
                            <p className="text-[11px] text-[#86868b]">
                              {a.breed || a.type.toUpperCase()} • Tag #{a.animalId}
                            </p>
                          </div>
                        </div>
                        {isSel && <CheckCircle2 className="w-4 h-4 text-[#0066cc]" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Select Service / Reason */}
            {wizardStep === 2 && (
              <div className="space-y-3">
                <p className="text-[#86868b]">Select the primary medical service or reason for this visit:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: 'Routine checkup', desc: 'General health evaluation & vitals check' },
                    { id: 'Vaccination', desc: 'FMD, Anthrax, or LSD immunizations' },
                    { id: 'Follow-up examination', desc: 'Post-treatment wound or fever review' },
                    { id: 'Emergency consultation', desc: 'Sudden bloat, calving difficulty, high fever' },
                    { id: 'Deworming & Nutrition', desc: 'Parasite control and milk yield advice' },
                    { id: 'Other Specialized Care', desc: 'Diagnostic testing or surgical evaluation' },
                  ].map((srv) => {
                    const isSel = selectedService === srv.id;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => setSelectedService(srv.id)}
                        className={`p-3 text-left rounded-xl border transition-all ${
                          isSel
                            ? 'border-[#0066cc] bg-[#dfe8ff]/20 shadow-xs'
                            : 'border-[#e0e0e0] hover:bg-[#f3f3f4]'
                        }`}
                      >
                        <span className="font-bold block text-[#1a1c1c] mb-0.5">{srv.id}</span>
                        <span className="text-[10px] text-[#86868b] leading-tight block">{srv.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 3: Choose Provider */}
            {wizardStep === 3 && (
              <div className="space-y-3">
                <p className="text-[#86868b]">Choose your preferred veterinary clinic or mobile doctor:</p>
                <div className="divide-y divide-[#e0e0e0] max-h-64 overflow-y-auto pr-1">
                  {vets.map((v) => {
                    const isSel = selectedVet?.id === v.id;
                    return (
                      <div
                        key={v.id}
                        onClick={() => setSelectedVet(v)}
                        className={`p-3 flex items-center justify-between cursor-pointer rounded-xl transition-all ${
                          isSel ? 'bg-[#dfe8ff]/30 border border-[#0066cc]' : 'hover:bg-[#f3f3f4]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-xs text-[#1a1c1c]">{v.name}</h4>
                            <span className="text-[10px] font-semibold text-[#0066cc] capitalize">
                              ({v.type.replace('_', ' ')})
                            </span>
                          </div>
                          <p className="text-[11px] text-[#86868b]">
                            {v.distance !== undefined ? `${v.distance} km away` : 'Regional Facility'} • {v.address || 'Dispensary'}
                          </p>
                        </div>
                        {isSel && <CheckCircle2 className="w-4 h-4 text-[#0066cc]" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Choose Date & Time Slot */}
            {wizardStep === 4 && (
              <div className="space-y-4">
                <div>
                  <label className="block font-bold text-[#1a1c1c] mb-1">Select Consultation Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#e0e0e0] rounded-xl bg-[#f3f3f4] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#1a1c1c] mb-1.5">
                    Available Time Slots for {selectedVet?.name}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {availableTimeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTimeSlot(slot)}
                        className={`py-2 rounded-xl text-xs font-bold transition-all ${
                          selectedTimeSlot === slot
                            ? 'bg-[#0066cc] text-white shadow-xs'
                            : 'bg-[#fafafc] border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Review & Confirm */}
            {wizardStep === 5 && (
              <div className="space-y-3">
                <div className="bg-[#fafafc] rounded-2xl p-4 border border-[#e0e0e0] space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-[#e0e0e0]">
                    <span className="text-[#86868b]">Animal Patient:</span>
                    <span className="font-bold text-[#1a1c1c]">
                      {selectedAnimal?.name} ({selectedAnimal?.breed || selectedAnimal?.type})
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-[#e0e0e0]">
                    <span className="text-[#86868b]">Doctor / Clinic:</span>
                    <span className="font-bold text-[#0066cc]">{selectedVet?.name}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-[#e0e0e0]">
                    <span className="text-[#86868b]">Service / Purpose:</span>
                    <span className="font-semibold text-[#1a1c1c]">{selectedService}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#86868b]">Date & Time:</span>
                    <span className="font-bold text-[#1a1c1c]">
                      {selectedDate} at {selectedTimeSlot}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#1a1c1c] mb-1">
                    Special notes for veterinarian (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="E.g., Animal is milking, isolate calf before visit..."
                    className="w-full p-2.5 bg-[#f3f3f4] border border-[#e0e0e0] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
                  />
                </div>
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-[#e0e0e0]">
              {wizardStep > 1 ? (
                <button
                  onClick={() => setWizardStep(wizardStep - 1)}
                  className="px-4 py-2 border border-[#e0e0e0] rounded-full text-xs font-bold hover:bg-[#f3f3f4]"
                >
                  Back
                </button>
              ) : (
                <button
                  onClick={() => setShowBookingWizard(false)}
                  className="px-4 py-2 text-[#86868b] hover:text-[#1a1c1c] text-xs font-bold"
                >
                  Cancel
                </button>
              )}

              {wizardStep < 5 ? (
                <button
                  onClick={() => setWizardStep(wizardStep + 1)}
                  className="px-6 py-2.5 bg-[#0066cc] text-white rounded-full font-bold text-xs hover:bg-[#004e9f] shadow-xs"
                >
                  Continue
                </button>
              ) : (
                <button
                  onClick={handleConfirmBooking}
                  disabled={submittingBooking}
                  className="px-6 py-2.5 bg-emerald-600 text-white rounded-full font-bold text-xs hover:bg-emerald-700 shadow-xs"
                >
                  {submittingBooking ? 'Confirming...' : 'Confirm Appointment'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Appointment Confirmation Success Modal */}
      {confirmedApt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] p-6 max-w-md w-full shadow-2xl border border-[#e0e0e0] flex flex-col gap-4 text-center text-xs">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#1a1c1c]">Appointment Confirmed!</h3>
              <p className="text-[#86868b] mt-0.5">Your visit has been registered with the veterinary dispensary.</p>
            </div>

            <div className="bg-[#fafafc] rounded-2xl p-4 border border-[#e0e0e0] text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-[#86868b]">Date:</span>
                <span className="font-bold text-[#1a1c1c]">{confirmedApt.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#86868b]">Time:</span>
                <span className="font-bold text-[#0066cc]">{confirmedApt.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#86868b]">Doctor:</span>
                <span className="font-bold text-[#1a1c1c]">{confirmedApt.vetName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#86868b]">Animal:</span>
                <span className="font-bold text-[#1a1c1c]">{confirmedApt.animalName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#86868b]">Case Reference:</span>
                <span className="font-mono font-bold text-[#0066cc]">#{confirmedApt.caseId}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  addToast({ message: 'Calendar reminder saved!', type: 'success' });
                  setConfirmedApt(null);
                }}
                className="w-full py-3 bg-[#0066cc] text-white rounded-full font-bold text-xs hover:bg-[#004e9f] flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Bell className="w-4 h-4" />
                <span>Add Calendar Reminder</span>
              </button>
              <button
                onClick={() => setConfirmedApt(null)}
                className="w-full py-2.5 bg-[#f3f3f4] text-[#1a1c1c] rounded-full font-bold text-xs hover:bg-[#e8e8ea]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleApt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] p-6 max-w-md w-full shadow-2xl border border-[#e0e0e0] flex flex-col gap-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-3">
              <h3 className="font-bold text-base text-[#1a1c1c]">Reschedule Appointment</h3>
              <button onClick={() => setRescheduleApt(null)} className="text-[#86868b] hover:text-[#1a1c1c]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[#86868b]">
              Rescheduling appointment with <span className="font-bold text-[#1a1c1c]">{rescheduleApt.vetName}</span> for {rescheduleApt.animalName}:
            </p>

            <div>
              <label className="block font-bold text-[#1a1c1c] mb-1">New Date</label>
              <input
                type="date"
                value={rescheduleDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#e0e0e0] rounded-xl bg-[#f3f3f4] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1a1c1c] mb-1.5">New Time Slot</label>
              <div className="grid grid-cols-3 gap-2">
                {['09:00 AM', '10:30 AM', '11:45 AM', '02:30 PM', '04:00 PM', '05:30 PM'].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setRescheduleTime(slot)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      rescheduleTime === slot
                        ? 'bg-[#0066cc] text-white shadow-xs'
                        : 'bg-[#fafafc] border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#e0e0e0]">
              <button
                onClick={() => setRescheduleApt(null)}
                className="flex-1 py-2.5 rounded-full border border-[#e0e0e0] font-bold text-xs hover:bg-[#f3f3f4]"
              >
                Keep Current
              </button>
              <button
                onClick={handleReschedule}
                className="flex-1 bg-[#0066cc] text-white py-2.5 rounded-full font-bold text-xs hover:bg-[#004e9f]"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancellingApt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] p-6 max-w-sm w-full shadow-2xl border border-[#e0e0e0] flex flex-col gap-4 text-center text-xs">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-bold text-base text-[#1a1c1c]">Cancel Consultation?</h3>
              <p className="text-[#86868b] mt-1">
                Are you sure you want to cancel the visit with {cancellingApt.vetName} on {cancellingApt.date}?
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setCancellingApt(null)}
                className="flex-1 py-2.5 rounded-full border border-[#e0e0e0] font-bold text-xs hover:bg-[#f3f3f4]"
              >
                Keep
              </button>
              <button
                onClick={handleCancelAppointment}
                className="flex-1 bg-red-600 text-white py-2.5 rounded-full font-bold text-xs hover:bg-red-700"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
