import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, RotateCcw, Heart, ShieldCheck, ArrowRight, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import Badge from '../common/Badge';

const QUESTIONS = [
  {
    id: 'age',
    question: 'Are you between 18 and 65 years of age?',
    desc: 'Medical guidelines require adult voluntary donors in this age bracket.',
    positiveAnswer: true
  },
  {
    id: 'weight',
    question: 'Is your body weight at least 50 kg (110 lbs)?',
    desc: 'This ensures donor safety during standard red blood cell collection.',
    positiveAnswer: true
  },
  {
    id: 'lastDonation',
    question: 'Was your last blood donation at least 90 days ago (or is this your first time)?',
    desc: 'Mandatory 90-day cooldown allows your body to fully replenish iron stores.',
    positiveAnswer: true
  },
  {
    id: 'health',
    question: 'Are you currently feeling healthy and free from acute fever/infection?',
    desc: 'Donors must be in good general health at the time of donation.',
    positiveAnswer: true
  }
];

const DonorEligibilityQuiz = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);

  const handleAnswer = (val) => {
    const updated = { ...answers, [QUESTIONS[currentStep].id]: val };
    setAnswers(updated);

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsFinished(true);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAnswers({});
    setIsFinished(false);
  };

  // Check if all answers matched required criteria
  const isEligible = QUESTIONS.every((q) => answers[q.id] === q.positiveAnswer);

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl relative overflow-hidden">
      {/* Decorative ambient elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto text-center">
        {!isFinished ? (
          <div>
            {/* Header */}
            <Badge variant="blood" dot className="mb-3">
              Interactive 60-Second Check
            </Badge>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              Can You Donate Blood Today?
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mb-6">
              Answer 4 quick medical wellness questions to verify your immediate donor eligibility.
            </p>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2 mb-8 overflow-hidden">
              <motion.div
                className="bg-brand-600 h-full rounded-full"
                animate={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {/* Question Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 sm:p-8 mb-6"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-brand-400 block mb-2">
                  Question {currentStep + 1} of {QUESTIONS.length}
                </span>
                <h4 className="text-lg sm:text-xl font-bold mb-2">
                  {QUESTIONS[currentStep].question}
                </h4>
                <p className="text-xs text-slate-400 mb-6">
                  {QUESTIONS[currentStep].desc}
                </p>

                {/* Yes / No Buttons */}
                <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
                  <button
                    type="button"
                    onClick={() => handleAnswer(true)}
                    className="py-3 px-6 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white transition-all shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Yes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAnswer(false)}
                    className="py-3 px-6 rounded-xl font-bold text-sm bg-slate-700 hover:bg-slate-600 active:scale-95 text-slate-200 transition-all flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>No</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          /* Results Screen */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 py-4"
          >
            {isEligible ? (
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  You Are 100% Eligible to Donate!
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                  Congratulations! You meet all health and safety criteria to donate blood and potentially save up to 3 human lives today.
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <Link to="/register">
                    <Button size="lg" variant="primary" icon={Heart}>
                      Register as a Donor Now
                    </Button>
                  </Link>
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" /> Retake Check
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-500 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  Temporary Cooldown / Safety Notice
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                  Based on your responses, you might currently be within the 90-day cooldown period or should consult a physician before donating.
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <Link to="/requests">
                    <Button size="md" variant="secondary">
                      Support by Sharing Requests
                    </Button>
                  </Link>
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" /> Retake Check
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default DonorEligibilityQuiz;
