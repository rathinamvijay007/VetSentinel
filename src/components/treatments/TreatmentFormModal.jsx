import React, { useState } from 'react';
import { X, Save, CheckCircle2, ClipboardList } from 'lucide-react';

export const TreatmentFormModal = ({ isOpen, onClose, caseItem, onSubmitTreatment }) => {
  const [diagnosis, setDiagnosis] = useState(caseItem?.suspectedDisease || 'Lumpy Skin Disease');
  const [treatment, setTreatment] = useState('Administered Meloxicam 15ml IM, Antiseptic Spray on Cutaneous Lesions, Isolated in Dry Stall.');
  const [medications, setMedications] = useState('Meloxicam 15ml, Oxytetracycline 20ml');
  const [dosage, setDosage] = useState('Once Daily for 3 Days');
  const [followUpDate, setFollowUpDate] = useState('2026-08-27');
  const [notes, setNotes] = useState('Farmer instructed to maintain strict quarantine and notify if fever rises above 104.5°F.');

  if (!isOpen || !caseItem) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitTreatment({
      diagnosis,
      treatment,
      medications,
      dosage,
      followUpDate,
      notes,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 bg-[#012d1d] text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ClipboardList className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm">Record Clinical Diagnosis & Treatment</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Final Veterinary Diagnosis:</label>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Treatment Protocol & Procedures:</label>
            <textarea
              value={treatment}
              onChange={(e) => setTreatment(e.target.value)}
              rows={3}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Medications Prescribed:</label>
              <input
                type="text"
                value={medications}
                onChange={(e) => setMedications(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Dosage & Frequency:</label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Follow-up Date:</label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Veterinarian Notes:</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#012d1d] hover:bg-[#1b4332] text-white rounded-lg shadow-md flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4 text-emerald-300" />
              <span>SAVE & RESOLVE CASE</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
