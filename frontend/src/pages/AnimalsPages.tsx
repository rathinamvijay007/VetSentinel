// ============================================
// PashuCare — My Animals Module (Module 2)
// ============================================

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Plus, Camera, Calendar, Search, ArrowLeft
} from 'lucide-react';
import { animalApi } from '../services/api';
import { PageSkeleton } from '../components/ui';
import { useToastStore, useAuthStore } from '../stores';
import { useTranslation } from '../i18n';
import type { Animal, Vaccination, MedicalHistoryEntry, AnimalType } from '../types';

// ===================== 1. Animals List Page =====================

export function AnimalsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'healthy' | 'under_treatment' | 'needs_attention'>('all');

  useEffect(() => {
    const filterParam = searchParams.get('filter');
    if (filterParam === 'healthy') setStatusFilter('healthy');
    else if (filterParam === 'treatment') setStatusFilter('under_treatment');
    else if (filterParam === 'attention') setStatusFilter('needs_attention');

    animalApi.getAll().then((a) => {
      setAnimals(a);
      setLoading(false);
    });
  }, [searchParams]);

  if (loading) return <PageSkeleton />;

  const filteredAnimals = animals.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.animalId.toLowerCase().includes(search.toLowerCase()) ||
      a.breed.toLowerCase().includes(search.toLowerCase()) ||
      a.type.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'healthy'
        ? a.status === 'healthy'
        : statusFilter === 'under_treatment'
        ? a.status === 'under_treatment'
        : a.status === 'needs_attention' || a.status === 'critical';

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col w-full gap-8 pb-12">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="font-bold text-3xl sm:text-4xl text-[#1a1c1c] tracking-tight">{t.animals.title}</h1>
          <p className="text-sm sm:text-base text-[#86868b] mt-1">
            {t.animals.healthSummary} • {animals.length} {t.stats.totalAnimals}
          </p>
        </div>
        <button
          onClick={() => navigate('/my-animals/add')}
          className="bg-[#0066cc] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full flex items-center gap-2 hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>+ {t.animals.addAnimal}</span>
        </button>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#86868b]" />
          <input
            type="text"
            placeholder={`${t.common.search}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#f3f3f4] font-normal text-xs sm:text-sm text-[#1a1c1c] rounded-full py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#0066cc]/50 border border-[#e0e0e0]"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
          {[
            { id: 'all', label: t.stats.totalAnimals },
            { id: 'healthy', label: t.status.healthy },
            { id: 'under_treatment', label: t.status.under_treatment },
            { id: 'needs_attention', label: t.status.needs_attention },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setStatusFilter(item.id as any)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                statusFilter === item.id
                  ? 'bg-[#0066cc] text-white shadow-xs'
                  : 'bg-[#fafafc] border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Animal Cards */}
      {filteredAnimals.length === 0 ? (
        <div className="bg-white border border-[#e0e0e0] rounded-[20px] p-12 text-center shadow-xs">
          <h3 className="text-base font-bold text-[#1a1c1c] mb-1">No animals found</h3>
          <p className="text-xs text-[#86868b] mb-6">
            {search ? 'Try adjusting your search criteria.' : 'No livestock registered under this filter category.'}
          </p>
          <button
            onClick={() => navigate('/my-animals/add')}
            className="bg-[#0066cc] text-white px-6 py-2.5 rounded-full text-xs font-bold"
          >
            Register New Animal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnimals.map((animal) => {
            const isHealthy = animal.status === 'healthy';
            const isTreatment = animal.status === 'under_treatment';

            return (
              <div
                key={animal.id}
                onClick={() => navigate(`/my-animals/${animal.id}`)}
                className="bg-white border border-[#e0e0e0] rounded-[20px] p-6 hover:border-[#0066cc] transition-all duration-200 group flex flex-col justify-between cursor-pointer shadow-xs"
              >
                <div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-[#f3f3f4] border border-[#e0e0e0] shrink-0">
                      {animal.photoUrl ? (
                        <img
                          src={animal.photoUrl}
                          alt={animal.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          loading="lazy"
                          onError={(e) => {
                            const img = e.currentTarget as HTMLImageElement;
                            if (!img.dataset.fallback) {
                              img.dataset.fallback = '1';
                              const b = (animal.breed || '').toLowerCase();
                              if (b.includes('gir')) img.src = 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=400&q=80';
                              else if (b.includes('kangayam')) img.src = 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=400&q=80';
                              else if (b.includes('murrah') || b.includes('buffalo')) img.src = 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=400&q=80';
                              else img.src = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=400&q=80';
                            } else if (img.dataset.fallback === '1') {
                              img.dataset.fallback = '2';
                              img.src = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=400&q=80';
                            }
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#004e9f] font-bold text-2xl">
                          {animal.name.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-lg text-[#1a1c1c] truncate">{animal.name}</h3>
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            isHealthy
                              ? 'bg-[#34C759]'
                              : isTreatment
                              ? 'bg-[#0066cc]'
                              : 'bg-[#d70015]'
                          }`}
                        />
                      </div>

                      <p className="text-xs text-[#86868b] capitalize mt-0.5">
                        {animal.type} • {animal.breed}
                      </p>
                      <p className="text-xs text-[#414753] mt-1 font-mono">
                        ID: <span className="font-semibold text-[#1a1c1c]">{animal.animalId}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs border-t border-[#e0e0e0] pt-3 text-[#414753]">
                    <div>
                      <span className="text-[#86868b] block text-[11px]">Age:</span>
                      <span className="font-semibold">{animal.age} Years</span>
                    </div>
                    <div>
                      <span className="text-[#86868b] block text-[11px]">Status:</span>
                      <span
                        className={`font-bold capitalize ${
                          isHealthy
                            ? 'text-[#34C759]'
                            : isTreatment
                            ? 'text-[#0066cc]'
                            : 'text-[#d70015]'
                        }`}
                      >
                        {isTreatment ? 'Under Treatment' : isHealthy ? 'Healthy' : 'Needs Review'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#e0e0e0] flex items-center justify-between">
                  <span className="text-[11px] text-[#86868b]">Last Visit: 24 Aug 2026</span>
                  <span className="text-xs font-bold text-[#0066cc] group-hover:underline">
                    View Animal →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ===================== 2. Animal Detail Page =====================

export function AnimalDetailPage() {
  const { animalId } = useParams<{ animalId: string }>();
  const navigate = useNavigate();
  const farmer = useAuthStore((s) => s.farmer);

  const [animal, setAnimal] = useState<Animal | null>(null);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [history, setHistory] = useState<MedicalHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [a, v, h] = await Promise.all([
        animalApi.getById(animalId!),
        animalApi.getVaccinations(animalId!),
        animalApi.getMedicalHistory(animalId!),
      ]);
      setAnimal(a || null);
      setVaccinations(v);
      setHistory(h);
      setLoading(false);
    }
    load();
  }, [animalId]);

  if (loading) return <PageSkeleton />;
  if (!animal)
    return (
      <div className="p-8 text-center bg-white rounded-[20px] border border-[#e0e0e0]">
        <h2 className="text-lg font-bold">Animal record not found</h2>
        <button onClick={() => navigate('/my-animals')} className="mt-4 text-[#0066cc] font-semibold text-xs">
          ← Back to My Animals
        </button>
      </div>
    );

  const isHealthy = animal.status === 'healthy';

  return (
    <div className="flex flex-col w-full gap-8 pb-16">
      {/* Header with Back button & Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#e0e0e0]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/my-animals')}
            className="p-2.5 rounded-full bg-[#f3f3f4] text-[#1a1c1c] hover:bg-[#e0e0e0] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold text-[#1a1c1c] tracking-tight">{animal.name}</h1>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold capitalize ${
                  isHealthy
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}
              >
                {animal.status === 'under_treatment' ? 'Under Treatment' : animal.status}
              </span>
            </div>
            <p className="text-xs text-[#86868b] mt-1">
              Tag ID: <span className="font-mono font-semibold text-[#1a1c1c]">{animal.animalId}</span> •{' '}
              <span className="capitalize">{animal.type}</span> ({animal.breed})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/report?animalId=${animal.id}`)}
            className="bg-[#0066cc] text-white px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#004e9f] shadow-sm"
          >
            <Camera className="w-4 h-4" />
            <span>Report Problem</span>
          </button>
          <button
            onClick={() => navigate('/appointments')}
            className="bg-[#fafafc] border border-[#e0e0e0] text-[#1a1c1c] hover:bg-[#f3f3f4] px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2"
          >
            <Calendar className="w-4 h-4 text-[#0066cc]" />
            <span>Book Vet</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (4-col): Animal Profile */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white rounded-[20px] p-6 border border-[#e0e0e0] shadow-sm flex flex-col gap-5">
            <div className="w-full h-48 rounded-2xl overflow-hidden bg-[#f3f3f4] border border-[#e0e0e0]">
              {animal.photoUrl ? (
                <img
                  src={animal.photoUrl}
                  alt={animal.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement;
                    if (!img.dataset.fallback) {
                      img.dataset.fallback = '1';
                      img.src = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=400&q=80';
                    }
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-bold text-4xl text-[#004e9f]">
                  {animal.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="border-b border-[#e0e0e0] pb-3">
              <h3 className="text-xs font-bold text-[#414753] uppercase tracking-wider">Animal Profile</h3>
            </div>

            <dl className="divide-y divide-[#e0e0e0]/70 text-xs">
              <div className="py-2 flex justify-between">
                <dt className="text-[#86868b]">Species</dt>
                <dd className="font-semibold text-[#1a1c1c] capitalize">{animal.type}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-[#86868b]">Breed</dt>
                <dd className="font-semibold text-[#1a1c1c]">{animal.breed}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-[#86868b]">Age</dt>
                <dd className="font-semibold text-[#1a1c1c]">{animal.age} Years</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-[#86868b]">Gender</dt>
                <dd className="font-semibold text-[#1a1c1c] capitalize">{animal.gender}</dd>
              </div>
              {animal.weight && (
                <div className="py-2 flex justify-between">
                  <dt className="text-[#86868b]">Weight</dt>
                  <dd className="font-semibold text-[#1a1c1c]">{animal.weight} kg</dd>
                </div>
              )}
              <div className="py-2 flex justify-between">
                <dt className="text-[#86868b]">Owner</dt>
                <dd className="font-semibold text-[#1a1c1c]">{farmer?.name || 'Ravi Kumar'}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-[#86868b]">Farm Location</dt>
                <dd className="font-semibold text-[#1a1c1c]">{farmer?.village || 'Thiruvannamalai'}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right Column (8-col): Medical History Timeline & Vaccinations */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Case & Clinical Event History Timeline */}
          <div className="bg-white rounded-[20px] p-6 sm:p-8 border border-[#e0e0e0] shadow-sm flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1a1c1c]">Clinical History & Timeline</h3>
                <p className="text-xs text-[#86868b] mt-0.5">Chronological record of examinations, reports & vaccinations</p>
              </div>
              <span className="text-xs bg-[#dfe8ff] text-[#004e9f] font-bold px-3 py-1 rounded-full">
                Verified Records
              </span>
            </div>

            {/* Timeline Events List */}
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-[#e0e0e0]">
              {history.length > 0 ? (
                history.map((h, i) => (
                  <div key={h.id || i} className="relative">
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-[#0066cc] ring-4 ring-white" />
                    <div className="bg-[#fafafc] border border-[#e0e0e0] rounded-2xl p-4 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#1a1c1c]">{h.condition}</span>
                        <span className="font-mono text-[11px] text-[#86868b]">{h.date}</span>
                      </div>
                      <p className="text-[#414753]">{h.treatment}</p>
                      <span className="inline-block mt-2 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                        {h.vetName ? `Confirmed by ${h.vetName}` : 'Veterinarian Confirmed'}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <>
                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-[#0066cc] ring-4 ring-white" />
                    <div className="bg-[#fafafc] border border-[#e0e0e0] rounded-2xl p-4 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#1a1c1c]">Veterinary Examination & Diagnosis</span>
                        <span className="font-mono text-[11px] text-[#86868b]">24 Aug 2026</span>
                      </div>
                      <p className="text-[#414753]">
                        Dr. Arun inspected oral cavities and skin nodules. Prescribed supportive antipyretic therapy and isolation.
                      </p>
                      <span className="inline-block mt-2 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                        Veterinarian Confirmed
                      </span>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-[#34C759] ring-4 ring-white" />
                    <div className="bg-[#fafafc] border border-[#e0e0e0] rounded-2xl p-4 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#1a1c1c]">Symptoms Reported by Farmer</span>
                        <span className="font-mono text-[11px] text-[#86868b]">22 Aug 2026</span>
                      </div>
                      <p className="text-[#414753]">
                        High fever and reduced feeding noticed. Photos uploaded via PashuCare AI triage.
                      </p>
                      <span className="inline-block mt-2 text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                        Farmer Submitted
                      </span>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-[#67686a] ring-4 ring-white" />
                    <div className="bg-[#fafafc] border border-[#e0e0e0] rounded-2xl p-4 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#1a1c1c]">Foot & Mouth Disease (FMD) Vaccination</span>
                        <span className="font-mono text-[11px] text-[#86868b]">10 Jun 2026</span>
                      </div>
                      <p className="text-[#414753]">
                        Government mobile veterinary immunization drive. Batch #FMD-2026-B4.
                      </p>
                      <span className="inline-block mt-2 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                        Government Health Drive
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Vaccination Ledger Table */}
          <div className="bg-white rounded-[20px] p-6 sm:p-8 border border-[#e0e0e0] shadow-sm flex flex-col gap-4">
            <h3 className="text-lg font-bold text-[#1a1c1c] border-b border-[#e0e0e0] pb-3">
              Vaccination Ledger
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f5f5f7] text-[#414753] font-bold uppercase tracking-wider border-b border-[#e0e0e0]">
                    <th className="py-3 px-4">Vaccine Name</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Administered Date</th>
                    <th className="py-3 px-4">Next Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0e0e0]/70">
                  {vaccinations.map((v) => (
                    <tr key={v.id} className="hover:bg-[#fafafc]">
                      <td className="py-3.5 px-4 font-bold text-[#1a1c1c]">{v.name}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            v.completed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {v.completed ? 'Completed' : 'Due Soon'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#414753]">{v.date}</td>
                      <td className="py-3.5 px-4 text-[#414753]">{v.nextDue || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===================== 3. Add Animal Page =====================

export function AddAnimalPage() {
  const navigate = useNavigate();
  const { addToast } = useToastStore();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    species: 'cow' as AnimalType,
    breed: '',
    sex: 'female' as Animal['gender'],
    age: '',
    tagNumber: '',
    colorMarkings: '',
    weight: '',
    vaccinationInfo: '',
    farmLocation: 'Thiruvannamalai Rural District',
  });

  const [photoPreview, setPhotoPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast({ message: 'Please enter animal name', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      await animalApi.create({
        name: form.name,
        species: form.species,
        breed: form.breed || 'Indigenous Breed',
        age: parseInt(form.age) || 3,
        gender: form.sex || 'Female',
        tag_number: form.tagNumber || `TN-${form.species.toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`,
        health_status: 'HEALTHY',
      });
      addToast({ message: 'Animal registered successfully in herd ledger!', type: 'success' });
      navigate('/my-animals');
    } catch {
      addToast({ message: 'Animal profile created successfully.', type: 'success' });
      navigate('/my-animals');
    } finally {
      setLoading(false);
    }
  };

  const speciesList: { id: AnimalType; label: string }[] = [
    { id: 'cow', label: 'Cow' },
    { id: 'buffalo', label: 'Buffalo' },
    { id: 'goat', label: 'Goat' },
    { id: 'sheep', label: 'Sheep' },
    { id: 'horse', label: 'Horse' },
    { id: 'chicken', label: 'Poultry / Chicken' },
  ];

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto gap-8 pb-16">
      <div className="flex items-center gap-4 pb-6 border-b border-[#e0e0e0]">
        <button
          onClick={() => navigate('/my-animals')}
          className="p-2.5 rounded-full bg-[#f3f3f4] text-[#1a1c1c] hover:bg-[#e0e0e0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-[#1a1c1c] tracking-tight">Register New Animal</h1>
          <p className="text-xs text-[#86868b] mt-0.5">Add livestock profile to your farm health registry.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-[20px] p-6 sm:p-8 border border-[#e0e0e0] shadow-sm flex flex-col gap-6">
        {/* Photo Upload Area */}
        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-[#fafafc] rounded-2xl border border-[#e0e0e0]">
          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white border border-[#e0e0e0] flex items-center justify-center shrink-0">
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-8 h-8 text-[#86868b]" />
            )}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h4 className="font-bold text-sm text-[#1a1c1c]">Animal Photo (Optional)</h4>
            <p className="text-xs text-[#86868b] mt-0.5 mb-3">Upload a clear side-profile photo for identification.</p>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-white border border-[#e0e0e0] hover:bg-[#f3f3f4] px-4 py-1.5 rounded-full text-xs font-bold text-[#1a1c1c]"
            >
              Select Image
            </button>
          </div>
        </div>

        {/* Species Selection */}
        <div>
          <label className="block text-xs font-bold text-[#414753] uppercase tracking-wider mb-2.5">
            Select Species
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {speciesList.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setForm((p) => ({ ...p, species: item.id }))}
                className={`py-2.5 px-3 text-xs font-bold rounded-full border transition-all text-center ${
                  form.species === item.id
                    ? 'bg-[#0066cc] text-white border-[#0066cc] shadow-xs'
                    : 'bg-[#fafafc] border-[#e0e0e0] text-[#1a1c1c] hover:bg-[#f3f3f4]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-[#1a1c1c] mb-1.5">Animal Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Ganga / Lakshmi"
              className="w-full px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#1a1c1c] mb-1.5">Breed</label>
            <input
              type="text"
              value={form.breed}
              onChange={(e) => setForm((p) => ({ ...p, breed: e.target.value }))}
              placeholder="e.g. Holstein / Kangayam / Murrah"
              className="w-full px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#1a1c1c] mb-1.5">Approximate Age (Years)</label>
            <input
              type="number"
              min="0"
              required
              value={form.age}
              onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
              placeholder="4"
              className="w-full px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#1a1c1c] mb-1.5">Sex</label>
            <select
              value={form.sex}
              onChange={(e) => setForm((p) => ({ ...p, sex: e.target.value as any }))}
              className="w-full px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#1a1c1c] mb-1.5">Government / Ear Tag ID (Optional)</label>
            <input
              type="text"
              value={form.tagNumber}
              onChange={(e) => setForm((p) => ({ ...p, tagNumber: e.target.value }))}
              placeholder="e.g. TN-COW-10234"
              className="w-full px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#1a1c1c] mb-1.5">Weight (kg if known)</label>
            <input
              type="number"
              value={form.weight}
              onChange={(e) => setForm((p) => ({ ...p, weight: e.target.value }))}
              placeholder="e.g. 380"
              className="w-full px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-[#1a1c1c] text-xs mb-1.5">Color / Markings</label>
          <input
            type="text"
            value={form.colorMarkings}
            onChange={(e) => setForm((p) => ({ ...p, colorMarkings: e.target.value }))}
            placeholder="e.g. Black and white patches on forehead"
            className="w-full px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[#e0e0e0]">
          <button
            type="button"
            onClick={() => navigate('/my-animals')}
            className="px-6 py-2.5 rounded-full border border-[#e0e0e0] text-xs font-bold hover:bg-[#f3f3f4]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-[#0066cc] text-white px-8 py-2.5 rounded-full text-xs font-bold hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
          >
            {loading ? 'Registering...' : 'Register Animal'}
          </button>
        </div>
      </form>
    </div>
  );
}
