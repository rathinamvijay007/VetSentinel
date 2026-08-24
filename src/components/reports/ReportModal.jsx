import React, { useState } from 'react';
import { X, FileText, Download, CheckCircle2, Shield } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ReportModal = ({ isOpen, onClose }) => {
  const [reportType, setReportType] = useState('Disease Outbreak Summary');
  const [district, setDistrict] = useState('Nashik');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [isGenerating, setIsGenerating] = useState(false);
  const { addToast } = useToast();

  if (!isOpen) return null;

  const handleGenerate = (format) => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      addToast(`Government Report (${reportType}) exported as ${format} successfully!`, 'success');
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 bg-[#012d1d] text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm">Generate Official Government Report</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Report Classification:</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option>Disease Outbreak Summary</option>
              <option>Veterinary Activity & Visit Audit</option>
              <option>District Livestock Vaccination Coverage</option>
              <option>Critical Case Emergency Response Log</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">District / Region:</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option>Nashik</option>
              <option>Pune</option>
              <option>Nagpur</option>
              <option>Ahmednagar</option>
              <option>All Maharashtra Districts</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Time Horizon:</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 3 Months</option>
              <option>Year-to-Date 2026</option>
            </select>
          </div>

          <div className="pt-2 flex flex-col space-y-2">
            <button
              onClick={() => handleGenerate('PDF')}
              disabled={isGenerating}
              className="w-full py-2.5 bg-[#012d1d] hover:bg-[#1b4332] text-white text-xs font-bold rounded-lg shadow-md flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>{isGenerating ? 'Generating Official PDF...' : 'GENERATE PDF REPORT'}</span>
            </button>
            <button
              onClick={() => handleGenerate('CSV')}
              disabled={isGenerating}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg border border-slate-300 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              <FileText className="w-4 h-4 text-slate-600" />
              <span>EXPORT DATASET (CSV)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
