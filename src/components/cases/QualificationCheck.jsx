import React from 'react';
import { CheckCircle2, AlertTriangle, ArrowRight, UserCheck, Stethoscope } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { vetService } from '../../services/vetService';

export const QualificationCheck = ({ diseaseName, onAccept, onTransfer }) => {
  const { user } = useAuth();
  const check = vetService.checkQualification(user, diseaseName);

  return (
    <div className="bg-white rounded-xl shadow-md border border-slate-200 p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
        <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
          <Stethoscope className="w-5 h-5 text-emerald-800" />
          <span>Veterinarian Qualification Check</span>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
          Required: {check.disease?.requiredSpecialization || 'Large Animal Medicine'}
        </span>
      </div>

      {/* Vet Profile Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 p-3 bg-slate-50 rounded-lg text-xs">
        <div>
          <span className="text-slate-500 block">Assigned Vet:</span>
          <span className="font-bold text-slate-800">{user?.name || 'Dr. Arun Kumar'}</span>
        </div>
        <div>
          <span className="text-slate-500 block">Qualification:</span>
          <span className="font-bold text-slate-800">{user?.qualification || 'BVSc & AH'}</span>
        </div>
        <div>
          <span className="text-slate-500 block">Specialization:</span>
          <span className="font-bold text-slate-800">{user?.specialization || 'Large Animal Medicine'}</span>
        </div>
      </div>

      {check.isQualified ? (
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-black text-emerald-900">
                ✓ QUALIFIED TO HANDLE THIS CASE
              </h4>
              <p className="text-xs text-emerald-800 mt-1">
                Your credentials ({user?.qualification}) and specialization ({user?.specialization}) match the disease requirements.
              </p>
            </div>
          </div>
          <button
            onClick={onAccept}
            className="w-full md:w-auto px-5 py-2.5 bg-[#012d1d] hover:bg-[#1b4332] text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center space-x-2 transition-all"
          >
            <UserCheck className="w-4 h-4 text-emerald-300" />
            <span>ACCEPT CASE</span>
          </button>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-7 h-7 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-black text-amber-900">
                ⚠ SPECIALIST REQUIRED
              </h4>
              <p className="text-xs text-amber-800 mt-1">
                {check.reason || 'This case requires expertise outside your current specialization.'}
              </p>
            </div>
          </div>
          <button
            onClick={onTransfer}
            className="w-full md:w-auto px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center space-x-2 transition-all"
          >
            <span>FIND SPECIALIST & TRANSFER</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
