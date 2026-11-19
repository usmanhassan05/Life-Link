import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents
} from 'react-leaflet';
import {
  BellRing,
  Droplet,
  Hospital,
  MapPin,
  Clock,
  AlertTriangle,
  FileText,
  User,
  LocateFixed,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import api from '../services/api';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { createHospitalMarkerIcon } from '../utils/leafletIcons';
import { toast } from 'react-toastify';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const POPULAR_CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Multan', 'Faisalabad', 'Peshawar'];

const URGENCIES = [
  {
    level: 'critical',
    title: 'Critical Emergency',
    desc: 'Life-threatening trauma, ICU, or immediate transfusion required (< 2 hrs).',
    color: 'border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
  },
  {
    level: 'urgent',
    title: 'Urgent Need',
    desc: 'Emergency surgery or inpatient need within 12 - 24 hours.',
    color: 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
  },
  {
    level: 'normal',
    title: 'Scheduled Transfusion',
    desc: 'Planned medical procedure or scheduled regular transfusion (> 24 hrs).',
    color: 'border-sky-500 bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300'
  }
];

// Interactive Map Click Handler to drop hospital pin
const HospitalLocationPicker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
      toast.info(`Hospital pin set: [${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}]`);
    }
  });

  return position ? <Marker position={position} icon={createHospitalMarkerIcon('critical')} /> : null;
};

const CreateRequest = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Form State
  const [selectedBloodGroup, setSelectedBloodGroup] = useState(searchParams.get('bloodGroup') || 'O+');
  const [urgency, setUrgency] = useState('urgent');
  const [hospitalCoords, setHospitalCoords] = useState([24.8607, 67.0011]); // Default Karachi
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Set default neededBy to 24 hours from now
  const defaultNeededBy = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      patientName: '',
      unitsNeeded: 2,
      hospital: '',
      city: searchParams.get('city') || 'Karachi',
      neededBy: defaultNeededBy,
      note: ''
    }
  });

  // GPS Locate Hospital
  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      toast.warn('Geolocation not supported');
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setHospitalCoords([latitude, longitude]);
        setDetectingLocation(false);
        toast.success(`Location centered to current GPS!`);
      },
      (err) => {
        setDetectingLocation(false);
        toast.info('Could not get GPS. Click on the map to place the hospital pin.');
      },
      { timeout: 7000 }
    );
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const payload = {
        patientName: data.patientName.trim(),
        bloodGroup: selectedBloodGroup,
        unitsNeeded: Number(data.unitsNeeded),
        hospital: data.hospital.trim(),
        city: data.city.trim(),
        coordinates: [hospitalCoords[1], hospitalCoords[0]], // [lng, lat]
        urgency,
        neededBy: new Date(data.neededBy).toISOString(),
        note: data.note.trim()
      };

      const res = await api.post('/requests', payload);
      if (res.data.success) {
        toast.success('Emergency ticket published! Matching donors are being alerted now.');
        navigate(`/requests/${res.data.request._id}`);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create blood request';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <Badge variant="critical" dot>
          Emergency Blood Ticket
        </Badge>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Create Emergency Blood Request
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Our real-time proximity engine immediately matches compatible donors within your hospital's radius and dispatches live alerts.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Step 1: Urgency Level Selector */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1. Select Urgency Tier <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {URGENCIES.map((u) => {
              const isSelected = urgency === u.level;
              return (
                <button
                  key={u.level}
                  type="button"
                  onClick={() => setUrgency(u.level)}
                  className={`p-4 rounded-2xl border-2 text-left cursor-pointer transition-all hover:scale-[1.02] active:scale-95 ${
                    isSelected
                      ? `${u.color} shadow-md ring-2 ring-brand-500/20`
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-sm">{u.title}</span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        u.level === 'critical' ? 'bg-rose-600 animate-ping' :
                        u.level === 'urgent' ? 'bg-amber-500' : 'bg-sky-500'
                      }`}
                    />
                  </div>
                  <p className="text-xs opacity-80 leading-relaxed">{u.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Patient & Blood Group Details */}
        <Card className="space-y-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-brand-600" />
            <span>2. Patient & Blood Requirement</span>
          </h3>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Required Blood Group <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setSelectedBloodGroup(bg)}
                  className={`py-3 rounded-xl text-xs font-black border cursor-pointer transition-all hover:scale-105 active:scale-95 ${
                    selectedBloodGroup === bg
                      ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/30 ring-2 ring-brand-400'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Patient Full Name"
              placeholder="e.g. Fatima Tariq"
              icon={User}
              error={errors.patientName?.message}
              {...register('patientName', { required: 'Patient name is required' })}
            />

            <Input
              label="Units Needed (Pints / Bags)"
              type="number"
              min="1"
              max="20"
              placeholder="2"
              icon={Droplet}
              error={errors.unitsNeeded?.message}
              {...register('unitsNeeded', {
                required: 'Units needed is required',
                min: { value: 1, message: 'Minimum 1 unit' },
                max: { value: 20, message: 'Maximum 20 units' }
              })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Blood Needed By (Date & Time)"
              type="datetime-local"
              icon={Clock}
              error={errors.neededBy?.message}
              {...register('neededBy', { required: 'Needed by date is required' })}
            />

            <Input
              label="Hospital Name & Ward / Floor"
              placeholder="e.g. Aga Khan University Hospital, Ward 4B"
              icon={Hospital}
              error={errors.hospital?.message}
              {...register('hospital', { required: 'Hospital name is required' })}
            />
          </div>
        </Card>

        {/* Step 3: Hospital City & Interactive Map Pin Picker */}
        <Card className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-600" />
              <span>3. Hospital Location & GPS Pin</span>
            </h3>
            <button
              type="button"
              onClick={handleDetectGPS}
              disabled={detectingLocation}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer hover:underline"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>{detectingLocation ? 'Locating...' : 'Set Pin to My Current GPS'}</span>
            </button>
          </div>

          <div className="space-y-1">
            <Input
              label="City"
              placeholder="Enter city (e.g. Karachi)"
              icon={MapPin}
              error={errors.city?.message}
              {...register('city', { required: 'City is required' })}
            />

            {/* Popular City Quick-Select Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {POPULAR_CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue('city', c)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700 transition-all cursor-pointer hover:scale-105 active:scale-95"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            📍 Click anywhere on the map below to pinpoint the exact hospital reception/blood bank:
          </p>

          {/* Leaflet Pin Picker Map */}
          <div className="w-full h-72 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden relative shadow-inner">
            <MapContainer
              center={hospitalCoords}
              zoom={13}
              scrollWheelZoom={false}
              className="w-full h-full cursor-crosshair"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <HospitalLocationPicker
                position={hospitalCoords}
                setPosition={setHospitalCoords}
              />
            </MapContainer>
          </div>
        </Card>

        {/* Step 4: Additional Clinical Notes */}
        <Card className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            4. Clinical Notes / Instructions (Optional)
          </label>
          <textarea
            rows="3"
            placeholder="e.g. Patient undergoing open-heart bypass. Please report directly to Blood Bank Counter with Patient MR #12345."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-slate-400 hover:border-slate-400 transition-colors"
            {...register('note')}
          />
        </Card>

        {/* Submit Button */}
        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full text-base py-3.5 shadow-xl shadow-brand-500/25 cursor-pointer"
            isLoading={submitting}
            icon={BellRing}
          >
            Dispatch Emergency Blood Request Now
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateRequest;
