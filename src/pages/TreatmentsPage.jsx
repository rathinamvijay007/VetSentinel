import React from 'react';
import { ClipboardList, FileText, CheckCircle2 } from 'lucide-react';

export const TreatmentsPage = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-xl font-black text-slate-900 tracking-tight">Clinical Treatment Records</h1>
        <p className="text-xs text-slate-500 mt-1">
          Historical diagnoses, medication dosages, procedures, and treatment outcomes.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <div className="space-y-3">
          {[
            { id: 1, date: '24 Aug 2026', caseNo: 'CASE-1023', farmer: 'Kumar Farm', diag: 'Lumpy Skin Disease', med: 'Meloxicam 15ml, Oxytetracycline 20ml', outcome: 'Under Isolation & Supportive Care' },
            { id: 2, date: '22 Aug 2026', caseNo: 'CASE-1018', farmer: 'Singh Dairy', diag: 'Subclinical Mastitis', med: 'Intramammary Ceftiofur', outcome: 'Resolved' },
            { id: 3, date: '18 Aug 2026', caseNo: 'CASE-1010', farmer: 'Patel Farm', diag: 'Bovine Respiratory Infection', med: 'Florfenicol 300mg/ml', outcome: 'Resolved' },
          ].map((t) => (
            <div key={t.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-black text-slate-900">{t.caseNo} — {t.diag}</span>
                <span className="text-[10px] text-slate-400 font-mono">{t.date}</span>
              </div>
              <div>Farmer: <strong>{t.farmer}</strong></div>
              <div>Prescribed Medication: <strong className="text-emerald-900">{t.med}</strong></div>
              <div>Clinical Outcome: <strong className="text-emerald-800">{t.outcome}</strong></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
