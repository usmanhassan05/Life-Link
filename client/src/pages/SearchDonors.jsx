import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from 'react-leaflet';
import {
  Search,
  MapPin,
  Droplet,
  Filter,
  List,
  Map as MapIcon,
  LocateFixed,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  PhoneCall,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Skeleton from '../components/common/Skeleton';
import { createDonorMarkerIcon, createUserLocationIcon } from '../utils/leafletIcons';
import { toast } from 'react-toastify';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const POPULAR_CITIES = ['All', 'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Multan', 'Peshawar'];

// Component to dynamically re-center Leaflet Map when position changes
const MapRecenter = ({ center, zoom = 12 }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, map]);
  return null;
};

const SearchDonors = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters State
  const [bloodGroup, setBloodGroup] = useState(searchParams.get('bloodGroup') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [radius, setRadius] = useState(searchParams.get('radius') || 50);
  const [isAvailableOnly, setIsAvailableOnly] = useState(true);
  const [compatibleOnly, setCompatibleOnly] = useState(searchParams.get('compatibleOnly') === 'true');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'map'
  const [page, setPage] = useState(1);

  // User Coordinates for Proximity Search
  const [userLocation, setUserLocation] = useState([24.8607, 67.0011]); // Default Karachi [lat, lng]
  const [hasDetectedLocation, setHasDetectedLocation] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);

  // Results State
  const [donors, setDonors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  // Fetch Donors with Debounce
  const fetchDonors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (bloodGroup && bloodGroup !== 'All') params.append('bloodGroup', bloodGroup);
      if (city && city !== 'All') params.append('city', city);
      if (isAvailableOnly) params.append('isAvailable', 'true');
      if (compatibleOnly) params.append('compatibleOnly', 'true');
      params.append('page', page);
      params.append('limit', 12);

      // If user requested GPS radius search
      if (hasDetectedLocation && userLocation) {
        params.append('lat', userLocation[0]);
        params.append('lng', userLocation[1]);
        params.append('radius', radius);
      }

      const res = await api.get(`/donors/search?${params.toString()}`);
      if (res.data.success) {
        setDonors(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error('Failed to search donors:', error.message);
      toast.error('Failed to load donor search results.');
    } finally {
      setLoading(false);
    }
  }, [bloodGroup, city, isAvailableOnly, compatibleOnly, page, radius, hasDetectedLocation, userLocation]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDonors();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchDonors]);

  // GPS Locate Handler
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.warn('Geolocation is not supported by your browser.');
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation([latitude, longitude]);
        setHasDetectedLocation(true);
        setDetectingLocation(false);
        toast.success(`GPS Location active: [${latitude.toFixed(3)}, ${longitude.toFixed(3)}]`);
      },
      (err) => {
        setDetectingLocation(false);
        toast.info('Could not detect GPS location. You can filter by city instead.');
      },
      { timeout: 7000 }
    );
  };

  // Compute map center from first donor or user location
  const mapCenter = donors.length > 0 && donors[0].location?.coordinates
    ? [donors[0].location.coordinates[1], donors[0].location.coordinates[0]]
    : userLocation;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header & Quick View Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <Badge variant="blood" dot className="mb-2">
            Verified Voluntary Network
          </Badge>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Find Blood Donors
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search active donors by blood type compatibility, city, or live GPS proximity radius.
          </p>
        </div>

        {/* View Switcher (List vs Map) */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-sm scale-105'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
              <span>List View</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                viewMode === 'map'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-sm scale-105'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MapIcon className="w-4 h-4" />
              <span>Map View</span>
            </button>
          </div>

          <Link to="/requests/create">
            <Button size="md" variant="primary">
              Post Request
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Interactive Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Blood Group Filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Blood Group
            </label>
            <div className="relative">
              <select
                value={bloodGroup}
                onChange={(e) => {
                  setBloodGroup(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer hover:border-slate-400 transition-colors"
              >
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    Blood {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* City Filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              City / Region
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Enter city (e.g. Lahore)..."
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 hover:border-slate-400 transition-colors"
              />
            </div>
          </div>

          {/* GPS Proximity Radius Filter */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Search Radius
              </span>
              <span className="font-bold text-brand-600">{radius} km</span>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-brand-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Location & GPS Button */}
          <div className="space-y-1 flex flex-col justify-end">
            <Button
              type="button"
              variant={hasDetectedLocation ? 'success' : 'secondary'}
              size="md"
              icon={LocateFixed}
              onClick={handleDetectLocation}
              isLoading={detectingLocation}
              className="w-full text-xs"
            >
              {hasDetectedLocation ? 'GPS Proximity Active' : 'Use My GPS Location'}
            </Button>
          </div>
        </div>

        {/* Quick Toggles: Available Only & Compatible Only */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 transition-colors">
              <input
                type="checkbox"
                checked={isAvailableOnly}
                onChange={(e) => setIsAvailableOnly(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4 cursor-pointer"
              />
              <span>Available Donors Only</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 transition-colors">
              <input
                type="checkbox"
                checked={compatibleOnly}
                onChange={(e) => setCompatibleOnly(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4 cursor-pointer"
              />
              <span>Include Compatible Blood Types</span>
            </label>
          </div>

          {/* Quick Popular City Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-400 font-medium">Quick Cities:</span>
            {POPULAR_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c === 'All' ? '' : c)}
                className={`text-[11px] px-2.5 py-1 rounded-lg border cursor-pointer transition-all hover:scale-105 active:scale-95 ${
                  (c === 'All' && !city) || city.toLowerCase() === c.toLowerCase()
                    ? 'bg-brand-600 text-white border-brand-600 font-bold shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:bg-slate-100'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Results Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {loading ? 'Searching...' : `Found ${pagination.total} Matching Donors`}
          </p>
        </div>

        {/* View Mode: Map View */}
        {viewMode === 'map' && (
          <div className="w-full h-[550px] bg-slate-100 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg mb-8 relative">
            <MapContainer
              center={mapCenter}
              zoom={11}
              scrollWheelZoom={false}
              className="w-full h-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapRecenter center={mapCenter} />

              {/* User Location Marker */}
              {hasDetectedLocation && (
                <Marker position={userLocation} icon={createUserLocationIcon()}>
                  <Popup>
                    <div className="p-1 text-center font-bold text-xs">
                      📍 Your GPS Location
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* Donor Markers */}
              {donors.map((donor) => {
                if (!donor.location?.coordinates) return null;
                const [lng, lat] = donor.location.coordinates;
                return (
                  <Marker
                    key={donor._id}
                    position={[lat, lng]}
                    icon={createDonorMarkerIcon(donor.bloodGroup)}
                  >
                    <Popup>
                      <div className="p-2 space-y-2 min-w-[160px] text-slate-900">
                        <div className="flex items-center justify-between gap-2 border-b pb-1.5">
                          <span className="font-bold text-xs truncate">{donor.name}</span>
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-red-100 text-red-700">
                            {donor.bloodGroup}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600">
                          📍 {donor.city}
                        </p>
                        <p className="text-[11px] text-emerald-600 font-semibold">
                          {donor.isAvailable ? '● Available to Donate' : '○ Currently Unavailable'}
                        </p>
                        <Link to="/requests/create" className="block pt-1">
                          <button className="w-full text-center text-[11px] font-bold py-1.5 px-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer">
                            Request Blood
                          </button>
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        )}

        {/* View Mode: List View / Donor Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="w-12 h-12 rounded-2xl" />
                  <Skeleton className="w-16 h-6 rounded-full" />
                </div>
                <Skeleton className="w-3/4 h-5 rounded" />
                <Skeleton className="w-1/2 h-4 rounded" />
                <Skeleton className="w-full h-10 rounded-xl" />
              </div>
            ))}
          </div>
        ) : donors.length === 0 ? (
          /* Empty State */
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 my-6">
            <div className="w-16 h-16 rounded-3xl bg-brand-50 dark:bg-brand-950 text-brand-600 flex items-center justify-center mx-auto shadow-inner">
              <Droplet className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              No Matching Donors Found
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              We couldn't find available voluntary donors matching your exact filters. Try broadening your city filter or increasing the proximity radius.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setBloodGroup('');
                  setCity('');
                  setCompatibleOnly(true);
                  setHasDetectedLocation(false);
                }}
              >
                Reset All Filters
              </Button>
              <Link to="/requests/create">
                <Button size="sm" variant="primary">
                  Post Emergency Request
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          /* Donors Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {donors.map((donor) => {
              return (
                <Card
                  key={donor._id}
                  hoverEffect
                  className="flex flex-col justify-between p-6 border-slate-200/90 dark:border-slate-800 hover-lift"
                >
                  <div>
                    {/* Header: Blood Badge & Availability Dot */}
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/80 border border-brand-200 dark:border-brand-900 flex items-center justify-center text-brand-600 font-black text-xl shadow-sm">
                        {donor.bloodGroup}
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                            donor.isAvailable
                              ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              donor.isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                            }`}
                          />
                          {donor.isAvailable ? 'Available' : 'Busy'}
                        </span>

                        {donor.isEligible && (
                          <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Eligible Today
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Name & City */}
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {donor.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{donor.city}</span>
                    </p>

                    {/* Privacy notice banner */}
                    <div className="mt-4 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Direct phone unlocked upon request accept</span>
                    </div>
                  </div>

                  {/* Action CTA */}
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <Link to={`/requests/create?bloodGroup=${donor.bloodGroup}&city=${encodeURIComponent(donor.city)}`}>
                      <Button size="sm" variant="primary" className="w-full" icon={ArrowRight}>
                        Request This Donor
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* 4. Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-8">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 px-3">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              onClick={() => setPage(Math.min(pagination.pages, page + 1))}
              disabled={page === pagination.pages}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchDonors;
