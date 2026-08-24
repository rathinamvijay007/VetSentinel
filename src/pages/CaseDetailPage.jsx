import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  MapPin,
  Phone,
  WifiOff,
  User,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Stethoscope,
  MessageSquare,
  FileText,
  Navigation,
} from 'lucide-react';
import { SeverityBadge } from '../components/cases/SeverityBadge';
import { QualificationCheck } from '../components/cases/QualificationCheck';
import { TransferCaseModal } from '../components/cases/TransferCaseModal';
import { ChatPanel } from '../components/cases/ChatPanel';
import { CaseTimeline } from '../components/cases/CaseTimeline';
import { TreatmentFormModal } from '../components/treatments/TreatmentFormModal';
import { caseService } from '../services/caseService';
import { useToast } from '../context/ToastContext';

export const CaseDetailPage = ({ caseId, setActivePage }) => {
  const [caseItem, setCaseItem] = useState(null);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showTreatmentModal, setShowTreatmentModal] = useState(false);
  const [escalationTimer, setEscalationTimer] = useState(480); // 8 minutes countdown
  const { addToast } = useToast();

  useEffect(() => {
    fetchCase();
  }, [caseId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setEscalationTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchCase = async () => {
    const data = await caseService.getCaseById(caseId || '1023');
    setCaseItem(data);
  };

  if (!caseItem) return <div className="p-8 text-center text-xs text-slate-500">Loading Case Dossier...</div>;

  const handleAcceptCase = async () => {
    const updated = await caseService.acceptCase(caseItem.id);
    setCaseItem({ ...updated });
    addToast(`Case #${caseItem.caseNumber} Accepted successfully! ETA: ${caseItem.etaMinutes} mins.`, 'success');
  };

  const handleTransferSuccess = async (targetVet, reason) => {
    const updated = await caseService.transferCase(caseItem.id, targetVet.name, reason);
    setCaseItem({ ...updated });
    setShowTransferModal(false);
    addToast(`Case successfully transferred to ${targetVet.name}.`, 'warning');
  };

  const handleSubmitTreatment = async (treatmentData) => {
    const updated = await caseService.updateCaseStatus(caseItem.id, 'RESOLVED', `Clinical Diagnosis Recorded: ${treatmentData.diagnosis}`);
    setCaseItem({ ...updated });
    setShowTreatmentModal(false);
    addToast(`Case #${caseItem.caseNumber} marked RESOLVED with saved treatment record!`, 'success');
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Alert & Navigation Back */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActivePage('cases')}
          className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center space-x-1"
        >
          ← Back to Cases List
        </button>

        {/* Escalation Timer */}
        <div className="flex items-center space-x-2 bg-red-100 border border-red-300 text-red-900 px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs">
          <Clock className="w-4 h-4 text-red-600 animate-spin" />
          <span>Emergency Response Timer: {formatTimer(escalationTimer)}</span>
          <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded font-extrabold uppercase">
            {escalationTimer > 0 ? 'WAITING VET RESPONSE' : 'ESCALATED TO DISTRICT OFFICER'}
          </span>
        </div>
      </div>

      {/* Case Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-xl font-black text-slate-900">CASE #{caseItem.caseNumber}</span>
            <SeverityBadge severity={caseItem.severity} />
            <span className="text-xs bg-emerald-100 text-emerald-900 font-bold px-2.5 py-0.5 rounded-full border border-emerald-300">
              {caseItem.status}
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#012d1d]">{caseItem.suspectedDisease}</h1>
          <p className="text-xs text-slate-500 mt-1">Reported: {caseItem.reportedTime} • Source: {caseItem.patient?.reportedBy || 'Pashu Sakhi Meena'}</p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {caseItem.status === 'ACCEPTED' && (
            <button
              onClick={() => setActivePage('map')}
              className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2 transition-all"
            >
              <Navigation className="w-4 h-4 text-emerald-300" />
              <span>NAVIGATE TO FARMER ({caseItem.distanceKm} km)</span>
            </button>
          )}

          {caseItem.status !== 'RESOLVED' && (
            <button
              onClick={() => setShowTreatmentModal(true)}
              className="px-4 py-2.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-2 transition-all"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>RECORD TREATMENT & RESOLVE</span>
            </button>
          )}
        </div>
      </div>

      {/* Qualification Check Component */}
      <QualificationCheck
        diseaseName={caseItem.suspectedDisease}
        onAccept={handleAcceptCase}
        onTransfer={() => setShowTransferModal(true)}
      />

      {/* Main Grid: Farmer & Patient Details vs AI & Symptoms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Details & AI Assessment */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Assessment Card */}
          <div className="bg-gradient-to-br from-[#012d1d] to-[#1b4332] text-white rounded-2xl p-6 shadow-md border border-emerald-800">
            <div className="flex items-center justify-between border-b border-emerald-700/60 pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                <h3 className="font-extrabold text-sm tracking-wide">
                  AI PRELIMINARY DISEASE ASSESSMENT (SIMULATED TRIAGE)
                </h3>
              </div>
              <span className="bg-emerald-400 text-[#012d1d] text-xs font-black px-2.5 py-0.5 rounded-full">
                Confidence: {caseItem.aiAssessment?.confidence || '92%'}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-emerald-300/80 block">Suspected Condition:</span>
                <span className="text-base font-black text-white">{caseItem.aiAssessment?.suspectedDisease || caseItem.suspectedDisease}</span>
              </div>
              <div>
                <span className="text-emerald-300/80 block">Recommended Urgency:</span>
                <span className="font-bold text-red-300 uppercase">{caseItem.aiAssessment?.recommendedUrgency || 'CRITICAL'}</span>
              </div>
              <div>
                <span className="text-emerald-300/80 block">Recommended Action:</span>
                <p className="text-emerald-100 font-medium leading-relaxed">{caseItem.aiAssessment?.recommendedAction}</p>
              </div>
              <div className="pt-2 border-t border-emerald-800/80 text-[10px] text-emerald-300/70 italic">
                ⚠ {caseItem.aiAssessment?.disclaimer || 'AI assistance does not replace professional veterinary diagnosis.'}
              </div>
            </div>
          </div>

          {/* Farmer & Livestock Dossier Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Farmer Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="font-bold text-xs text-slate-900 uppercase">Farmer Profile</h3>
                {!caseItem.farmer.hasSmartphone && (
                  <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded flex items-center space-x-1">
                    <WifiOff className="w-3 h-3 text-amber-700" />
                    <span>NO SMARTPHONE / NO INTERNET</span>
                  </span>
                )}
              </div>
              <div className="space-y-1.5 text-xs text-slate-700">
                <div>Farmer Name: <strong className="text-slate-900">{caseItem.farmer.name}</strong></div>
                <div>Farm: <strong className="text-slate-900">{caseItem.farmer.farmName}</strong></div>
                <div>Location: <strong className="text-slate-900">{caseItem.farmer.village}, {caseItem.farmer.district}</strong></div>
                <div>Contact Phone: <strong className="text-slate-900">{caseItem.farmer.phone}</strong></div>
                <div className="text-[11px] text-slate-500 pt-1">
                  Reported via: <strong>{caseItem.reportedByAgentName || 'Pashu Sakhi Meena'}</strong>
                </div>
              </div>
            </div>

            {/* Animal Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="font-bold text-xs text-slate-900 uppercase">Animal Patient Record</h3>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                  Tag: #{caseItem.patient.tagNumber}
                </span>
              </div>
              <div className="space-y-1.5 text-xs text-slate-700">
                <div>Species: <strong className="text-slate-900">{caseItem.patient.species}</strong></div>
                <div>Breed: <strong className="text-slate-900">{caseItem.patient.breed}</strong></div>
                <div>Age / Sex: <strong className="text-slate-900">{caseItem.patient.age} / {caseItem.patient.sex || 'Female'}</strong></div>
                <div>Weight: <strong className="text-slate-900">{caseItem.patient.weightKg || 380} kg</strong></div>
              </div>
            </div>
          </div>

          {/* Symptoms List */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-3">
              Reported Clinical Symptoms
            </h3>
            <div className="flex flex-wrap gap-2">
              {caseItem.symptoms.map((sym, idx) => (
                <span key={idx} className="bg-slate-100 text-slate-800 border border-slate-300 font-semibold px-3 py-1 rounded-lg text-xs">
                  • {sym}
                </span>
              ))}
            </div>
          </div>

          {/* Case Digital Audit Timeline */}
          <CaseTimeline timeline={caseItem.timeline} />
        </div>

        {/* Right Col: Communication Panel */}
        <div className="space-y-6">
          <ChatPanel
            caseId={caseItem.id}
            chatMessages={caseItem.chatMessages}
            onNewMessage={(msg) => fetchCase()}
          />
        </div>
      </div>

      {/* Modals */}
      <TransferCaseModal
        isOpen={showTransferModal}
        onClose={() => setShowTransferModal(false)}
        caseItem={caseItem}
        onTransferSuccess={handleTransferSuccess}
      />

      <TreatmentFormModal
        isOpen={showTreatmentModal}
        onClose={() => setShowTreatmentModal(false)}
        caseItem={caseItem}
        onSubmitTreatment={handleSubmitTreatment}
      />
    </div>
  );
};
