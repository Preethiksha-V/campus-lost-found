import React from 'react';
import { Sparkles } from 'lucide-react';

export default function MatchBadge({ score, reasons = [] }) {
  if (!score || score < 40) return null;

  const getColor = (val) => {
    if (val >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-emerald-100';
    if (val >= 60) return 'bg-blue-50 text-blue-700 border-blue-300 ring-blue-100';
    return 'bg-amber-50 text-amber-700 border-amber-300 ring-amber-100';
  };

  return (
    <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm ${getColor(score)}`}>
      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
      <span>Possible Match: {score}%</span>
      {reasons.length > 0 && (
        <span className="hidden sm:inline-block text-[10px] font-normal opacity-75 border-l pl-1.5 border-current">
          {reasons.slice(0, 2).join(' & ')}
        </span>
      )}
    </div>
  );
}
