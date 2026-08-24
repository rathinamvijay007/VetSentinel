import React, { useState, useEffect } from 'react';
import { X, Check, ShieldCheck, MapPin, Award, Clock, ArrowRight } from 'lucide-react';
import { vetService } from '../../services/vetService';

export const TransferCaseModal = ({ isOpen, onClose, caseItem, onTransferSuccess }) => {
  const [vets, setVets] = useState([]);
  const [selectedVet, setSelectedVet] = useState(null);
  const [reason, setReason] = useState('Specialist required for disease expertise');

  useEffect(() => {
    if (caseItem) {
      vetService.getQualifiedVets(caseItem.suspectedDisease).then((res) => {
        setVets(res);
        if (res.length > 0) setSelectedVet(res[0]);
      });
    }
  }, [caseItem]);

  if (!isOpen || !caseItem) return null;

  const handleConfirmTransfer = () => {
    if (!selectedVet) return;
    onTransferSuccess(selectedVet, reason);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 bg-[#012d1d] text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm">Smart Vet Specialist Matching & Case Transfer</h3>
            <p className="text-[11px] text-emerald-300">Case #{caseItem.caseNumber} — {caseItem.suspectedDisease}</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-4">
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-xs text-amber-900 flex items-center justify-between">
            <span>Required Expertise: <strong>{caseItem.requiredSpecialization || 'Specialist'}</strong></span>
            <span className="bg-amber-200 font-bold px-2 py-0.5 rounded text-[10px]">DANGER CRITICAL</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Ranked Qualified Veterinarians (Smart Matching):
            </label>
            <div className="space-y-3">
              {vets.map((v, idx) => (
                <div
                  key={v.id}
                  onClick={() => setSelectedVet(v)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedVet?.id === v.id
                      ? 'border-emerald-600 bg-emerald-50/60 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 rounded-full bg-[#012d1d] text-white font-bold text-xs flex items-center justify-center border border-emerald-500">
                        {v.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-xs text-slate-900">{v.name}</span>
                          {idx === 0 && (
                            <span className="bg-emerald-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                              ★ BEST MATCH
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">{v.qualification} • {v.specialization}</p>
                        <div className="flex items-center space-x-3 mt-2 text-[11px] text-slate-500">
                          <span className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3 text-emerald-600" />
                            <span>{v.distanceKm} km away</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>Workload: {v.activeWorkload} active</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    {selectedVet?.id === v.id && (
                      <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Transfer Rationale / Notes:</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmTransfer}
            className="px-5 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-md flex items-center space-x-1.5 transition-all"
          >
            <span>CONFIRM CASE TRANSFER</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
