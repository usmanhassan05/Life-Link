import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  HeartHandshake,
  Droplet,
  ShieldCheck,
  LocateFixed,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { toast } from 'react-toastify';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const POPULAR_CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Multan', 'Faisalabad', 'Peshawar'];

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('donor');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('O+');
  const [coordinates, setCoordinates] = useState([67.0011, 24.8607]); // Default Karachi [lng, lat]
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phone: '',
      city: 'Karachi'
    }
  });

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.warn('Geolocation is not supported by your browser.');
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoordinates([longitude, latitude]);
        setDetectingLocation(false);
        toast.success(`Location coordinates detected: [${longitude.toFixed(3)}, ${latitude.toFixed(3)}]`);
      },
      (err) => {
        setDetectingLocation(false);
        toast.info('Could not auto-detect location. Default city coordinates will be used.');
      },
      { timeout: 7000 }
    );
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    const payload = {
      name: data.name,
      email: data.email,
      password: data.password,
      phone: data.phone,
      city: data.city,
      role,
      bloodGroup: role === 'donor' ? selectedBloodGroup : undefined,
      coordinates
    };

    const res = await registerUser(payload);
    setSubmitting(false);

    if (res.success) {
      if (res.user.role === 'donor') {
        navigate('/dashboard/donor');
      } else {
        navigate('/dashboard/requester');
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      {/* Visual Side Banner */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-brand-900 via-brand-700 to-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 text-white">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <HeartHandshake className="w-6 h-6 text-brand-300" />
            </div>
            <span className="text-2xl font-black tracking-tight">
              Life<span className="text-brand-300">Link</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <span className="inline-block px-3 py-1 rounded-full bg-brand-500/30 border border-brand-400/40 text-xs font-semibold uppercase tracking-wider">
            Join the Lifesaver Community
          </span>
          <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-snug">
            {role === 'donor'
              ? 'Become a Hero in Someone’s Darkest Hour.'
              : 'Emergency Blood Support at Your Fingertips.'}
          </h1>
          <p className="text-brand-100 text-sm leading-relaxed">
            {role === 'donor'
              ? 'Sign up as an active voluntary donor. You will only be alerted when someone compatible in your city is in urgent need. Toggle availability anytime.'
              : 'Post immediate verified blood requests. Our proximity matching engine instantly alerts compatible donors across your area in real-time.'}
          </p>

          <div className="space-y-3 pt-4 border-t border-white/10 text-xs text-brand-100">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Your phone number remains strictly private until you accept.</span>
            </div>
            <div className="flex items-center gap-2">
              <Droplet className="w-4 h-4 text-brand-300 shrink-0" />
              <span>Full medical 90-day cooldown tracking protects your wellness.</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-brand-200/80">
          © {new Date().getFullYear()} LifeLink Emergency Network
        </div>
      </div>

      {/* Form Container */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-white dark:bg-slate-950 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-lg space-y-6"
        >
          {/* Header */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Create an Account
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Select your role to get tailored emergency blood alerts.
            </p>
          </div>

          {/* Role Toggle Selector */}
          <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setRole('donor')}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                role === 'donor'
                  ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm border border-slate-200/60 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Droplet className="w-4 h-4 text-brand-600" />
              <span>Blood Donor</span>
            </button>

            <button
              type="button"
              onClick={() => setRole('requester')}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                role === 'requester'
                  ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm border border-slate-200/60 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <HeartHandshake className="w-4 h-4 text-brand-600" />
              <span>Requester</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Donor Blood Group Picker */}
            {role === 'donor' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Your Blood Group <span className="text-brand-600">*</span>
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {BLOOD_GROUPS.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setSelectedBloodGroup(bg)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedBloodGroup === bg
                          ? 'bg-brand-600 text-white border-brand-600 shadow-sm shadow-brand-500/30 scale-105'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-300'
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Name */}
            <Input
              label="Full Name"
              type="text"
              placeholder="e.g. Dr. Usman Tariq"
              icon={User}
              error={errors.name?.message}
              {...register('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'Minimum 2 characters' }
              })}
            />

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="usman@example.com"
                icon={Mail}
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email address' }
                })}
              />

              <Input
                label="Phone Number"
                type="tel"
                placeholder="+92 300 1234567"
                icon={Phone}
                helperText="Revealed only when you accept a request"
                error={errors.phone?.message}
                {...register('phone', {
                  required: 'Phone number is required'
                })}
              />
            </div>

            {/* Password */}
            <Input
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              icon={Lock}
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' }
              })}
            />

            {/* City & Geolocation */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  City & Location
                </label>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={detectingLocation}
                  className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-semibold focus:outline-none"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  <span>{detectingLocation ? 'Locating...' : 'Use My GPS'}</span>
                </button>
              </div>

              <Input
                placeholder="Enter city name (e.g. Lahore)"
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
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={submitting}
            >
              {role === 'donor' ? 'Register as Blood Donor' : 'Create Requester Account'}
            </Button>
          </form>

          {/* Switch to Login */}
          <div className="text-center pt-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1"
              >
                Sign In <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
