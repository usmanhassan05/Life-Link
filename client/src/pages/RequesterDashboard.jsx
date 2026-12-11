import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BellRing,
  Droplet,
  Hospital,
  MapPin,
  Clock,
  CheckCircle2,
  Users,
  PlusCircle,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Spinner from '../components/common/Spinner';
import { toast } from 'react-toastify';

const RequesterDashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyRequests = useCallback(async () => {
    try {
      const res = await api.get('/requests/mine');
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load your blood requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyRequests();
  }, [fetchMyRequests]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-brand-600" />
        <p className="text-xs text-slate-500 font-medium">Loading requester console...</p>
      </div>
    );
  }

  const openCount = requests.filter((r) => r.status === 'open').length;
  const fulfilledCount = requests.filter((r) => r.status === 'fulfilled').length;
  const totalAcceptedDonors = requests.reduce((acc, r) => acc + (r.acceptedCount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <Badge variant="blood" dot className="mb-2">
            Requester Dashboard
          </Badge>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
            My Blood Requests
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track responses, view donor phone numbers, and manage request status.
          </p>
        </div>

        <Link to="/requests/create">
          <Button size="md" variant="primary" icon={PlusCircle}>
            Create Blood Request
          </Button>
        </Link>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { value: requests.length, label: 'Total Tickets Posted', color: 'text-slate-900 dark:text-white' },
          { value: openCount, label: 'Active Open Tickets', color: 'text-brand-600' },
          { value: totalAcceptedDonors, label: 'Ready Donors Connected', color: 'text-emerald-600' },
          { value: fulfilledCount, label: 'Fulfilled Cases', color: 'text-sky-600' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15 }}
            className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs text-center cursor-default transition-colors duration-150"
          >
            <p className={`text-2xl sm:text-3xl font-semibold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-500 font-medium mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* My Requests List */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          All Created Tickets ({requests.length})
        </h3>

        {requests.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-brand-50 dark:bg-brand-950 text-brand-600 flex items-center justify-center mx-auto">
              <BellRing className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold">No Requests Posted</h4>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Create a request to alert compatible voluntary donors in your area.
            </p>
            <div className="pt-2">
              <Link to="/requests/create">
                <Button size="md" variant="primary">
                  Create Blood Request
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <motion.div
                key={req._id}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.15 }}
                className="p-5 sm:p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors duration-150 cursor-default"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-600 text-white font-bold text-xl flex items-center justify-center shadow-xs shrink-0">
                    {req.bloodGroup}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {req.patientName}
                      </h4>
                      <Badge variant={req.urgency} size="sm" dot>
                        {req.urgency.toUpperCase()}
                      </Badge>
                      <Badge
                        variant={
                          req.status === 'open' ? 'blood' :
                          req.status === 'fulfilled' ? 'success' : 'neutral'
                        }
                        size="sm"
                      >
                        {req.status.toUpperCase()}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2.5">
                      <span>🏥 {req.hospital}, {req.city}</span>
                      <span>•</span>
                      <span>{req.unitsNeeded} Units</span>
                      <span>•</span>
                      <span>Needed: {new Date(req.neededBy).toLocaleDateString()}</span>
                    </p>

                    <div className="mt-2.5 flex items-center gap-2">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-900">
                        ● {req.acceptedCount || 0} Donors Accepted (Phone Numbers Available)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link to={`/requests/${req._id}`}>
                    <Button size="sm" variant="primary" icon={ArrowRight}>
                      View Responses
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RequesterDashboard;
