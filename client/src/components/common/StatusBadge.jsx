import React from 'react';

export default function StatusBadge({ status, type }) {
  if (type) {
    const isLost = type.toUpperCase() === 'LOST';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${
        isLost 
          ? 'bg-rose-100 text-rose-800 border border-rose-200' 
          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
      }`}>
        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isLost ? 'bg-rose-500' : 'bg-emerald-500'}`} />
        {type}
      </span>
    );
  }

  const getStatusStyles = () => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CLAIM_REQUESTED':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CLAIM_APPROVED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'RECOVERY_IN_PROGRESS':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'RECOVERED':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'CLOSED':
      case 'REJECTED':
      case 'CANCELLED':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatText = (text) => {
    if (!text) return '';
    return text.replace(/_/g, ' ');
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${getStatusStyles()}`}>
      {formatText(status)}
    </span>
  );
}
