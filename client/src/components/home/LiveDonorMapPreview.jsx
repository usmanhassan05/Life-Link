import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Users, Activity, Navigation, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import Badge from '../common/Badge';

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
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden relative">
      <div className="flex flex-col lg:flex-row gap-8 items-center">
        {/* Left Interactive City List */}
        <div className="w-full lg:w-1/2 space-y-5">
          <div>
            <Badge variant="success" dot className="mb-2">
              Geospatial Dispatch Network
            </Badge>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Real-Time City Radar
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Select your city to preview local voluntary donor density and live emergency coverage.
            </p>
          </div>

          {/* Interactive City Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {CITIES.map((c) => {
              const isSelected = activeCity.name === c.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setActiveCity(c)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'bg-brand-600 text-white border-brand-600 shadow-lg shadow-brand-500/25 ring-2 ring-brand-400/40'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <p className="text-xs font-bold leading-none">{c.name}</p>
                  <p className={`text-[11px] mt-1.5 font-medium ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                    {c.donors} Donors
                  </p>
                </button>
              );
            })}
          </div>

          {/* City Live Snapshot Card */}
          <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">Selected City:</span>
              <span className="font-bold text-slate-900 dark:text-white">{activeCity.name}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">Active Donors on Standby:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{activeCity.donors} Donors</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">Emergency Requests in Progress:</span>
              <span className="font-bold text-brand-600">{activeCity.activeReqs} Critical</span>
            </div>
          </div>

          <Link to={`/donors?city=${encodeURIComponent(activeCity.name)}`}>
            <Button size="md" variant="primary" icon={ExternalLink} className="w-full">
              Explore All {activeCity.name} Donors on Map
            </Button>
          </Link>
        </div>

        {/* Right Radar Graphic with Animated Sonar Pulse */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-4">
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-slate-950 flex items-center justify-center border-4 border-slate-800 shadow-2xl overflow-hidden">
            {/* Animated Sonar Rings */}
            <div className="absolute inset-0 rounded-full border border-brand-500/20 animate-ping" />
            <div className="absolute inset-8 rounded-full border border-brand-500/30 animate-pulse" />
            <div className="absolute inset-20 rounded-full border border-brand-500/40" />

            {/* Crosshair grid lines */}
            <div className="absolute w-full h-[1px] bg-slate-800" />
            <div className="absolute h-full w-[1px] bg-slate-800" />

            {/* Center City Radar Dot */}
            <div className="relative z-10 text-center">
              <div className="w-12 h-12 rounded-full bg-brand-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-brand-500/50">
                <MapPin className="w-6 h-6 animate-bounce" />
              </div>
              <p className="text-white font-extrabold text-sm mt-2">{activeCity.name}</p>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
                {activeCity.donors} Active Donors
              </span>
            </div>

            {/* Floating Simulated Donor Dots */}
            <div className="absolute top-12 left-16 w-3 h-3 rounded-full bg-emerald-400 shadow-sm animate-pulse" title="O+ Donor online" />
            <div className="absolute top-20 right-14 w-2.5 h-2.5 rounded-full bg-brand-400 shadow-sm animate-ping" title="Emergency ticket active" />
            <div className="absolute bottom-16 left-20 w-3 h-3 rounded-full bg-emerald-400 shadow-sm animate-pulse" title="A+ Donor online" />
            <div className="absolute bottom-12 right-20 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm animate-pulse" title="O- Donor online" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveDonorMapPreview;
