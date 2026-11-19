import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Flame, ShieldAlert, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const RECENT_TICKER_ITEMS = [
  { id: 1, type: 'critical', text: 'CRITICAL: 2 Units of O- required at Aga Khan Hospital, Karachi', time: '4m ago', group: 'O-' },
  { id: 2, type: 'urgent', text: 'URGENT: B+ Platelets needed at Shaukat Khanum, Lahore', time: '11m ago', group: 'B+' },
  { id: 3, type: 'fulfilled', text: 'MATCHED: 2 Donors accepted A+ ticket at PIMS, Islamabad', time: '18m ago', group: 'A+' },
  { id: 4, type: 'critical', text: 'CRITICAL: AB- Blood needed at Civil Hospital, Karachi', time: '24m ago', group: 'AB-' }
];

const EmergencyTicker = () => {
  return (
    <div className="w-full bg-slate-900 text-white border-y border-slate-800 text-xs overflow-hidden py-2 px-4 shadow-inner">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Ticker Tag */}
        <div className="flex items-center gap-2 shrink-0 bg-brand-600/90 text-white font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider text-[10px] shadow-sm shadow-brand-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          <span>Live Dispatch</span>
        </div>

        {/* Marquee Stream */}
        <div className="flex-1 overflow-hidden relative">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
            className="flex items-center gap-8 whitespace-nowrap"
          >
            {[...RECENT_TICKER_ITEMS, ...RECENT_TICKER_ITEMS].map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-slate-300">
                <span className={`w-2 h-2 rounded-full ${
                  item.type === 'critical' ? 'bg-rose-500 animate-ping' :
                  item.type === 'urgent' ? 'bg-amber-400' : 'bg-emerald-400'
                }`} />
                <span className="font-semibold text-white">{item.text}</span>
                <span className="text-[10px] text-slate-400">({item.time})</span>
                <span className="text-slate-600 mx-2">•</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Action Link */}
        <Link
          to="/requests"
          className="hidden md:inline-flex items-center gap-1 font-bold text-brand-400 hover:text-brand-300 transition-colors shrink-0 text-xs"
        >
          <span>All Requests</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default EmergencyTicker;
