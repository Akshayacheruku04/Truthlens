import React from 'react';

export default function ConfidenceGauge({ score, label = "Confidence", size = 120 }) {
  const radius = (size - 16) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Determine colors based on score
  let colorClass = "stroke-rose-500 text-rose-500";
  let bgClass = "bg-rose-500/10 text-rose-500 border-rose-500/20";
  
  if (score >= 80) {
    colorClass = "stroke-emerald-500 text-emerald-500";
    bgClass = "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
  } else if (score >= 50) {
    colorClass = "stroke-amber-500 text-amber-500";
    bgClass = "bg-amber-500/10 text-amber-500 border-amber-500/20";
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 rounded-2xl border glass">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background track circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            className="stroke-slate-200 dark:stroke-slate-800"
            fill="transparent"
            strokeWidth="8"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Active progress circle */}
          <circle
            className={`transition-all duration-1000 ease-out ${colorClass}`}
            fill="transparent"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>
        {/* Central text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold font-outfit text-slate-800 dark:text-white">
            {score}%
          </span>
        </div>
      </div>
      <span className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </span>
    </div>
  );
}
