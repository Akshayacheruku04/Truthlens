import React from 'react';
import { AlertCircle, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function EvidenceCard({ confidenceScore, evidenceUsed, reasons = [] }) {
  return (
    <div className="glass-card p-6 flex flex-col gap-5 h-full">
      <div className="flex items-center gap-3 border-b border-slate-200/50 dark:border-slate-800/50 pb-3">
        <ShieldAlert className="w-6 h-6 text-indigo-500" />
        <h3 className="text-lg font-bold font-outfit text-slate-800 dark:text-white">
          Explainable AI Metadata
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Confidence Card */}
        <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/20">
          <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">
            System Confidence
          </h4>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {confidenceScore}%
            </span>
            <span className="text-xs text-slate-400">
              (High Consistency)
            </span>
          </div>
        </div>

        {/* Evidence Card */}
        <div className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/20">
          <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-slate-400" />
            Verification Footprint
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {evidenceUsed || "No external citations loaded."}
          </p>
        </div>
      </div>

      {reasons && reasons.length > 0 && (
        <div className="flex flex-col gap-2">
          <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            Key Reasoning Factors
          </h4>
          <ul className="flex flex-col gap-2">
            {reasons.map((reason, idx) => (
              <li 
                key={idx} 
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
