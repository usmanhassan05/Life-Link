import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, RotateCcw, Heart, ShieldCheck, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';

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
    question: 'Are you currently feeling healthy and free from acute fever or infection?',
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

  const isEligible = QUESTIONS.every((q) => answers[q.id] === q.positiveAnswer);

  return (
    <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs">
      <div className="max-w-2xl mx-auto">
        {!isFinished ? (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  Donor eligibility check
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Answer four medical questions to check if you can donate today.
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                {currentStep + 1} of {QUESTIONS.length}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 mb-6 overflow-hidden">
              <motion.div
                className="bg-brand-600 h-full rounded-full"
                animate={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>

            {/* Question Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 rounded-xl p-5 sm:p-6"
              >
                <h4 className="text-base sm:text-lg font-semibold mb-1.5 text-slate-900 dark:text-white">
                  {QUESTIONS[currentStep].question}
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5">
                  {QUESTIONS[currentStep].desc}
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleAnswer(true)}
                    className="py-2.5 px-5 rounded-lg font-medium text-sm bg-emerald-600 hover:bg-emerald-700 text-white transition-colors duration-150 inline-flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Yes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAnswer(false)}
                    className="py-2.5 px-5 rounded-lg font-medium text-sm bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 transition-colors duration-150 inline-flex items-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>No</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="space-y-4 py-2"
          >
            {isEligible ? (
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-sm font-medium">
                  <Award className="w-5 h-5" />
                  <span>Eligible to donate</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                  You meet the donor eligibility criteria
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg leading-relaxed">
                  You meet the standard age, weight, and 90-day cooldown requirements to donate blood safely.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link to="/register">
                    <Button size="md" variant="primary" icon={Heart}>
                      Register as a donor
                    </Button>
                  </Link>
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retake check
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-amber-700 dark:text-amber-400 text-sm font-medium">
                  <ShieldCheck className="w-5 h-5" />
                  <span>Cooldown or safety notice</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                  Please wait before donating
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg leading-relaxed">
                  Based on your responses, you may be within the 90-day cooldown period or should consult a physician before donating.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link to="/requests">
                    <Button size="md" variant="secondary">
                      Browse open requests
                    </Button>
                  </Link>
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retake check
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
