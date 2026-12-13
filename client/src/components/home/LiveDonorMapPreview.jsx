import React, { useState } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';

const CITIES = [
  { name: 'Karachi', donors: 1240, activeReqs: 8, coords: '24.8607° N, 67.0011° E', topGroup: 'O+' },
  { name: 'Lahore', donors: 980, activeReqs: 5, coords: '31.5204° N, 74.3587° E', topGroup: 'B+' },
  { name: 'Islamabad', donors: 560, activeReqs: 3, coords: '33.6844° N, 73.0479° E', topGroup: 'A+' },
  { name: 'Rawalpindi', donors: 430, activeReqs: 4, coords: '33.5651° N, 73.0169° E', topGroup: 'O-' },
  { name: 'Peshawar', donors: 310, activeReqs: 2, coords: '34.0151° N, 71.5249° E', topGroup: 'AB+' },
  { name: 'Multan', donors: 280, activeReqs: 3, coords: '30.1575° N, 71.5249° E', topGroup: 'B-' }
];

const LiveDonorMapPreview = () => {
  const [activeCity, setActiveCity] = useState(CITIES[0]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: City Selector */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Donor availability by city
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Select a city to view registered donors and active emergency requests.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CITIES.map((c) => {
              const isSelected = activeCity.name === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setActiveCity(c)}
                  className={`p-3 rounded-xl border text-left transition-colors duration-150 ${
                    isSelected
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <p className="text-xs font-semibold leading-none">{c.name}</p>
                  <p className={`text-[11px] mt-1.5 font-medium tabular-nums ${isSelected ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'}`}>
                    {c.donors} donors
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected City Details */}
        <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 dark:border-slate-700/60 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {activeCity.name}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeCity.coords}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-900/60 tabular-nums">
              Top: {activeCity.topGroup}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Registered donors</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {activeCity.donors} donors
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Open emergency requests</span>
              <span className="font-semibold text-brand-600 dark:text-brand-400 tabular-nums">
                {activeCity.activeReqs} active
              </span>
            </div>
          </div>

          <Link to={`/donors?city=${encodeURIComponent(activeCity.name)}`} className="block pt-1">
            <Button size="md" variant="primary" icon={ExternalLink} className="w-full">
              View {activeCity.name} donors on map
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LiveDonorMapPreview;
