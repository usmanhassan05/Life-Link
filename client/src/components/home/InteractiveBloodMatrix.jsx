import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplet, ArrowRight, CheckCircle2, ShieldCheck, HeartHandshake, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import Badge from '../common/Badge';

const ALL_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

const COMPATIBILITY_RULES = {
  'O-': {
    canGive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    canReceive: ['O-'],
    rarity: '7% of Population',
    role: 'Universal Red Blood Cell Donor'
  },
  'O+': {
    canGive: ['O+', 'A+', 'B+', 'AB+'],
    canReceive: ['O+', 'O-'],
    rarity: '37% of Population',
    role: 'Most Common & Highest Emergency Demand'
  },
  'A-': {
    canGive: ['A-', 'A+', 'AB-', 'AB+'],
    canReceive: ['A-', 'O-'],
    rarity: '6% of Population',
    role: 'Rare & Crucial for Platelet Donations'
  },
  'A+': {
    canGive: ['A+', 'AB+'],
    canReceive: ['A+', 'A-', 'O+', 'O-'],
    rarity: '34% of Population',
    role: 'Second Most Common Blood Type'
  },
  'B-': {
    canGive: ['B-', 'B+', 'AB-', 'AB+'],
    canReceive: ['B-', 'O-'],
    rarity: '2% of Population',
    role: 'High Scarcity Blood Group'
  },
  'B+': {
    canGive: ['B+', 'AB+'],
    canReceive: ['B+', 'B-', 'O+', 'O-'],
    rarity: '10% of Population',
    role: 'Key Donor for B & AB Patients'
  },
  'AB-': {
    canGive: ['AB-', 'AB+'],
    canReceive: ['AB-', 'A-', 'B-', 'O-'],
    rarity: '1% of Population',
    role: 'Rarest Blood Group in the World'
  },
  'AB+': {
    canGive: ['AB+'],
    canReceive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    rarity: '3% of Population',
    role: 'Universal Recipient for Red Cells'
  }
};

const InteractiveBloodMatrix = () => {
  const [selectedGroup, setSelectedGroup] = useState('O-');
  const [mode, setMode] = useState('donate'); // 'donate' or 'receive'

  const info = COMPATIBILITY_RULES[selectedGroup];
  const matchedGroups = mode === 'donate' ? info.canGive : info.canReceive;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
      {/* Background soft glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Mode Switcher Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <Badge variant="blood" dot className="mb-2">
            Blood Compatibility
          </Badge>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Blood Type Compatibility
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Select a blood type to view compatible donor and recipient groups.
          </p>
        </div>

        <div className="flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl shrink-0 border border-slate-200/60 dark:border-slate-700/60">
          <button
            type="button"
            onClick={() => setMode('donate')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'donate'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            I am a Donor
          </button>
          <button
            type="button"
            onClick={() => setMode('receive')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'receive'
                ? 'bg-brand-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            I am a Recipient
          </button>
        </div>
      </div>

      {/* Blood Group Selector Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-2.5 mb-6">
        {ALL_GROUPS.map((bg) => {
          const isSelected = selectedGroup === bg;
          return (
            <motion.button
              key={bg}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedGroup(bg)}
              className={`p-3 rounded-xl text-center border transition-all ${
                isSelected
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm ring-2 ring-brand-400/40 ring-offset-2 dark:ring-offset-slate-900'
                  : 'bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Droplet className={`w-3.5 h-3.5 mx-auto mb-1 ${isSelected ? 'text-white' : 'text-brand-600'}`} />
              <span className="text-sm sm:text-base font-bold block leading-none">{bg}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Match Result Visualizer Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${selectedGroup}-${mode}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
          className="bg-slate-50/80 dark:bg-slate-850/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            {/* Selected Group Details */}
            <div className="space-y-2 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 pb-4 lg:pb-0 lg:pr-6">
              <div className="flex items-center gap-2">
                <span className="text-4xl font-black text-brand-600">{selectedGroup}</span>
                <Badge variant="blood" size="sm">
                  {info.rarity}
                </Badge>
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {info.role}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {mode === 'donate'
                  ? `As an ${selectedGroup} donor, you can safely give red blood cells to patients with:`
                  : `As an ${selectedGroup} recipient, you can safely receive red blood cells from:`}
              </p>
            </div>

            {/* Matched Blood Groups Matrix */}
            <div className="lg:col-span-2 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {mode === 'donate' ? 'Compatible Recipient Groups' : 'Compatible Donor Groups'}
              </span>

              <div className="flex flex-wrap gap-2">
                {ALL_GROUPS.map((bg) => {
                  const isMatch = matchedGroups.includes(bg);
                  return (
                    <motion.div
                      key={bg}
                      animate={isMatch ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                        isMatch
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 border-transparent opacity-40 line-through'
                      }`}
                    >
                      {isMatch ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : null}
                      <span>{bg}</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap gap-3">
                <Link to={`/donors?bloodGroup=${encodeURIComponent(selectedGroup)}&compatibleOnly=true`}>
                  <Button size="sm" variant="primary" icon={ArrowRight}>
                    Find {selectedGroup} Compatible Donors
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="secondary">
                    Register as {selectedGroup} Donor
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default InteractiveBloodMatrix;
