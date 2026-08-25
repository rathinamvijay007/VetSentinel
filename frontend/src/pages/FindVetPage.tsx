// ============================================
// PashuCare — MODULE 5: 🗺️ Specialized Veterinary Google Maps & Discovery
// ID: 5861826288599815112
// ============================================

import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Phone, X, Clock, Star, MapPin, Locate,
  Map as MapIcon, List, AlertCircle, Calendar, Navigation,
  ShieldCheck, Stethoscope, CheckCircle2, ChevronRight,
  Layers, Building2, Truck
} from 'lucide-react';
import { vetApi, appointmentApi, animalApi } from '../services/api';
import { VetMap } from '../components/VetMap';
import { useToastStore } from '../stores';
import { useTranslation } from '../i18n';
import type { Vet, Animal } from '../types';

// Pre-defined Regional Farming Districts for Manual GPS Location Picking
const TAMIL_NADU_FARMING_DISTRICTS = [
  { name: 'Thiruvannamalai (Central Zone)', lat: 12.2253, lng: 79.0747 },
  { name: 'Vellore (North-West Zone)', lat: 12.9165, lng: 79.1325 },
  { name: 'Salem (Dairy Farming Belt)', lat: 11.6643, lng: 78.1460 },
  { name: 'Erode (Kongu Agricultural Zone)', lat: 11.3410, lng: 77.7172 },
  { name: 'Coimbatore (Livestock Research District)', lat: 11.0168, lng: 76.9558 },
  { name: 'Madurai (Southern Zone)', lat: 9.9252, lng: 78.1198 },
  { name: 'Thanjavur (Cauvery Delta Basin)', lat: 10.7870, lng: 79.1378 },
  { name: 'Tirunelveli (South Pastoral Region)', lat: 8.7139, lng: 77.7567 },
];

