import React, { useState } from 'react';
import { Search, Plus, FolderOpen } from 'lucide-react';
import { PatientTable } from '../components/records/PatientTable';
import { AddPatientModal } from '../components/records/AddPatientModal';
import { PatientDetailModal } from '../components/records/PatientDetailModal';
import { initialPatientRecords } from '../data/mockData';

export const PatientRecords = () => {
  const [records, setRecords] = useState(initialPatientRecords);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const filteredRecords = records.filter(r =>
    r.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddPatient = (newRecord) => {
    setRecords(prev => [newRecord, ...prev]);
  };

  return (
    <section className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-[#012d1d] tracking-tight">
            Patient Records
          </h1>
          <p className="text-sm md:text-base text-[#717973] font-medium mt-1">
            Livestock treatment, vaccination history, and diagnostic records.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#012d1d] hover:bg-[#1b4332] text-white px-5 py-3 rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Patient</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#e5e2e1] shadow-xs flex items-center gap-3">
        <Search className="w-5 h-5 text-[#717973] shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search patient ID, farmer name, species..."
          className="w-full bg-transparent outline-none border-none text-sm text-[#1b1b1b] placeholder:text-[#717973]"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="text-xs text-[#717973] font-bold hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Patient Table */}
      <PatientTable
        records={filteredRecords}
        onSelectPatient={(p) => setSelectedPatient(p)}
      />

      {/* Add Patient Modal */}
      <AddPatientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddPatient={handleAddPatient}
      />

      {/* View Patient Detail Modal */}
      <PatientDetailModal
        patient={selectedPatient}
        onClose={() => setSelectedPatient(null)}
      />
    </section>
  );
};
