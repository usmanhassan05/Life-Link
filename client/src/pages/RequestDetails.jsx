import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  Heart,
  Droplet,
  MapPin,
  Clock,
  User,
  Hospital,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  PhoneCall,
  Share2,
  Calendar,
  ShieldCheck,
  Check,
  Lock,
  ArrowLeft
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';
import { createHospitalMarkerIcon } from '../utils/leafletIcons';
import { toast } from 'react-toastify';

const RequestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isDonor, isAdmin } = useAuth();

  const [request, setRequest] = useState(null);
  const [stats, setStats] = useState({ acceptedCount: 0, totalResponses: 0 });
  const [myResponse, setMyResponse] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Fulfill Modal State
  const [fulfillModalOpen, setFulfillModalOpen] = useState(false);
  const [selectedDonorId, setSelectedDonorId] = useState('');
  const [donatedUnits, setDonatedUnits] = useState(1);

  // Fetch Request Data
  const fetchRequestDetails = useCallback(async () => {
    try {
      const res = await api.get(`/requests/${id}`);
      if (res.data.success) {
        setRequest(res.data.request);
        setStats(res.data.stats);
        setMyResponse(res.data.myResponse);

        // If current user is the requester or admin, fetch detailed responses (including revealed phone numbers)
        const isOwner = user && res.data.request.requester?._id === user._id;
        if (isOwner || (user && user.role === 'admin')) {
          try {
            const respRes = await api.get(`/responses/by-request/${id}`);
            if (respRes.data.success) {
              setResponses(respRes.data.data);
            }
          } catch (rErr) {
            console.warn('Could not fetch responses:', rErr.message);
          }
        }
      }
    } catch (err) {
      toast.error('Could not load blood request details.');
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    fetchRequestDetails();
  }, [fetchRequestDetails]);

  // Handle Donor Accept
  const handleAccept = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in as a donor to respond to this request.');
      navigate('/login');
      return;
    }
    setActionLoading(true);
    try {
      const res = await api.post(`/responses/${id}/accept`);
      if (res.data.success) {
        setMyResponse('accepted');
        toast.success('Thank you! You accepted this request. The requester has received your contact details.');
        fetchRequestDetails();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept request');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Donor Decline
  const handleDecline = async () => {
    setActionLoading(true);
    try {
      const res = await api.post(`/responses/${id}/decline`);
      if (res.data.success) {
        setMyResponse('declined');
        toast.info('You declined this request.');
        fetchRequestDetails();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to decline request');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Close Request
  const handleClose = async () => {
    if (!window.confirm('Are you sure you want to close this emergency ticket?')) return;
    try {
      const res = await api.patch(`/requests/${id}/close`);
      if (res.data.success) {
        toast.info('Request marked as closed.');
        fetchRequestDetails();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to close request');
    }
  };

  // Handle Mark as Fulfilled
  const handleFulfillSubmit = async () => {
    setActionLoading(true);
    try {
      const res = await api.patch(`/requests/${id}/fulfill`, {
        donorId: selectedDonorId || undefined,
        units: donatedUnits
      });
      if (res.data.success) {
        toast.success('Blood request successfully fulfilled! Donation logged to history.');
        setFulfillModalOpen(false);
        fetchRequestDetails();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark as fulfilled');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-brand-600" />
        <p className="text-xs text-slate-500 font-medium">Loading emergency ticket...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold">Request Not Found</h2>
        <p className="text-slate-500 text-sm">This blood request ticket might have been removed or expired.</p>
        <Link to="/requests">
          <Button size="md" variant="primary">
            View Active Requests
          </Button>
        </Link>
      </div>
    );
  }

  const isOwner = user && request.requester?._id === user._id;
  const isAuthorizedManager = isOwner || isAdmin;
  const hospitalCoords = request.location?.coordinates
    ? [request.location.coordinates[1], request.location.coordinates[0]] // [lat, lng]
    : [24.8607, 67.0011];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/requests"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Requests
        </Link>

        {isAuthorizedManager && (
          <div className="flex items-center gap-2">
            {request.status === 'open' && (
              <>
                <Button
                  size="sm"
                  variant="success"
                  onClick={() => setFulfillModalOpen(true)}
                  icon={CheckCircle2}
                >
                  Mark as Fulfilled
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleClose}
                >
                  Close Ticket
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Main Ticket Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
        {/* Urgency Ambient Glow */}
        <div
          className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 ${
            request.urgency === 'critical' ? 'bg-rose-600' :
            request.urgency === 'urgent' ? 'bg-amber-500' : 'bg-sky-500'
          }`}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 dark:border-slate-800 pb-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={request.urgency} dot>
                {request.urgency.toUpperCase()} PRIORITY
              </Badge>
              <Badge
                variant={
                  request.status === 'open' ? 'blood' :
                  request.status === 'fulfilled' ? 'success' : 'neutral'
                }
              >
                STATUS: {request.status.toUpperCase()}
              </Badge>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {request.patientName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>Posted by {request.requester?.name || 'Verified Requester'}</span>
              <span>•</span>
              <span>{new Date(request.createdAt).toLocaleDateString()}</span>
            </p>
          </div>

          {/* Blood Group Display Hero */}
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 self-start md:self-auto">
            <div className="w-16 h-16 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-black text-3xl shadow-lg shadow-brand-500/30">
              {request.bloodGroup}
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                {request.unitsNeeded} Units
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-1">Needed Urgently</p>
            </div>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Hospital className="w-3.5 h-3.5 text-brand-600" /> Hospital
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {request.hospital}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-brand-600" /> City
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {request.city}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-brand-600" /> Needed By
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {new Date(request.neededBy).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Donors Accepted
            </span>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {stats.acceptedCount} Donors Ready
            </p>
          </div>
        </div>

        {/* Clinical Note */}
        {request.note && (
          <div className="pt-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Clinical Instructions / Note
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 leading-relaxed">
              {request.note}
            </p>
          </div>
        )}

        {/* Donor Response Action Bar (For eligible donors) */}
        {request.status === 'open' && !isOwner && (
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            {myResponse === 'accepted' ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                      You Have Accepted This Emergency Request!
                    </h4>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      The requester has been notified and sent your contact details to coordinate hospital arrival.
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="secondary" onClick={handleDecline} isLoading={actionLoading}>
                  Change to Decline
                </Button>
              </div>
            ) : myResponse === 'declined' ? (
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs flex items-center justify-between gap-4">
                <span className="text-slate-500">You previously declined this request.</span>
                <Button size="sm" variant="primary" onClick={handleAccept} isLoading={actionLoading}>
                  Accept Request
                </Button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-brand-50/60 dark:bg-brand-950/30 p-5 rounded-2xl border border-brand-200 dark:border-brand-900">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Can You Help Patient {request.patientName}?
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Clicking Accept will immediately alert the patient's family and share your phone number with them.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <Button
                    size="md"
                    variant="success"
                    onClick={handleAccept}
                    isLoading={actionLoading}
                    icon={Heart}
                    className="flex-1 sm:flex-none shadow-md"
                  >
                    Accept & Donate
                  </Button>
                  <Button
                    size="md"
                    variant="secondary"
                    onClick={handleDecline}
                    isLoading={actionLoading}
                    icon={XCircle}
                    className="flex-1 sm:flex-none"
                  >
                    Decline
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hospital Map Pin View */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Hospital className="w-5 h-5 text-brand-600" />
          <span>Hospital Location & Map Navigation</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          📍 {request.hospital}, {request.city}
        </p>

        <div className="w-full h-80 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden relative shadow-inner">
          <MapContainer
            center={hospitalCoords}
            zoom={14}
            scrollWheelZoom={false}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={hospitalCoords} icon={createHospitalMarkerIcon(request.urgency)}>
              <Popup>
                <div className="text-xs p-1 font-bold text-slate-900">
                  🏥 {request.hospital}
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>

      {/* Requester's Management Section: Verified Responses & Revealed Phone Numbers */}
      {isAuthorizedManager && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="success" dot className="mb-1">
                Verified Requester Console
              </Badge>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Donor Responses ({responses.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Contact details are revealed exclusively for donors who clicked Accept.
              </p>
            </div>

            {request.status === 'open' && (
              <Button
                size="sm"
                variant="primary"
                onClick={() => setFulfillModalOpen(true)}
              >
                Fulfill Request
              </Button>
            )}
          </div>

          {responses.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              No donors have responded yet. Matching donors in {request.city} are alerted via email and real-time socket notifications.
            </div>
          ) : (
            <div className="space-y-3">
              {responses.map((resp) => {
                const donor = resp.donor;
                const isAccepted = resp.status === 'accepted';
                return (
                  <div
                    key={resp._id}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                      isAccepted
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                        : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-sm">
                        {donor?.bloodGroup || 'O+'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {donor?.name}
                          </h4>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              isAccepted
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                                : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {resp.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {donor?.city} • Responded {new Date(resp.respondedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    {/* Revealed Contact Number */}
                    <div>
                      {isAccepted && donor?.phone ? (
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${donor.phone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-md hover:bg-emerald-500 transition-colors"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>Call {donor.phone}</span>
                          </a>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5" /> Phone locked until donor accepts
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Mark As Fulfilled Modal */}
      <Modal
        isOpen={fulfillModalOpen}
        onClose={() => setFulfillModalOpen(false)}
        title="Complete & Fulfill Blood Request"
      >
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Fulfilling this request marks it as successfully completed, updates platform metrics, and credits the donor's donation record.
          </p>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Select Which Donor Donated (Optional)
            </label>
            <select
              value={selectedDonorId}
              onChange={(e) => setSelectedDonorId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-semibold"
            >
              <option value="">No specific donor / Anonymous donation</option>
              {responses
                .filter((r) => r.status === 'accepted')
                .map((r) => (
                  <option key={r.donor?._id} value={r.donor?._id}>
                    {r.donor?.name} ({r.donor?.bloodGroup}) - {r.donor?.phone}
                  </option>
                ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Units Donated
            </label>
            <input
              type="number"
              min="1"
              max="5"
              value={donatedUnits}
              onChange={(e) => setDonatedUnits(Number(e.target.value))}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-semibold"
            />
          </div>

          <div className="pt-4 flex justify-end gap-2">
            <Button size="sm" variant="secondary" onClick={() => setFulfillModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="success" onClick={handleFulfillSubmit} isLoading={actionLoading}>
              Confirm & Fulfill Ticket
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default RequestDetails;
