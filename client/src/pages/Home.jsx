import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HeartHandshake,
  Search,
  Droplet,
  ShieldCheck,
  Zap,
  Clock,
  ArrowRight,
  Users,
  Activity,
  CheckCircle2,
  ChevronRight,
  MapPin,
  BellRing,
  Award,
  Sparkles,
  PhoneCall
} from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

// Interactive Components
import EmergencyTicker from '../components/home/EmergencyTicker';
import InteractiveBloodMatrix from '../components/home/InteractiveBloodMatrix';
import DonorEligibilityQuiz from '../components/home/DonorEligibilityQuiz';
import LiveDonorMapPreview from '../components/home/LiveDonorMapPreview';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const STEPS = [
  {
    step: '01',
    title: 'Post Emergency Request',
    desc: 'Specify the needed blood group, patient hospital, units, and urgency level in under 60 seconds.',
    icon: BellRing,
    color: 'from-brand-600 to-rose-600'
  },
  {
    step: '02',
    title: 'Geospatial Smart Match',
    desc: 'LifeLink’s proximity algorithm instantly pings all compatible, eligible donors within a 50km radius via real-time socket alerts & email.',
    icon: Zap,
    color: 'from-amber-500 to-orange-600'
  },
  {
    step: '03',
    title: 'Donor Accepts & Connects',
    desc: 'Once a verified donor accepts, private contact details are unlocked. Coordinate arrival and save a human life.',
    icon: HeartHandshake,
    color: 'from-emerald-600 to-teal-600'
  }
];

const TESTIMONIALS = [
  {
    quote: "My mother required O- blood urgently during surgery at Aga Khan Hospital. Within 12 minutes of posting on LifeLink, two donors accepted. Truly life-saving platform.",
    author: "Zainab Malik",
    location: "Karachi",
    role: "Patient Family"
  },
  {
    quote: "I have donated blood 4 times through LifeLink. The real-time notification tells me exactly when someone in my city is in urgent need. The 90-day cooldown tracker keeps me healthy.",
    author: "Hamza Ahmed",
    location: "Lahore",
    role: "Regular O+ Donor"
  },
  {
    quote: "As an emergency trauma ER doctor, speed is everything. LifeLink replaces chaotic social media forwarding with verified, structured, geospatial donor coordination.",
    author: "Dr. Farhan Qureshi",
    location: "Islamabad",
    role: "Trauma Specialist"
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

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-4 sm:pt-12 pb-12 sm:pb-20">
        {/* Glow ambient background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-brand-500/10 via-brand-500/5 to-transparent blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Urgent Alert Banner Pill */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/70 border border-brand-200 dark:border-brand-900 text-brand-700 dark:text-brand-300 text-xs font-semibold mb-6 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-brand-600 animate-ping" />
            <span>24/7 Real-Time Emergency Blood Dispatch Network</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.1] max-w-4xl mx-auto"
          >
            Find a Blood Donor in <span className="text-brand-600">Minutes</span>, Not Hours.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-600 dark:text-slate-300 text-base sm:text-lg lg:text-xl max-w-2xl mx-auto mt-6 leading-relaxed"
          >
            LifeLink bridges the critical gap between patients in emergency need and voluntary donors. Geospatial matching, real-time alerts, and verified safety.
          </motion.p>

          {/* Hero Quick Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-10 max-w-3xl mx-auto"
          >
            <form
              onSubmit={handleHeroSearch}
              className="p-2 sm:p-2.5 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-2"
            >
              <div className="flex-1 w-full flex items-center gap-2 px-3 py-2">
                <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
                <input
                  type="text"
                  placeholder="Enter your city (e.g. Karachi, Lahore)..."
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none placeholder:text-slate-400 dark:text-white"
                />
              </div>

              <div className="w-full sm:w-auto flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 px-3 py-2">
                <Droplet className="w-4 h-4 text-brand-600 shrink-0" />
                <select
                  value={searchBloodGroup}
                  onChange={(e) => setSearchBloodGroup(e.target.value)}
                  className="bg-transparent text-sm font-semibold focus:outline-none dark:text-white cursor-pointer"
                >
                  <option value="All" className="dark:bg-slate-900">All Blood Types</option>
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
                Find Donors
              </Button>
            </form>
          </motion.div>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm"
          >
            <Link to="/requests/create">
              <Button size="lg" variant="primary" icon={BellRing}>
                Emergency Blood Request
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="secondary" icon={HeartHandshake}>
                Become a Voluntary Donor
              </Button>
            </Link>
          </motion.div>

          {/* Floating Live Activity Pills */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Dr. Ayesha (O-) verified in Karachi</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-300 font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              <span>Critical A+ Request at PIMS Islamabad</span>
            </span>
          </div>

          {/* Hero Live Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div className="p-4 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
              <p className="text-3xl font-black text-brand-600">3,200+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                Verified Donors
              </p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
              <p className="text-3xl font-black text-slate-900 dark:text-white">1,840+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                Fulfilled Requests
              </p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
              <p className="text-3xl font-black text-emerald-600">14 min</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                Avg Match Time
              </p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
              <p className="text-3xl font-black text-slate-900 dark:text-white">35+</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                Cities Covered
              </p>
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

      {/* 4. REAL-TIME CITY RADAR PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LiveDonorMapPreview />
      </section>

      {/* 5. HOW IT WORKS WORKFLOW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="blood" dot className="mb-3">
            Streamlined Emergency Workflow
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How LifeLink Works
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Engineered for high-stakes medical emergencies where every second determines an outcome.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 shadow-sm flex flex-col justify-between hover:-translate-y-1 transition-transform"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-black text-slate-300 dark:text-slate-700">
                      {s.step}
                    </span>
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${s.color} text-white flex items-center justify-center shadow-md`}>
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    {s.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                  <span>Explore step</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="bg-slate-100/60 dark:bg-slate-900/40 py-16 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <Badge variant="success" dot className="mb-2">
              Real Impact
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Lives Saved Every Day
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Read how LifeLink's rapid response network helps real families and doctors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between"
              >
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                  "{t.quote}"
                </p>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {t.author}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {t.role} • {t.location}
                    </p>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. EMERGENCY CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-brand-900 via-brand-700 to-slate-900 rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
              Ready to make a difference?
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              One Donation Can Save Up to 3 Lives.
            </h2>
            <p className="text-brand-100 text-sm leading-relaxed">
              Join thousands of everyday heroes on LifeLink. Toggle your availability when convenient, receive alerts only when someone compatible is in need, and protect lives.
            </p>

            <div className="pt-4 flex flex-wrap gap-3">
              <Link to="/register">
                <Button size="lg" variant="secondary">
                  Register as a Donor
                </Button>
              </Link>
              <Link to="/requests">
                <Button size="lg" variant="ghost" className="text-white border border-white/30 hover:bg-white/10">
                  Browse Active Requests
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
