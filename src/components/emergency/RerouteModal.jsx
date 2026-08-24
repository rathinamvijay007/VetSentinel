import React, { useState } from 'react';
import { X, AlertTriangle, Send, ShieldAlert } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const RerouteModal = ({ isOpen, onClose, onConfirmReroute }) => {
  const [reason, setReason] = useState('distance');
  const [targetVet, setTargetVet] = useState('Dr. Priya Sharma (Sector 5 Unit)');
  const [notes, setNotes] = useState('');
  const { addToast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast(`Case #1023 successfully re-routed to ${targetVet}. Notification sent.`, "warning");
    onConfirmReroute();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[#e5e2e1] overflow-hidden">
        <div className="p-4 bg-[#ba1a1a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="font-extrabold text-base">Re-route Emergency Case</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
          <div>
            <label className="font-bold text-[#012d1d] block mb-1.5">
              Reason for Re-routing / Rejection
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
            >
              <option value="distance">Currently handling critical surgery elsewhere</option>
              <option value="capacity">Vehicle unit out of radius (&gt;25 km)</option>
              <option value="specialist">Requires specialized bovine surgical unit</option>
              <option value="other">Other emergency dispatch priority</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-[#012d1d] block mb-1.5">
              Target Veterinary Unit
            </label>
            <select
              value={targetVet}
              onChange={(e) => setTargetVet(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
            >
              <option value="Dr. Priya Sharma (Sector 5 Unit)">Dr. Priya Sharma (Sector 5 Unit • 4.1 km away)</option>
              <option value="Dr. Suresh Nair (Mobile Unit 2)">Dr. Suresh Nair (Mobile Unit 2 • 7.8 km away)</option>
              <option value="District Central Command Center">District Central Command Dispatch</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-[#012d1d] block mb-1.5">
              Additional Notes for Command Center
            </label>

            <textarea
              rows="3"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Provide instructions for Pashu Sakhi Meena..."
              className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
            ></textarea>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-[#e5e2e1] font-bold text-[#717973] hover:bg-[#f6f3f2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-[#ba1a1a] text-white font-bold hover:bg-red-700 shadow-md"
            >
              Confirm Re-route
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