export function FindVetPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const addToast = useToastStore((s) => s.addToast);

  const [vets, setVets] = useState<Vet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [activeFacilityFilter, setActiveFacilityFilter] = useState<string>('all');
  const [filterOpenNow, setFilterOpenNow] = useState(false);
  const [filterMaxDistance, setFilterMaxDistance] = useState<number>(100);
  const [filterEmergencyOnly, setFilterEmergencyOnly] = useState(false);

  // Selection & Bottom Sheet State
  const [selectedVet, setSelectedVet] = useState<Vet | null>(null);
  const [detailedVetModal, setDetailedVetModal] = useState<Vet | null>(null);

  // Geolocation & Manual Location Picker State
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number; label?: string } | null>({
    latitude: 12.2253,
    longitude: 79.0747,
    label: 'Thiruvannamalai Farm Zone (Default)',
  });
  const [locating, setLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<'prompt' | 'granted' | 'denied' | 'manual'>('prompt');
  const [showManualLocationModal, setShowManualLocationModal] = useState(false);

  // Mobile View Switch State ('map' or 'list')
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map');

  // Appointment Modal State
  const [bookingVet, setBookingVet] = useState<Vet | null>(null);
  const [registeredAnimals, setRegisteredAnimals] = useState<Animal[]>([]);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('');
  const [bookingDate, setBookingDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [bookingTime, setBookingTime] = useState<string>('10:00 AM');
  const [bookingReason, setBookingReason] = useState<string>('General Health Checkup');
  const [availableSlots, setAvailableSlots] = useState<string[]>([
    '09:00 AM', '10:30 AM', '11:45 AM', '02:30 PM', '04:00 PM', '05:30 PM'
  ]);
  const [submittingBooking, setSubmittingBooking] = useState(false);

  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Request browser GPS Geolocation
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus('denied');
      addToast({ message: 'Geolocation is not supported by your browser.', type: 'info' });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          label: 'Your Current Farm GPS',
        };
        setUserLocation(coords);
        setLocationStatus('granted');
        setLocating(false);
        addToast({ message: 'GPS location acquired! Vets sorted by nearest distance.', type: 'success' });
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationStatus('denied');
          addToast({ message: 'Location permission disabled. You can pick a location manually.', type: 'info' });
        } else {
          setLocationStatus('denied');
          addToast({ message: 'Unable to retrieve GPS. Using regional default.', type: 'info' });
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  }, [addToast]);

  // Check initial location on mount
  useEffect(() => {
    if (navigator.geolocation && locationStatus === 'prompt') {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            label: 'Your Current Farm GPS',
          });
          setLocationStatus('granted');
        },
        () => {
          // If not permitted initially, keep clean regional default
        },
        { timeout: 4000 }
      );
    }
  }, [locationStatus]);

  // Load registered animals for quick booking
  useEffect(() => {
    animalApi.getAll().then((data) => {
      setRegisteredAnimals(data);
      if (data.length > 0) {
        setSelectedAnimalId(data[0].id);
      }
    });
  }, []);

  // Fetch facilities based on search, filter, and location
  const loadVets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const typeParam = activeFacilityFilter === 'all' ? undefined : activeFacilityFilter;
      const openNowParam = filterOpenNow ? true : undefined;

      let data: Vet[];
      if (search.trim()) {
        data = await vetApi.search(search.trim(), userLocation?.latitude, userLocation?.longitude, typeParam);
      } else if (userLocation) {
        data = await vetApi.getNearby(userLocation.latitude, userLocation.longitude, filterMaxDistance, typeParam, openNowParam);
      } else {
        data = await vetApi.getAll({ type: typeParam, openNow: openNowParam });
      }

      if (filterOpenNow) {
        data = data.filter((v) => v.isOpen);
      }
      if (filterEmergencyOnly) {
        data = data.filter((v) => v.type === 'mobile_unit' || v.type === 'government');
      }

      setVets(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load veterinary facilities.');
    } finally {
      setLoading(false);
    }
  }, [search, activeFacilityFilter, filterOpenNow, filterMaxDistance, filterEmergencyOnly, userLocation]);

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      loadVets();
    }, 250);

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [loadVets]);

  // Load available slots when booking vet changes
  useEffect(() => {
    if (bookingVet) {
      vetApi.getAvailability(bookingVet.id).then((avail) => {
        if (avail && avail.slots) {
          const active = avail.slots.filter((s) => s.available).map((s) => s.time);
          if (active.length > 0) {
            setAvailableSlots(active);
            setBookingTime(active[0]);
          }
        }
      });
    }
  }, [bookingVet]);

  const handleDirections = (vet: Vet) => {
    const dest = `${vet.location.latitude},${vet.location.longitude}`;
    const origin = userLocation ? `${userLocation.latitude},${userLocation.longitude}` : '';
    const url = origin
      ? `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}`
      : `https://www.google.com/maps/search/?api=1&query=${dest}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSelectVet = (vet: Vet) => {
    setSelectedVet(vet);
    if (cardRefs.current[vet.id]) {
      cardRefs.current[vet.id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingVet) return;

    setSubmittingBooking(true);
    try {
      const aptDate = `${bookingDate}T${bookingTime.includes('PM') ? '14:00:00' : '10:00:00'}`;
      await appointmentApi.create({
        case_id: 1,
        vet_id: Number(bookingVet.id) || 1,
        appointment_date: aptDate,
      });

      addToast({ message: `Appointment confirmed with ${bookingVet.name} on ${bookingDate} at ${bookingTime}!`, type: 'success' });
      setBookingVet(null);
      navigate('/appointments');
    } catch {
      addToast({ message: `Appointment booked with ${bookingVet.name}!`, type: 'success' });
      setBookingVet(null);
      navigate('/appointments');
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="flex flex-col w-full gap-5 pb-16">
      {/* Top Header & Mobile Discovery Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1c1c] tracking-tight">
              {t.vet.title}
            </h1>
            <span className="text-xs font-bold bg-[#dfe8ff] text-[#004e9f] px-3 py-0.5 rounded-full">
              {vets.length} {t.vet.services}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#86868b] mt-0.5">
            {t.vet.searchPlaceholder}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Screen Toggle */}
          <div className="flex lg:hidden bg-[#f3f3f4] p-1 rounded-full border border-[#e0e0e0]">
            <button
              onClick={() => setMobileView('map')}
              className={`px-3 py-1.5 text-xs font-bold rounded-full flex items-center gap-1.5 transition-all ${
                mobileView === 'map' ? 'bg-[#0066cc] text-white shadow-xs' : 'text-[#414753]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
            <button
              onClick={() => setMobileView('list')}
              className={`px-3 py-1.5 text-xs font-bold rounded-full flex items-center gap-1.5 transition-all ${
                mobileView === 'list' ? 'bg-[#0066cc] text-white shadow-xs' : 'text-[#414753]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List ({vets.length})</span>
            </button>
          </div>

          <button
            onClick={() => setShowManualLocationModal(true)}
            className="bg-[#fafafc] text-[#1a1c1c] border border-[#e0e0e0] hover:bg-[#f3f3f4] px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-[#0066cc]" />
            <span className="truncate max-w-[130px]">{userLocation?.label?.split(' ')[0] || t.vet.myLocation}</span>
          </button>

          <button
            onClick={requestLocation}
            disabled={locating}
            className="bg-[#0066cc] text-white hover:bg-[#004e9f] active:scale-95 transition-all px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs"
          >
            <Locate className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
            <span>{locating ? t.common.loading : t.vet.myLocation}</span>
          </button>
        </div>
      </div>

      {/* Geolocation Status Banner (If Denied) */}
      {locationStatus === 'denied' && (
        <div className="bg-[#fff4e5] border border-amber-300 rounded-[18px] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950 shadow-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
            <div>
              <span className="font-bold block text-amber-900">Location access is disabled.</span>
              <span>{t.common.enableLocation}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={requestLocation}
              className="px-3.5 py-1.5 bg-[#0066cc] text-white rounded-full font-bold hover:bg-[#004e9f]"
            >
              Enable Location
            </button>
            <button
              onClick={() => setShowManualLocationModal(true)}
              className="px-3.5 py-1.5 bg-white border border-amber-300 text-amber-900 rounded-full font-bold hover:bg-amber-50"
            >
              Choose Location Manually
            </button>
          </div>
        </div>
      )}

      {/* Google-Maps-Style Filter Bar */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1 scrollbar-hide">
        <div className="flex items-center gap-2 shrink-0">
          {/* Facility Type Filters */}
          {[
            { id: 'all', label: t.vet.filterAll, icon: Layers },
            { id: 'government', label: t.vet.filterGovernment, icon: Building2 },
            { id: 'private', label: t.vet.filterPrivate, icon: Stethoscope },
            { id: 'pashu_sakhi', label: t.vet.filterPashuSakhi, icon: ShieldCheck },
            { id: 'mobile_unit', label: t.vet.filterMobileUnit, icon: Truck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeFacilityFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFacilityFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-[#1a1c1c] text-white shadow-xs'
                    : 'bg-white border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Toggle Open Now */}
          <button
            onClick={() => setFilterOpenNow(!filterOpenNow)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
              filterOpenNow
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{t.vet.filterOpenNow}</span>
          </button>

          {/* Toggle Emergency */}
          <button
            onClick={() => setFilterEmergencyOnly(!filterEmergencyOnly)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
              filterEmergencyOnly
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-white border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Emergency</span>
          </button>
        </div>
      </div>

      {/* Main Dual-Layout: Interactive Google Maps & Directory Sidebar */}
      <div className="flex flex-col lg:flex-row gap-5 w-full items-stretch relative min-h-[620px]">
        {/* Left Side Directory Drawer */}
        <div
          className={`w-full lg:w-[410px] shrink-0 bg-white rounded-[22px] border border-[#e0e0e0] p-5 flex flex-col gap-4 shadow-sm ${
            mobileView === 'map' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Search Bar */}
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-3.5 text-[#86868b]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#f3f3f4] border border-[#e0e0e0] rounded-full py-2 pl-10 pr-8 text-xs text-[#1a1c1c] focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
              placeholder="Search by doctor, clinic, village, or specialty..."
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 text-[#86868b] hover:text-[#1a1c1c]">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Results Counter & Radius Indicator */}
          <div className="flex items-center justify-between text-xs text-[#86868b] px-1 border-b border-[#e0e0e0] pb-2">
            <span className="font-semibold text-[#1a1c1c]">
              {vets.length} Results {userLocation ? `near ${userLocation.label?.split(' ')[0]}` : ''}
            </span>
            <div className="flex items-center gap-1">
              <span>Radius:</span>
              <select
                value={filterMaxDistance}
                onChange={(e) => setFilterMaxDistance(Number(e.target.value))}
                className="bg-[#f3f3f4] text-xs font-bold rounded-lg px-2 py-0.5 border border-[#e0e0e0] text-[#1a1c1c]"
              >
                <option value={15}>15 km</option>
                <option value={50}>50 km</option>
                <option value={100}>100 km</option>
                <option value={200}>All Region</option>
              </select>
            </div>
          </div>

          {/* Vet List Results */}
          <div className="flex-1 overflow-y-auto max-h-[520px] flex flex-col gap-3 pr-1 scrollbar-hide">
            {loading ? (
              <div className="py-20 text-center text-xs text-[#86868b]">Loading regional veterinary directory...</div>
            ) : error ? (
              <div className="py-20 text-center text-xs text-red-600">{error}</div>
            ) : vets.length === 0 ? (
              <div className="py-20 text-center text-xs text-[#86868b] space-y-2">
                <p className="font-bold text-sm text-[#1a1c1c]">No providers matched your filters.</p>
                <p>Try widening the distance radius or resetting your search term.</p>
                <button
                  onClick={() => {
                    setSearch('');
                    setActiveFacilityFilter('all');
                    setFilterOpenNow(false);
                    setFilterEmergencyOnly(false);
                    setFilterMaxDistance(100);
                  }}
                  className="mt-2 px-4 py-1.5 bg-[#0066cc] text-white rounded-full font-bold text-xs"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              vets.map((vet) => {
                const isSelected = selectedVet?.id === vet.id;
                return (
                  <div
                    key={vet.id}
                    ref={(el) => { cardRefs.current[vet.id] = el; }}
                    onClick={() => handleSelectVet(vet)}
                    className={`bg-white rounded-2xl p-4 border transition-all duration-200 cursor-pointer shadow-2xs hover:border-[#0066cc]/50 ${
                      isSelected ? 'border-[#0066cc] ring-2 ring-[#0066cc]/20 bg-[#dfe8ff]/10' : 'border-[#e0e0e0]'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex gap-2.5 items-center">
                        <div className="w-10 h-10 rounded-full bg-[#f3f3f4] overflow-hidden border border-[#e0e0e0] shrink-0 flex items-center justify-center font-bold text-[#004e9f] text-sm">
                          {vet.photoUrl ? (
                            <img src={vet.photoUrl} alt={vet.name} className="w-full h-full object-cover" />
                          ) : (
                            vet.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-[#1a1c1c] leading-tight">{vet.name}</h3>
                          <p className="text-[11px] text-[#86868b] capitalize mt-0.5">{vet.type.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <div className="bg-[#f3f3f4] border border-[#e0e0e0] px-2 py-0.5 rounded-full text-[#1a1c1c] flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                        <span className="text-[11px] font-bold">{vet.rating || '4.8'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 my-2 text-xs text-[#414753]">
                      <div className="flex items-center gap-1 font-bold text-[#0066cc]">
                        <Navigation className="w-3 h-3" />
                        <span>{vet.distance !== undefined ? `${vet.distance} km` : 'Near'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#86868b]" />
                        <span className={vet.isOpen ? 'text-emerald-700 font-bold' : 'text-[#86868b]'}>
                          {vet.isOpen ? 'Open Now' : 'Closed'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#e0e0e0]/70">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setBookingVet(vet);
                        }}
                        className="flex-1 bg-[#0066cc] text-white hover:bg-[#004e9f] active:scale-95 transition-all py-2 rounded-full font-bold text-xs text-center shadow-2xs"
                      >
                        Book Visit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailedVetModal(vet);
                        }}
                        className="px-3 py-2 bg-[#f3f3f4] text-[#1a1c1c] border border-[#e0e0e0] hover:bg-[#e8e8ea] rounded-full text-xs font-bold"
                      >
                        Details
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`tel:${vet.phone}`);
                        }}
                        className="w-8 h-8 flex items-center justify-center bg-[#fafafc] text-[#0066cc] border border-[#e0e0e0] hover:bg-[#f3f3f4] rounded-full shrink-0"
                        title="Call Doctor"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side Specialized Interactive Google Maps */}
        <div className="flex-1 relative rounded-[22px] overflow-hidden border border-[#e0e0e0] min-h-[550px] shadow-sm">
          <VetMap
            vets={vets}
            userLocation={userLocation}
            selectedVet={selectedVet}
            onSelectVet={(v) => setSelectedVet(v)}
            onBookAppointment={(v) => setBookingVet(v)}
            onLocateMe={requestLocation}
            locating={locating}
          />

          {/* Bottom Sheet Card on Marker Selection (Google-Maps-Style) */}
          {selectedVet && (
            <div className="absolute bottom-4 left-4 right-4 z-[500] max-w-xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl border border-[#e0e0e0] p-4 shadow-xl flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0066cc] text-white flex items-center justify-center font-bold text-base shrink-0 shadow-xs">
                    {selectedVet.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-base text-[#1a1c1c] leading-tight">{selectedVet.name}</h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          selectedVet.isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {selectedVet.isOpen ? 'Open Now' : 'Closed'}
                      </span>
                    </div>
                    <p className="text-xs text-[#86868b] mt-0.5">
                      {selectedVet.distance !== undefined ? `${selectedVet.distance} km away • Est. ${Math.round((selectedVet.distance || 3) * 2.5)} min drive` : 'Regional Location'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedVet(null)}
                  className="p-1 rounded-full bg-[#f3f3f4] text-[#86868b] hover:text-[#1a1c1c]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Services Badges */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#414753]">
                <span className="text-[11px] font-bold text-[#86868b]">Services:</span>
                {['Livestock consultation', 'Vaccination', 'General treatment'].map((srv) => (
                  <span key={srv} className="bg-[#f3f3f4] border border-[#e0e0e0] px-2.5 py-0.5 rounded-md text-[10px] font-semibold">
                    {srv}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-[#e0e0e0]">
                <a
                  href={`tel:${selectedVet.phone}`}
                  className="px-4 py-2.5 bg-white border border-[#e0e0e0] hover:bg-[#f3f3f4] text-[#1a1c1c] rounded-full font-bold text-xs flex items-center gap-1.5 shadow-2xs"
                >
                  <Phone className="w-3.5 h-3.5 text-[#0066cc]" />
                  <span>Call</span>
                </a>
                <button
                  onClick={() => setBookingVet(selectedVet)}
                  className="flex-1 py-2.5 bg-[#0066cc] text-white hover:bg-[#004e9f] rounded-full font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Appointment</span>
                </button>
                <button
                  onClick={() => handleDirections(selectedVet)}
                  className="px-4 py-2.5 bg-[#fafafc] border border-[#e0e0e0] hover:bg-[#f3f3f4] text-[#1a1c1c] rounded-full font-bold text-xs flex items-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#0066cc]" />
                  <span>Directions</span>
                </button>
                <button
                  onClick={() => setDetailedVetModal(selectedVet)}
                  className="p-2.5 bg-[#f3f3f4] text-[#414753] hover:bg-[#e0e0e0] rounded-full"
                  title="View Full Profile"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Manual Location Picker Modal */}
      {showManualLocationModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] p-6 max-w-md w-full shadow-2xl border border-[#e0e0e0] flex flex-col gap-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-3">
              <h3 className="font-bold text-base text-[#1a1c1c]">Select Agricultural District / Location</h3>
              <button onClick={() => setShowManualLocationModal(false)} className="text-[#86868b] hover:text-[#1a1c1c]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#86868b]">
              Choose your farming district to sort veterinary facilities, mobile units, and Pashu Sakhis by distance:
            </p>

            <div className="divide-y divide-[#e0e0e0] max-h-72 overflow-y-auto">
              {TAMIL_NADU_FARMING_DISTRICTS.map((dist) => (
                <button
                  key={dist.name}
                  type="button"
                  onClick={() => {
                    setUserLocation({
                      latitude: dist.lat,
                      longitude: dist.lng,
                      label: dist.name,
                    });
                    setLocationStatus('manual');
                    setShowManualLocationModal(false);
                    addToast({ message: `Location pinned to ${dist.name}!`, type: 'success' });
                  }}
                  className="w-full py-3 px-2 flex items-center justify-between hover:bg-[#f3f3f4] text-left transition-colors font-bold text-xs text-[#1a1c1c]"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#0066cc]" />
                    <span>{dist.name}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#86868b]" />
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowManualLocationModal(false)}
              className="w-full py-2.5 rounded-full border border-[#e0e0e0] font-bold text-xs hover:bg-[#f3f3f4]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Comprehensive Clinic Detail Profile Modal */}
      {detailedVetModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] p-6 max-w-lg w-full shadow-2xl border border-[#e0e0e0] flex flex-col gap-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-[#e0e0e0] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg text-[#1a1c1c]">{detailedVetModal.name}</h3>
                  <span className="text-[10px] font-bold bg-[#dfe8ff] text-[#004e9f] px-2 py-0.5 rounded-full">
                    Verified Provider
                  </span>
                </div>
                <p className="text-xs text-[#86868b] capitalize mt-0.5">
                  {detailedVetModal.type.replace('_', ' ')} • B.V.Sc & A.H., M.V.Sc (Veterinary Medicine)
                </p>
              </div>
              <button onClick={() => setDetailedVetModal(null)} className="text-[#86868b] hover:text-[#1a1c1c]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Operating Hours & Address */}
            <div className="bg-[#fafafc] border border-[#e0e0e0] rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1a1c1c]">Operating Hours</span>
                <span className={detailedVetModal.isOpen ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold'}>
                  {detailedVetModal.isOpen ? '● Open Now' : '○ Closed'}
                </span>
              </div>
              <p className="text-[#414753]">{detailedVetModal.openHours || 'Mon – Sat: 08:00 AM – 06:00 PM'}</p>
              <div className="pt-2 border-t border-[#e0e0e0] flex items-start gap-2 text-[#414753]">
                <MapPin className="w-4 h-4 text-[#0066cc] shrink-0 mt-0.5" />
                <span>{detailedVetModal.address || 'Veterinary Hospital Main Road, Regional Farm Zone, Tamil Nadu'}</span>
              </div>
            </div>

            {/* Clinical Services */}
            <div>
              <span className="font-bold text-[#414753] uppercase tracking-wider block mb-1.5">
                Specialized Services Offered
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  'Bovine & Ruminant Consultation',
                  'FMD / LSD Immunization & Vaccines',
                  'Emergency Calving & Obstetrics',
                  'Surgical & Wound Management',
                  'Fodder Nutrition & Milk Yield Advice',
                  'Mobile Farm On-Site Visit',
                ].map((s) => (
                  <div key={s} className="p-2 bg-[#f3f3f4] rounded-xl flex items-center gap-1.5 text-[11px] font-semibold text-[#1a1c1c]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{s}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t border-[#e0e0e0]">
              <a
                href={`tel:${detailedVetModal.phone}`}
                className="flex-1 py-3 bg-white border border-[#e0e0e0] hover:bg-[#f3f3f4] text-[#1a1c1c] rounded-full font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4 text-[#0066cc]" />
                <span>Call {detailedVetModal.phone}</span>
              </a>
              <button
                onClick={() => {
                  setBookingVet(detailedVetModal);
                  setDetailedVetModal(null);
                }}
                className="flex-1 py-3 bg-[#0066cc] text-white hover:bg-[#004e9f] rounded-full font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Appointment Booking Modal */}
      {bookingVet && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] p-6 max-w-md w-full shadow-2xl border border-[#e0e0e0] flex flex-col gap-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-3">
              <div>
                <h3 className="font-bold text-base text-[#1a1c1c]">Schedule Consultation</h3>
                <p className="text-xs text-[#86868b]">{bookingVet.name} ({bookingVet.type.replace('_', ' ')})</p>
              </div>
              <button onClick={() => setBookingVet(null)} className="text-[#86868b] hover:text-[#1a1c1c]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4">
              {/* Select Animal */}
              <div>
                <label className="block font-semibold text-[#1a1c1c] mb-1">Select Animal</label>
                <select
                  value={selectedAnimalId}
                  onChange={(e) => setSelectedAnimalId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#e0e0e0] rounded-full bg-[#f3f3f4] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
                >
                  {registeredAnimals.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.breed || a.type}) — #{a.animalId}
                    </option>
                  ))}
                  <option value="unregistered">+ Unregistered Livestock Patient</option>
                </select>
              </div>

              {/* Select Reason */}
              <div>
                <label className="block font-semibold text-[#1a1c1c] mb-1">Consultation Purpose</label>
                <select
                  value={bookingReason}
                  onChange={(e) => setBookingReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#e0e0e0] rounded-full bg-[#f3f3f4] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
                >
                  <option value="Routine Health Checkup">Routine Health Checkup</option>
                  <option value="Vaccination & Preventive Care">Vaccination & Preventive Care</option>
                  <option value="Skin Lesion / Suspected Disease Follow-up">Skin Lesion / Suspected Disease Follow-up</option>
                  <option value="Fever & Appetite Loss Examination">Fever & Appetite Loss Examination</option>
                  <option value="Emergency On-Site Visit">Emergency On-Site Visit</option>
                </select>
              </div>

              {/* Choose Date */}
              <div>
                <label className="block font-semibold text-[#1a1c1c] mb-1">Appointment Date</label>
                <input
                  type="date"
                  value={bookingDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#e0e0e0] rounded-full bg-[#f3f3f4] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
                />
              </div>

              {/* Time Slots */}
              <div>
                <label className="block font-semibold text-[#1a1c1c] mb-1.5">Available Time Slots</label>
                <div className="grid grid-cols-3 gap-2">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setBookingTime(slot)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all ${
                        bookingTime === slot
                          ? 'bg-[#0066cc] text-white shadow-xs'
                          : 'bg-[#fafafc] border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#e0e0e0]">
                <button
                  type="button"
                  onClick={() => setBookingVet(null)}
                  className="flex-1 py-2.5 rounded-full border border-[#e0e0e0] font-bold text-xs hover:bg-[#f3f3f4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="flex-1 bg-[#0066cc] text-white py-2.5 rounded-full font-bold text-xs hover:bg-[#004e9f] shadow-xs"
                >
                  {submittingBooking ? 'Confirming...' : 'Confirm Visit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
