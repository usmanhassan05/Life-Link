import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BellRing,
  Droplet,
  MapPin,
  Clock,
  Filter,
  ArrowRight,
  Hospital,
  AlertCircle,
  PlusCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Skeleton from '../components/common/Skeleton';
import { toast } from 'react-toastify';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const POPULAR_CITIES = ['All', 'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Multan', 'Peshawar'];

const RequestsList = () => {
  const [searchParams] = useSearchParams();

  const [bloodGroup, setBloodGroup] = useState(searchParams.get('bloodGroup') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [urgency, setUrgency] = useState('');
  const [status, setStatus] = useState('open');
  const [page, setPage] = useState(1);

  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup && bloodGroup !== 'All') params.append('bloodGroup', bloodGroup);
      if (city && city !== 'All') params.append('city', city);
      if (urgency && urgency !== 'all') params.append('urgency', urgency);
      if (status && status !== 'all') params.append('status', status);
      params.append('page', page);
      params.append('limit', 12);

      const res = await api.get(`/requests?${params.toString()}`);
      if (res.data.success) {
        setRequests(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to load blood requests');
    } finally {
      setLoading(false);
    }
  }, [bloodGroup, city, urgency, status, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequests();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchRequests]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <Badge variant="critical" dot className="mb-2">
            Hospital Requests
          </Badge>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Emergency Blood Requests
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            View open blood requests from hospitals in your area.
          </p>
        </div>

        <Link to="/requests/create">
          <Button size="md" variant="primary" icon={PlusCircle}>
            Post Blood Request
          </Button>
        </Link>
      </div>

      {/* Filter Controls */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Blood Group */}
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Blood Group
            </label>
            <select
              value={bloodGroup}
              onChange={(e) => {
                setBloodGroup(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option value="">All Blood Groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>Blood {bg}</option>
              ))}
            </select>
          </div>

          {/* City */}
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              City
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Filter by city..."
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Urgency */}
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Urgency Tier
            </label>
            <select
              value={urgency}
              onChange={(e) => {
                setUrgency(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option value="">All Priorities</option>
              <option value="critical">🔴 Critical Priority</option>
              <option value="urgent">🟠 Urgent Priority</option>
              <option value="normal">🔵 Normal Priority</option>
            </select>
          </div>

          {/* Status */}
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option value="open">🟢 Open Tickets Only</option>
              <option value="fulfilled">✅ Fulfilled Tickets</option>
              <option value="closed">⚪ Closed Tickets</option>
              <option value="all">All Statuses</option>
            </select>
          </div>
        </div>
      </div>

      {/* Requests Feed */}
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">
          {loading ? 'Fetching emergency requests...' : `Displaying ${requests.length} of ${pagination.total} Tickets`}
        </p>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
                <Skeleton className="w-16 h-6 rounded-full" />
                <Skeleton className="w-3/4 h-6 rounded" />
                <Skeleton className="w-1/2 h-4 rounded" />
                <Skeleton className="w-full h-10 rounded-xl" />
              </div>
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-brand-50 dark:bg-brand-950 text-brand-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              No Open Requests Found
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              There are no matching emergency requests at this moment. You can clear your filters or post a new request.
            </p>
            <div className="pt-2">
              <Link to="/requests/create">
                <Button size="md" variant="primary">
                  Create Blood Ticket
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests.map((req) => (
              <Card
                key={req._id}
                hoverEffect
                className="flex flex-col justify-between p-6 border-slate-200/90 dark:border-slate-800 hover-lift cursor-pointer"
              >
                <div>
                  {/* Top Bar: Urgency & Blood Type */}
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-brand-500/25">
                      {req.bloodGroup}
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={req.urgency} dot>
                        {req.urgency.toUpperCase()}
                      </Badge>
                      <span className="text-[11px] font-bold text-slate-500">
                        {req.unitsNeeded} Unit(s)
                      </span>
                    </div>
                  </div>

                  {/* Patient & Hospital */}
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                    {req.patientName}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mt-1 truncate">
                    <Hospital className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                    <span>{req.hospital}</span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{req.city}</span>
                  </p>

                  {/* Needed By Countdown */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>Needed by: {new Date(req.neededBy).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Link to={`/requests/${req._id}`}>
                    <Button size="sm" variant="primary" className="w-full" icon={ArrowRight}>
                      View Ticket & Respond
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-8">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold px-3">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              onClick={() => setPage(Math.min(pagination.pages, page + 1))}
              disabled={page === pagination.pages}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestsList;
