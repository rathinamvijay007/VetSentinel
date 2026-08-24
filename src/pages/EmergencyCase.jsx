import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, Navigation, ArrowLeft } from 'lucide-react';
import { FarmerDetailsCard } from '../components/emergency/FarmerDetailsCard';
import { PatientDetailsCard } from '../components/emergency/PatientDetailsCard';
import { AIAssessmentCard } from '../components/emergency/AIAssessmentCard';
import { EmergencyResponseCard } from '../components/emergency/EmergencyResponseCard';
import { MiniMapView } from '../components/emergency/MiniMapView';
import { ChatPanel } from '../components/emergency/ChatPanel';
import { RerouteModal } from '../components/emergency/RerouteModal';
import { emergencyCasesData } from '../data/mockData';
import { useToast } from '../context/ToastContext';

export const EmergencyCase = ({ caseId = "1023", onBackToDashboard }) => {
  const selectedCase = emergencyCasesData.find(c => c.id === caseId) || emergencyCasesData[0];
  const [caseStatus, setCaseStatus] = useState(selectedCase.status || "Pending Acknowledgment");
  const [isRerouteOpen, setIsRerouteOpen] = useState(false);
  const { addToast } = useToast();

  const handleAcceptCase = () => {
    setCaseStatus("Accepted & Active Response");
    addToast(`Emergency Case ${selectedCase.caseNumber} accepted successfully. Navigation & response team notified.`, "success");
  };

  const isAccepted = caseStatus.includes("Accepted");

  return (
    <section className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Back button + Header */}
      <div>
        <button
          onClick={onBackToDashboard}
          className="text-xs md:text-sm text-[#012d1d] font-bold hover:underline mb-3 flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-[#ba1a1a] text-white rounded-xl shadow-xs">
                <AlertTriangle className="w-6 h-6 animate-soft-pulse" />
              </span>
              <h1 className="text-2xl md:text-4xl font-extrabold text-[#012d1d] tracking-tight">
                Emergency Case #{selectedCase.id}
              </h1>
            </div>
            <p className="text-xs md:text-sm text-[#717973] font-medium mt-1">
              Reported just now via Field Agent • {selectedCase.reportedTime}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-4 py-2 rounded-xl text-xs md:text-sm font-extrabold shadow-2xs ${
              isAccepted
                ? 'bg-[#1b4332] text-white ring-2 ring-emerald-400/40'
                : 'bg-[#ffdad6] text-[#ba1a1a] border border-red-300'
            }`}>
              {isAccepted ? '✓ CASE ACCEPTED & ACTIVE' : selectedCase.priority}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Column (Details & AI) vs Right Column (Map & Chat) */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 space-y-6">
          {/* Farmer & Patient Details */}
          <div className="grid md:grid-cols-2 gap-4">
            <FarmerDetailsCard farmer={selectedCase.farmer} />
            <PatientDetailsCard patient={selectedCase.patient} />
          </div>

          {/* AI Preliminary Assessment Card */}
          <AIAssessmentCard assessment={selectedCase.aiAssessment} />

          {/* Emergency Response & Navigation Card */}
          <EmergencyResponseCard distance={`${selectedCase.distanceKm} km`} eta={`${selectedCase.etaMinutes} min`} />
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5 space-y-6">
          {/* Location Map View */}
          <MiniMapView />

          {/* Pashu Sakhi Communication Panel */}
          <ChatPanel initialMessages={selectedCase.chatMessages} />
        </div>
      </div>

      {/* Case Actions Footer Bar */}
      <div className="bg-white border border-[#e5e2e1] rounded-2xl p-5 shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="font-extrabold text-base md:text-lg text-[#012d1d]">
            Acknowledge Emergency Response
          </h3>
          <p className="text-xs md:text-sm text-[#717973] font-medium">
            Field agent Pashu Sakhi Meena is awaiting active vet dispatch confirmation.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <button
            onClick={() => setIsRerouteOpen(true)}
            className="flex-1 md:flex-initial border border-[#012d1d] text-[#012d1d] hover:bg-[#f6f3f2] px-5 py-3 rounded-xl font-bold text-xs md:text-sm transition-colors cursor-pointer"
          >
            Reject / Re-route
          </button>

          <button
            onClick={handleAcceptCase}
            disabled={isAccepted}
            className={`flex-1 md:flex-initial px-6 py-3 rounded-xl font-extrabold text-xs md:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isAccepted
                ? 'bg-emerald-700 text-white cursor-default opacity-90'
                : 'bg-[#ba1a1a] hover:bg-red-700 text-white active:scale-95'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isAccepted ? '✓ Case Accepted' : '✓ Accept Case'}</span>
          </button>
        </div>
      </div>

      {/* Reroute Modal */}
      <RerouteModal
        isOpen={isRerouteOpen}
        onClose={() => setIsRerouteOpen(false)}
        onConfirmReroute={() => setCaseStatus("Re-routed to Sector 5 Unit")}
      />
    </section>
  );
};
