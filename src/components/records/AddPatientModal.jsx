import React, { useState } from 'react';
import { X, Plus, User, HeartPulse, MapPin, Tag } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const AddPatientModal = ({ isOpen, onClose, onAddPatient }) => {
  const [patientId, setPatientId] = useState(`C${Math.floor(1000 + Math.random() * 9000)}`);
  const [patientName, setPatientName] = useState('');
  const [farmerName, setFarmerName] = useState('');
  const [species, setSpecies] = useState('Cow');
  const [breed, setBreed] = useState('Jersey Cross');
  const [age, setAge] = useState('3 Yrs');
  const [location, setLocation] = useState('Nashik, Maharashtra');
  const [symptoms, setSymptoms] = useState('');
  const [status, setStatus] = useState('Stable');
  const { addToast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!farmerName.trim()) {
      addToast("Please provide farmer name", "warning");
      return;
    }

    const newRecord = {
      id: patientId,
      patientName: patientName || `${species} #${patientId}`,
      farmerName,
      species,
      breed,
      age,
      location,
      lastVisit: "24 Aug 2026",
      status,
      statusType: status === 'Emergency' ? 'error' : status === 'Follow-up' ? 'warning' : 'success',
      symptoms: symptoms || "Routine checkup completed"
    };

    onAddPatient(newRecord);
    addToast(`New patient record ${newRecord.patientName} created successfully.`, "success");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-[#e5e2e1] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-4 bg-[#012d1d] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#cce6d0]" />
            <h3 className="font-extrabold text-base">Add New Patient Record</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 text-white/80">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#012d1d] block mb-1">
                Patient Tag ID
              </label>
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-mono outline-none focus:border-[#012d1d]"
                required
              />
            </div>

            <div>
              <label className="font-bold text-[#012d1d] block mb-1">
                Species
              </label>
              <select
                value={species}
                onChange={(e) => {
                  setSpecies(e.target.value);
                  setPatientName(`${e.target.value} #${patientId}`);
                }}
                className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
              >
                <option value="Cow">Cow (Bovine)</option>
                <option value="Buffalo">Buffalo (Bubaline)</option>
                <option value="Sheep">Sheep (Ovine)</option>
                <option value="Goat">Goat (Caprine)</option>
                <option value="Bull">Bull</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-[#012d1d] block mb-1">
              Farmer / Owner Name
            </label>
            <input
              type="text"
              value={farmerName}
              onChange={(e) => setFarmerName(e.target.value)}
              placeholder="e.g. Ramesh Patel Farm"
              className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#012d1d] block mb-1">
                Breed
              </label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
              />
            </div>

            <div>
              <label className="font-bold text-[#012d1d] block mb-1">
                Age
              </label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-[#012d1d] block mb-1">
              Farm Location Address
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
            />
          </div>

          <div>
            <label className="font-bold text-[#012d1d] block mb-1">
              Clinical Symptoms / Notes
            </label>
            <textarea
              rows="2"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe symptoms or treatment history..."
              className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
            ></textarea>
          </div>

          <div>
            <label className="font-bold text-[#012d1d] block mb-1">
              Initial Health Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] font-medium outline-none focus:border-[#012d1d]"
            >
              <option value="Stable">Stable (Healthy)</option>
              <option value="Emergency">Emergency (Requires Triage)</option>
              <option value="Follow-up">Follow-up Needed</option>
            </select>
          </div>

          <div className="pt-3 flex gap-3 border-t border-[#e5e2e1]">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-[#e5e2e1] font-bold text-[#717973] hover:bg-[#f6f3f2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-[#012d1d] text-white font-bold hover:bg-[#1b4332] shadow-md"
            >
              Save Patient Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
