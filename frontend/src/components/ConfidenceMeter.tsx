import React from 'react';

interface ConfidenceMeterProps {
  confidence: number; // 0.0 to 1.0 or 0 to 100
  prediction?: string; // 'REAL' | 'FAKE' | other
  showDetails?: boolean;
}

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({
  confidence,
  prediction,
  showDetails = true,
}) => {
  // Normalize to 0 - 100
  const percent = confidence <= 1.0 ? confidence * 100 : confidence;
  const clampedPercent = Math.min(100, Math.max(0, percent));

  const isReal = prediction === 'REAL';
  const isFake = prediction === 'FAKE';

  let colorClass = 'from-indigo-500 via-cyan-400 to-emerald-400';
  let strokeColor = '#06b6d4';
  let textColor = 'text-cyan-400';

  if (isReal) {
    colorClass = 'from-emerald-600 to-teal-400';
    strokeColor = '#10b981';
    textColor = 'text-emerald-400';
  } else if (isFake) {
    colorClass = 'from-rose-600 to-amber-500';
    strokeColor = '#f43f5e';
    textColor = 'text-rose-400';
  }

  // SVG Circular gauge calculations
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedPercent / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      {/* Circular Radial Gauge */}
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background Track */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="text-slate-800"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
          />
          {/* Animated Progress Arc */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke={strokeColor}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-2xl font-black tracking-tight ${textColor}`}>
            {clampedPercent.toFixed(1)}%
          </span>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">
            Confidence
          </span>
        </div>
      </div>

      {/* Linear Meter Bar */}
      {showDetails && (
        <div className="w-full mt-3 space-y-1.5">
          <div className="flex justify-between text-xs text-slate-400 font-medium">
            <span>Certainty Level</span>
            <span className={textColor}>
              {clampedPercent >= 90
                ? 'Very High'
                : clampedPercent >= 75
                ? 'High'
                : clampedPercent >= 50
                ? 'Moderate'
                : 'Low'}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${colorClass} transition-all duration-1000`}
              style={{ width: `${clampedPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
