import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Sun, Moon, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const FloatingThemePill = () => {
  const { isDark, toggleTheme, accent, setAccent, accents } = useTheme();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="mb-3 p-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider px-1">
              <span>Theme Colors</span>
              <button
                onClick={toggleTheme}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                title="Toggle Mode"
              >
                {isDark ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-brand-600" />}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {accents.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setAccent(item.id)}
                  title={`${item.name} (${item.desc})`}
                  className={`w-7 h-7 rounded-full transition-transform flex items-center justify-center ${
                    accent === item.id ? 'scale-110 ring-2 ring-offset-2 ring-brand-500' : 'hover:scale-105 opacity-80'
                  }`}
                  style={{ backgroundColor: item.hex }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setExpanded(!expanded)}
        aria-label="Theme settings"
        className="w-12 h-12 rounded-full bg-brand-600 text-white shadow-xl shadow-brand-500/30 flex items-center justify-center hover:bg-brand-700 transition-colors border-2 border-white dark:border-slate-800"
      >
        <Palette className="w-5 h-5 animate-pulse-subtle" />
      </motion.button>
    </div>
  );
};

export default FloatingThemePill;
