import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmergencyTicker = () => {
  return (
    <div className="w-full bg-slate-900 dark:bg-slate-950 text-slate-200 border-b border-slate-800 text-xs py-2 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 shrink-0 bg-brand-600 text-white font-medium px-2 py-0.5 rounded text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span>Dispatch</span>
          </span>
          <p className="text-slate-300 truncate">
            <span className="font-medium text-white">O- blood needed:</span> 2 units at Aga Khan Hospital, Karachi (4m ago)
          </p>
        </div>

        <Link
          to="/requests"
          className="inline-flex items-center gap-1 font-medium text-brand-400 hover:text-brand-300 transition-colors shrink-0 text-xs"
        >
          <span>All requests</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default EmergencyTicker;
