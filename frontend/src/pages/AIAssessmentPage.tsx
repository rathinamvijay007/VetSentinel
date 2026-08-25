// ============================================
// PashuCare — AI Clinical Assessment Result Viewer
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Calendar, AlertCircle, ArrowLeft } from 'lucide-react';
import { useTranslation } from '../i18n';
import { aiApi } from '../services/api';
import { LoadingSpinner, RiskBadge } from '../components/ui';
import type { AIAssessment } from '../types';

export function AIAssessmentPage() {
  const { t } = useTranslation();
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<AIAssessment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aiApi.getAssessment(caseId || '1').then((res) => {
      setAssessment(res);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [caseId]);

  if (loading) return <LoadingSpinner text="Loading AI assessment report..." />;

  if (!assessment) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center gap-4 bg-white rounded-2xl border border-[#e0e0e0]">
        <h2 className="text-lg font-bold text-[#1a1c1c]">No Assessment Record Found</h2>
        <p className="text-xs text-[#86868b]">Please submit a report for your sick animal to trigger AI health triage.</p>
        <button
          onClick={() => navigate('/report')}
          className="px-5 py-2.5 bg-[#0066cc] text-white font-bold text-xs rounded-full hover:bg-[#004e9f]"
        >
          Go to Health Report Wizard
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full max-w-3xl mx-auto gap-6 pb-12 font-sans">
      <div className="flex items-center gap-4 pb-6 border-b border-[#e0e0e0]">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full bg-[#f3f3f4] text-[#1a1c1c] hover:bg-[#e0e0e0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1c1c] tracking-tight">{t.ai.title}</h1>
          <p className="text-xs sm:text-sm text-[#86868b] mt-0.5">Automated clinical decision support & differential triage</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-[22px] border border-[#e0e0e0] p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#414753]">
              {t.ai.preliminaryAssessment}
            </span>
            <RiskBadge level={assessment.riskLevel} />
          </div>

          <div className="space-y-1">
            <span className="text-xs text-[#86868b]">{t.ai.possibleCondition}</span>
            <h2 className="text-2xl font-bold text-[#1a1c1c]">{assessment.possibleCondition}</h2>
          </div>

          <div className="space-y-1 pt-2">
            <div className="flex justify-between text-xs text-[#414753]">
              <span>{t.ai.confidence}</span>
              <span className="font-semibold">{assessment.confidence}%</span>
            </div>
            <div className="w-full bg-[#f3f3f4] rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#0066cc] h-full rounded-full"
                style={{ width: `${assessment.confidence}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[22px] p-5 border-l-4 border-l-[#d70015] border-[#e0e0e0] shadow-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#d70015] shrink-0 mt-0.5" />
          <div className="text-xs text-[#414753] space-y-0.5">
            <p className="font-bold text-[#1a1c1c]">{t.ai.important}</p>
            <p className="text-[#414753]">{assessment.disclaimer}</p>
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-[#e0e0e0] p-6 space-y-3 shadow-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#414753]">
            {t.ai.recommendedAction}
          </h3>
          <ul className="divide-y divide-[#e0e0e0]/60 text-xs">
            {assessment.recommendations.map((rec, i) => (
              <li key={i} className="py-3 flex items-start gap-3 text-[#1a1c1c]">
                <span className="font-bold text-[#0066cc]">{i + 1}.</span>
                <span>{rec.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate('/find-vet')}
            className="bg-[#0066cc] text-white px-6 py-3 rounded-full font-bold text-xs flex-1 flex items-center justify-center gap-2 hover:bg-[#004e9f]"
          >
            <MapPin className="w-4 h-4" />
            <span>{t.ai.findVetNearby}</span>
          </button>
          <button
            onClick={() => navigate('/appointments')}
            className="bg-[#fafafc] text-[#1a1c1c] border border-[#e0e0e0] px-6 py-3 rounded-full font-bold text-xs flex-1 flex items-center justify-center gap-2 hover:bg-[#f3f3f4]"
          >
            <Calendar className="w-4 h-4" />
            <span>{t.ai.requestVetHelp}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
