import React from 'react';
import { Eye, Edit2, History, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const PatientTable = ({ records, onSelectPatient }) => {
  const { addToast } = useToast();

  const handleEditClick = (patientName) => {
    addToast(`Editing clinical record for ${patientName}`, "info");
  };

  const handleHistoryClick = (patientName) => {
    addToast(`Loading vaccination history log for ${patientName}`, "info");
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#e5e2e1] bg-white shadow-xs">
      <table id="patientTable" className="w-full text-left border-collapse">
        <thead className="bg-[#f6f3f2] border-b border-[#e5e2e1]">
          <tr>
            <th className="p-4 text-xs font-bold text-[#012d1d] uppercase tracking-wider">Patient</th>
            <th className="p-4 text-xs font-bold text-[#012d1d] uppercase tracking-wider">Farmer</th>
            <th className="p-4 text-xs font-bold text-[#012d1d] uppercase tracking-wider">Species</th>
            <th className="p-4 text-xs font-bold text-[#012d1d] uppercase tracking-wider">Last Visit</th>
            <th className="p-4 text-xs font-bold text-[#012d1d] uppercase tracking-wider">Status</th>
            <th className="p-4 text-xs font-bold text-[#012d1d] uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-[#f0eded]">
          {records.length === 0 ? (
            <tr>
              <td colSpan="6" className="p-8 text-center text-[#717973] font-medium text-sm">
                No matching patient records found.
              </td>
            </tr>
          ) : (
            records.map((row) => {
              let badgeStyle = 'bg-emerald-100 text-emerald-800';
              if (row.status === 'Emergency') badgeStyle = 'bg-[#ffdad6] text-[#ba1a1a] font-bold';
              else if (row.status === 'Follow-up') badgeStyle = 'bg-amber-100 text-amber-800 font-bold';

              return (
                <tr key={row.id} className="hover:bg-[#f6f3f2] transition-colors">
                  <td className="p-4 font-bold text-[#012d1d] text-sm">
                    {row.patientName}
                    <span className="block text-[11px] font-mono font-normal text-[#717973]">
                      #{row.id}
                    </span>
                  </td>

                  <td className="p-4 text-sm text-[#414844] font-medium">
                    {row.farmerName}
                  </td>

                  <td className="p-4 text-sm text-[#414844] font-medium">
                    {row.species}
                  </td>

                  <td className="p-4 text-sm text-[#717973] font-medium">
                    {row.lastVisit}
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs inline-block shadow-2xs ${badgeStyle}`}>
                      {row.status}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onSelectPatient(row)}
                        className="p-1.5 rounded-lg hover:bg-[#cce6d0] text-[#012d1d] transition-colors"
                        title="View Record"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditClick(row.patientName)}
                        className="p-1.5 rounded-lg hover:bg-[#f0eded] text-[#414844] transition-colors"
                        title="Edit Record"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleHistoryClick(row.patientName)}
                        className="p-1.5 rounded-lg hover:bg-[#f0eded] text-[#717973] transition-colors"
                        title="Vaccination History"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
