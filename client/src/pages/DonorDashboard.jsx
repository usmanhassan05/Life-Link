import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Heart,
  Droplet,
  BellRing,
  CheckCircle2,
  Calendar,
  Clock,
  ShieldCheck,
  Edit,
  Save,
  Phone,
  MapPin,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DonorDashboard = () => {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [myResponses, setMyResponses] = useState([]);
  const [matchingAlerts, setMatchingAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState('alerts'); // 'alerts' | 'history' | 'profile'
  const [loading, setLoading] = useState(true);
  const [togglingAvailability, setTogglingAvailability] = useState(false);

  // Edit Profile Form State
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editBloodGroup, setEditBloodGroup] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const fetchDonorData = useCallback(async () => {
    try {
      const [profileRes, responsesRes] = await Promise.all([
        api.get('/donors/profile'),
        api.get('/responses/mine')
      ]);

      if (profileRes.data.success) {
        const p = profileRes.data.profile;
        setProfile(p);
        setEditName(p.name);
        setEditPhone(p.phone);
        setEditCity(p.city);
        setEditBloodGroup(p.bloodGroup);

        // Fetch matching open requests for this donor's blood type and city
        if (p.bloodGroup) {
          const alertsRes = await api.get(`/requests?bloodGroup=${encodeURIComponent(p.bloodGroup)}&city=${encodeURIComponent(p.city)}&status=open`);
          if (alertsRes.data.success) {
            setMatchingAlerts(alertsRes.data.data);
          }
        }
      }

      if (responsesRes.data.success) {
        setMyResponses(responsesRes.data.data);
      }
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDonorData();
  }, [fetchDonorData]);

  // Toggle Availability
  const handleToggleAvailability = async () => {
    setTogglingAvailability(true);
    try {
      const res = await api.patch('/donors/availability');
      if (res.data.success) {
        setProfile((prev) => ({ ...prev, isAvailable: res.data.isAvailable }));
        updateUser({ ...user, isAvailable: res.data.isAvailable });
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error('Failed to toggle availability status');
    } finally {
      setTogglingAvailability(false);
    }
  };

  // Save Profile Edit
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/donors/profile', {
        name: editName,
        phone: editPhone,
        city: editCity,
        bloodGroup: editBloodGroup
      });
      if (res.data.success) {
        setProfile((prev) => ({ ...prev, ...res.data.user }));
        updateUser({ ...user, ...res.data.user });
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-brand-600" />
        <p className="text-xs text-slate-500 font-medium">Loading your donor console...</p>
      </div>
    );
  }

  const acceptedResponses = myResponses.filter((r) => r.status === 'accepted');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Profile & Status Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* User Info */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-brand-500/25 shrink-0">
              {profile?.bloodGroup || user?.bloodGroup || 'O+'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">
                  {profile?.name || user?.name}
                </h1>
                <Badge variant="blood" size="sm">
                  Verified Donor
                </Badge>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                📍 {profile?.city} • Member since {new Date(profile?.createdAt || Date.now()).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Interactive Availability Switch & Cooldown Status */}
          <div className="flex flex-wrap items-center gap-4">
            {/* 90-Day Cooldown Pill */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs hover:border-slate-400 transition-colors">
              <span className="text-slate-400 block font-medium">Medical Eligibility:</span>
              {profile?.daysUntilNextDonation > 0 ? (
                <span className="font-bold text-amber-500">
                  ⏳ {profile.daysUntilNextDonation} days left in 90-day cooldown
                </span>
              ) : (
                <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 100% Eligible to Donate Today
                </span>
              )}
            </div>

            {/* Availability Toggle Switch */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3 hover:border-brand-300 transition-colors">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  Standby Status
                </span>
                <span className="text-[11px] text-slate-400">
                  {profile?.isAvailable ? 'Receiving emergency alerts' : 'Alerts paused'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggleAvailability}
                disabled={togglingAvailability}
                className={`w-12 h-6 rounded-full transition-all relative focus:outline-none cursor-pointer hover:scale-105 active:scale-95 ${
                  profile?.isAvailable ? 'bg-emerald-500 shadow-sm shadow-emerald-500/30' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                    profile?.isAvailable ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Metrics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-center hover-lift cursor-pointer">
          <p className="text-3xl font-black text-brand-600">{acceptedResponses.length}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Accepted Requests</p>
        </div>
        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-center hover-lift cursor-pointer">
          <p className="text-3xl font-black text-emerald-600">{acceptedResponses.length * 3}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Potential Lives Saved</p>
        </div>
        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-center hover-lift cursor-pointer">
          <p className="text-3xl font-black text-slate-900 dark:text-white">{matchingAlerts.length}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Live City Alerts</p>
        </div>
        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-center hover-lift cursor-pointer">
          <p className="text-3xl font-black text-amber-500">
            {profile?.lastDonationDate ? new Date(profile.lastDonationDate).toLocaleDateString() : 'Never'}
          </p>
          <p className="text-xs text-slate-500 font-medium mt-1">Last Donation Date</p>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('alerts')}
          className={`py-3 px-5 text-xs font-bold rounded-t-2xl border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'alerts'
              ? 'border-brand-600 text-brand-600 bg-brand-50/50 dark:bg-brand-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BellRing className="w-4 h-4" />
          <span>Live Matching Alerts ({matchingAlerts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`py-3 px-5 text-xs font-bold rounded-t-2xl border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'history'
              ? 'border-brand-600 text-brand-600 bg-brand-50/50 dark:bg-brand-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>My Commitments & History ({myResponses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`py-3 px-5 text-xs font-bold rounded-t-2xl border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'profile'
              ? 'border-brand-600 text-brand-600 bg-brand-50/50 dark:bg-brand-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Edit className="w-4 h-4" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* 4. Tab Content */}
      <div>
        {/* Tab 1: Live Alerts */}
        {activeTab === 'alerts' && (
          <div className="space-y-4">
            {matchingAlerts.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="text-lg font-bold">No Urgent Tickets in {profile?.city} Right Now</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  You are all set! When an emergency matching your {profile?.bloodGroup} blood group is posted in your area, you will receive a real-time notification immediately.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {matchingAlerts.map((req) => (
                  <Card key={req._id} hoverEffect className="p-6 space-y-4 hover-lift">
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-black text-xl shadow-md">
                        {req.bloodGroup}
                      </div>
                      <Badge variant={req.urgency} dot>
                        {req.urgency.toUpperCase()}
                      </Badge>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white truncate">
                        {req.patientName}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        🏥 {req.hospital}, {req.city}
                      </p>
                      <p className="text-xs font-bold text-brand-600 mt-2">
                        {req.unitsNeeded} Units Required
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                      <Link to={`/requests/${req._id}`}>
                        <Button size="sm" variant="primary" className="w-full" icon={ArrowRight}>
                          Respond to Request
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Commitments & Responses */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {myResponses.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-500">
                You haven't accepted any requests yet. Browse the Live Alerts tab to help patients in need.
              </div>
            ) : (
              <div className="space-y-3">
                {myResponses.map((r) => (
                  <div
                    key={r._id}
                    className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-400 hover:shadow-sm transition-all"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          Patient: {r.request?.patientName || 'Emergency Patient'}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            r.status === 'accepted'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        🏥 {r.request?.hospital}, {r.request?.city} • Responded {new Date(r.respondedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <Link to={`/requests/${r.request?._id}`}>
                      <Button size="sm" variant="secondary" icon={ArrowRight}>
                        View Ticket
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Edit Profile */}
        {activeTab === 'profile' && (
          <Card className="max-w-2xl space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Update Donor Information
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                label="Full Name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                icon={User}
                required
              />

              <Input
                label="Phone Number"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                icon={Phone}
                helperText="Shared with requesters ONLY when you click Accept"
                required
              />

              <Input
                label="City"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                icon={MapPin}
                required
              />

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Blood Group
                </label>
                <select
                  value={editBloodGroup}
                  onChange={(e) => setEditBloodGroup(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-bold cursor-pointer"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>Blood {bg}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" size="md" isLoading={savingProfile} icon={Save}>
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DonorDashboard;
