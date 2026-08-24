import React from 'react';
import { Bot, AlertTriangle, ShieldCheck, Info } from 'lucide-react';

export const AIAssessmentCard = ({ assessment }) => {
  return (
    <div className="bg-white rounded-2xl shadow-md border-t-4 border-t-[#ba1a1a] border-x border-b border-[#e5e2e1] overflow-hidden">
      <div className="bg-[#f6f3f2] p-4 border-b border-[#e5e2e1] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-[#012d1d]" />
          <h2 className="font-extrabold text-sm md:text-base text-[#012d1d] uppercase tracking-wider">
            🤖 AI PRELIMINARY ASSESSMENT
          </h2>
        </div>

        <span className="bg-[#012d1d] text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-2xs">
          Confidence: {assessment.confidence}
        </span>
      </div>

      <div className="p-5 space-y-4">
        <div className="bg-[#ffdad6]/40 border border-[#ba1a1a]/30 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-[#ba1a1a] font-extrabold text-lg md:text-xl">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h3>Suspected: {assessment.suspectedDisease}</h3>
          </div>

          <p className="mt-2 text-xs md:text-sm text-[#414844] font-medium leading-relaxed">
            {assessment.summary}
          </p>
        </div>

        <div>
          <h4 className="font-bold text-sm text-[#012d1d] mb-2.5">
            Reported Symptoms Analysis
          </h4>

          <div className="flex flex-wrap gap-2">
            {assessment.symptoms.map((symptom, idx) => (
              <span
                key={idx}
                className="bg-[#f6f3f2] border border-[#e5e2e1] text-[#012d1d] px-3 py-1.5 rounded-full text-xs font-semibold shadow-2xs"
              >
                {symptom}
              </span>
            ))}
          </div>
        </div>

        {/* Disclaimer Notice */}
        <div className="mt-4 pt-3 border-t border-[#f0eded] flex items-center gap-2 text-xs text-[#717973] font-medium">
          <Info className="w-4 h-4 text-[#012d1d] shrink-0" />
          <span>
            {assessment.disclaimer || "AI-assisted preliminary assessment — veterinarian confirmation required."}
          </span>
        </div>
      </div>
    </div>
  );
};
