import React from 'react';
import { Link } from 'react-router-dom';
import { HeartCrack, Home, Search } from 'lucide-react';
import Button from '../components/common/Button';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-900 flex items-center justify-center text-brand-600 mb-6 shadow-sm">
        <HeartCrack className="w-10 h-10" />
      </div>

      <span className="text-brand-600 font-bold text-sm tracking-wider uppercase mb-1">
        Error 404
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
        Page Not Found
      </h1>
      <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mt-2 mb-8">
        The link you followed might be broken or the emergency request ticket may have expired or been fulfilled.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button size="md" variant="primary" icon={Home}>
            Return Home
          </Button>
        </Link>
        <Link to="/donors">
          <Button size="md" variant="secondary" icon={Search}>
            Search Donors
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
