import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HeartHandshake,
  Search,
  Droplet,
  ArrowRight,
  MapPin,
  BellRing,
  Clock
} from 'lucide-react';
import Button from '../components/common/Button';

// Interactive Components
import EmergencyTicker from '../components/home/EmergencyTicker';
import InteractiveBloodMatrix from '../components/home/InteractiveBloodMatrix';
import DonorEligibilityQuiz from '../components/home/DonorEligibilityQuiz';
import LiveDonorMapPreview from '../components/home/LiveDonorMapPreview';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ACTIVE_DISPATCH_SAMPLE = [
  {
    bloodGroup: 'O-',
    units: '2 units',
    hospital: 'Aga Khan Hospital, Karachi',
    urgency: 'Critical',
    time: '4m ago'
  },
  {
    bloodGroup: 'B+',
    units: '1 unit platelets',
    hospital: 'Shaukat Khanum, Lahore',
    urgency: 'Urgent',
    time: '11m ago'
  },
  {
    bloodGroup: 'A+',
    units: '2 units',
    hospital: 'PIMS, Islamabad',
    urgency: 'Matched',
    time: '18m ago'
  }
];

const STEPS = [
  {
    step: '01',
    title: 'Post emergency request',
    desc: 'Specify the blood group, hospital, units needed, and urgency level.'
  },
  {
    step: '02',
    title: 'Geospatial matching',
    desc: 'LifeLink alerts eligible donors within 50 km who match the patient’s blood group.'
  },
  {
    step: '03',
    title: 'Donor accepts and connects',
    desc: 'When a donor accepts, both parties receive direct phone numbers to coordinate arrival.'
  }
];

const TESTIMONIALS = [
  {
    quote:
      'My mother needed O- blood during surgery at Aga Khan Hospital. Within 12 minutes of posting on LifeLink, two donors accepted and arrived at the hospital within the hour.',
    author: 'Zainab Malik',
    location: 'Karachi',
    role: 'Patient Family'
  },
  {
    quote:
      'I have donated blood 4 times through LifeLink. The real-time notification tells me exactly when someone in my city needs my blood type. The 90-day cooldown tracker keeps me healthy.',
    author: 'Hamza Ahmed',
    location: 'Lahore',
    role: 'Regular O+ Donor'
  },
  {
    quote:
      'In trauma emergencies, speed is everything. LifeLink replaces chaotic social media forwards with structured, verified donor coordination.',
    author: 'Dr. Farhan Qureshi',
    location: 'Islamabad',
    role: 'Trauma Specialist'
  }
];

const Home = () => {
  const navigate = useNavigate();
  const [searchBloodGroup, setSearchBloodGroup] = useState('All');
  const [searchCity, setSearchCity] = useState('');

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchBloodGroup !== 'All') params.append('bloodGroup', searchBloodGroup);
    if (searchCity.trim()) params.append('city', searchCity.trim());
    navigate(`/donors?${params.toString()}`);
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Real-time Emergency Ticker Strip */}
      <EmergencyTicker />

      {/* 1. ASYMMETRIC SPLIT HERO */}
      <section className="pt-8 sm:pt-14 pb-8 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Headline, Search, Actions */}
            <div className="lg:col-span-7 space-y-6">
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="text-3xl sm:text-5xl font-semibold text-slate-900 dark:text-white tracking-tight leading-[1.12]"
              >
                Find compatible blood donors <span className="text-brand-600">nearby</span> in minutes
              </motion.h1>

              <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
                Post an emergency blood request to alert voluntary donors within 50 km. Coordinate directly once a donor accepts.
              </p>

              {/* Hero Quick Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="p-2 bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-2 max-w-2xl"
              >
                <div className="flex-1 w-full flex items-center gap-2 px-3 py-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Enter city"
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                    className="w-full bg-transparent text-sm focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="w-full sm:w-auto flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 px-3 py-2">
                  <Droplet className="w-4 h-4 text-brand-600 shrink-0" />
                  <select
                    value={searchBloodGroup}
                    onChange={(e) => setSearchBloodGroup(e.target.value)}
                    className="bg-transparent text-sm font-medium focus:outline-none text-slate-800 dark:text-slate-200 cursor-pointer pr-2"
                  >
                    <option value="All" className="dark:bg-slate-900">All blood types</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg} className="dark:bg-slate-900">
                        Blood {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={Search}
                  className="w-full sm:w-auto whitespace-nowrap"
                >
                  Find donors
                </Button>
              </form>

              {/* Action CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <Link to="/requests/create">
                  <Button size="lg" variant="primary" icon={BellRing}>
                    Emergency blood request
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="lg" variant="secondary" icon={HeartHandshake}>
                    Become a voluntary donor
                  </Button>
                </Link>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums pt-1">
                3,200+ verified donors · 1,840+ fulfilled requests · 14 min average response · 35+ cities
              </p>
            </div>

            {/* Right Column: Active Dispatch Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Recent dispatch queue
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Hospital blood requests routed to nearby donors
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {ACTIVE_DISPATCH_SAMPLE.map((item, idx) => (
                    <div key={idx} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200/70 dark:border-brand-900/60 text-brand-700 dark:text-brand-400 font-semibold text-sm flex items-center justify-center shrink-0 tabular-nums">
                          {item.bloodGroup}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                            {item.hospital}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.units} · {item.urgency}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 shrink-0 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {item.time}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <Link
                    to="/requests"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 transition-colors"
                  >
                    <span>Browse all open requests</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <span className="text-[11px] text-slate-400 tabular-nums">50 km radius</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE BLOOD COMPATIBILITY SIMULATOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <InteractiveBloodMatrix />
      </section>

      {/* 3. INTERACTIVE 60-SECOND DONOR ELIGIBILITY CHECK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <DonorEligibilityQuiz />
      </section>

      {/* 4. CITY DONOR COVERAGE PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LiveDonorMapPreview />
      </section>

      {/* 5. HOW IT WORKS WORKFLOW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
            How LifeLink works
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            From emergency request submission to direct donor coordination in three steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-3"
            >
              <span className="text-xs font-semibold tabular-nums text-brand-600 dark:text-brand-400 block">
                Step {s.step}
              </span>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
                {s.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="bg-slate-100/70 dark:bg-slate-900/40 py-14 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
              From families and doctors
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              How direct donor matching works in hospital emergencies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between"
              >
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  "{t.quote}"
                </p>
                <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {t.author}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.role} · {t.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              One blood donation can save up to three lives
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Register as a donor in your city. Toggle availability whenever you need, and only receive alerts when a compatible patient is nearby.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/register">
              <Button size="lg" variant="primary">
                Register as a donor
              </Button>
            </Link>
            <Link to="/requests">
              <Button size="lg" variant="ghost" className="text-white border border-white/25 hover:bg-white/10">
                Browse active requests
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
