// ==============================================================================
// VetSentinel — Central Login & Portal Gateway
// Authoritative Government Healthcare Authentication & Role-Based Routing
// ==============================================================================

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Stethoscope,
  User,
  Landmark,
  Lock,
  Eye,
  EyeOff,
  Globe,
  ChevronDown,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  Zap,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useTranslation, languageNames, availableLanguages } from '../i18n';
import { useAuthStore, useToastStore } from '../stores';
import { authApi } from '../services/api';
import type { Language } from '../types';

export function LoginPage() {
  const { language, setLanguage } = useTranslation();
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const addToast = useToastStore((s) => s.addToast);

  // Default to FARMER since this is the Farmer Portal (frontend/)
  const [selectedRole, setSelectedRole] = useState<'VET' | 'FARMER' | 'GOVERNMENT'>('FARMER');
  const [identifier, setIdentifier] = useState('9876543210');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  // Role configuration mapping
  const roleConfig = {
    VET: {
      badge: 'AUTHORIZED CLINICAL ACCESS',
      subtitle: 'Access your veterinary workspace and clinical cases securely.',
      demoIdentifier: '9876543211',
      displayIdentifier: 'vet.amravati@livestock.gov.in',
      name: 'Dr. Arun Kumar',
      portalUrl: 'http://localhost:5174',
    },
    FARMER: {
      badge: 'AUTHORIZED LIVESTOCK PRODUCER ACCESS',
      subtitle: 'Manage your animal health records, telemetry, and veterinary consultations.',
      demoIdentifier: '9876543210',
      displayIdentifier: '9876543210',
      name: 'Ravi Kumar',
      portalUrl: 'http://localhost:5173',
    },
    GOVERNMENT: {
      badge: 'AUTHORIZED STATE SURVEILLANCE ACCESS',
      subtitle: 'Official disease surveillance, containment zoning, and epidemic monitoring.',
      demoIdentifier: '9876543212',
      displayIdentifier: 'dahd.director@livestock.gov.in',
      name: 'Director S. Sundaram',
      portalUrl: 'http://localhost:5175',
    },
  };

  const handleRoleChange = (role: 'VET' | 'FARMER' | 'GOVERNMENT') => {
    setSelectedRole(role);
    setErrorMsg(null);
    if (role === 'VET') {
      setIdentifier('vet.amravati@livestock.gov.in');
      setPassword('password123');
    } else if (role === 'FARMER') {
      setIdentifier('9876543210');
      setPassword('password123');
    } else if (role === 'GOVERNMENT') {
      setIdentifier('dahd.director@livestock.gov.in');
      setPassword('password123');
    }
  };

  const handleQuickFill = (role: 'VET' | 'FARMER' | 'GOVERNMENT') => {
    setSelectedRole(role);
    setErrorMsg(null);
    if (role === 'VET') {
      setIdentifier('9876543211');
      setPassword('password123');
    } else if (role === 'FARMER') {
      setIdentifier('9876543210');
      setPassword('password123');
    } else if (role === 'GOVERNMENT') {
      setIdentifier('9876543212');
      setPassword('password123');
    }
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    // Map display emails to backend demo credentials if needed
    let lookupId = identifier.trim();
    if (lookupId === 'vet.amravati@livestock.gov.in') lookupId = '9876543211';
    if (lookupId === 'dahd.director@livestock.gov.in') lookupId = '9876543212';

    try {
      const res = await authApi.login(lookupId, password);
      
      // Store session state
      login(res.token, res.farmer, res.role || selectedRole);
      addToast({
        message: `Welcome, ${res.farmer?.name || 'Officer'}! Redirecting to authorized portal...`,
        type: 'success',
      });

      // Role-Based Central Redirection verified by Backend JWT
      const backendRole = res.role || selectedRole;
      if (backendRole === 'VET') {
        window.location.href = 'http://localhost:5174';
      } else if (backendRole === 'GOVERNMENT') {
        window.location.href = 'http://localhost:5175';
      } else {
        window.location.href = '/dashboard';
      }
    } catch (err: any) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        setErrorMsg('Backend service unavailable at http://localhost:8001. Please verify FastAPI is running.');
      } else if (err.response?.status === 401) {
        setErrorMsg('Invalid credentials. Please verify your phone/email and password.');
      } else if (err.response?.status === 403) {
        setErrorMsg('Account unauthorized for this clinical role.');
      } else {
        setErrorMsg(err.response?.data?.detail || 'Authentication failed. Please check credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col font-sans selection:bg-slate-900 selection:text-white">
      {/* Top Navigation Bar */}
      <header className="w-full bg-white border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between shadow-xs">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors py-1 px-2 -ml-2 rounded-lg hover:bg-slate-100"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Portal</span>
        </button>

        {/* Language Selector Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setLangDropdownOpen(!langDropdownOpen)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3.5 py-1.5 rounded-full transition-all"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>Language</span>
            <span className="font-bold text-slate-900">{languageNames[language]}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {langDropdownOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setLangDropdownOpen(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                {availableLanguages.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      setLanguage(lang as Language);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors flex items-center justify-between ${
                      language === lang ? 'bg-slate-100 font-bold text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{languageNames[lang as Language]}</span>
                    {language === lang && <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-[500px] bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col gap-6">
          {/* Header Section */}
          <div className="space-y-1.5 text-left">
            <span className="inline-block text-[11px] font-extrabold text-[#15803d] tracking-wider uppercase">
              {roleConfig[selectedRole].badge}
            </span>
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#0f172a] tracking-tight">
              Sign in to Platform
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-normal leading-relaxed">
              {roleConfig[selectedRole].subtitle}
            </p>
          </div>

          {/* Role Selection Tabs */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-900">
              Select your role
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {/* Role 1: Veterinary Doctor */}
              <button
                type="button"
                onClick={() => handleRoleChange('VET')}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-center transition-all cursor-pointer ${
                  selectedRole === 'VET'
                    ? 'border-2 border-[#0f172a] bg-slate-50/50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/30'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${selectedRole === 'VET' ? 'text-[#0f172a]' : 'text-slate-500'}`}>
                  <Stethoscope className="w-5 h-5" />
                </div>
                <span className={`text-[11px] leading-tight ${selectedRole === 'VET' ? 'font-bold text-[#0f172a]' : 'font-medium text-slate-600'}`}>
                  Veterinary Doctor
                </span>
              </button>

              {/* Role 2: Farmer / Producer */}
              <button
                type="button"
                onClick={() => handleRoleChange('FARMER')}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-center transition-all cursor-pointer ${
                  selectedRole === 'FARMER'
                    ? 'border-2 border-[#0f172a] bg-slate-50/50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/30'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${selectedRole === 'FARMER' ? 'text-[#0f172a]' : 'text-slate-500'}`}>
                  <User className="w-5 h-5" />
                </div>
                <span className={`text-[11px] leading-tight ${selectedRole === 'FARMER' ? 'font-bold text-[#0f172a]' : 'font-medium text-slate-600'}`}>
                  Farmer / Producer
                </span>
              </button>

              {/* Role 3: Health Officer (Govt) */}
              <button
                type="button"
                onClick={() => handleRoleChange('GOVERNMENT')}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-center transition-all cursor-pointer ${
                  selectedRole === 'GOVERNMENT'
                    ? 'border-2 border-[#0f172a] bg-slate-50/50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/30'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${selectedRole === 'GOVERNMENT' ? 'text-[#0f172a]' : 'text-slate-500'}`}>
                  <Landmark className="w-5 h-5" />
                </div>
                <span className={`text-[11px] leading-tight ${selectedRole === 'GOVERNMENT' ? 'font-bold text-[#0f172a]' : 'font-medium text-slate-600'}`}>
                  Health Officer
                </span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Error Message */}
            {errorMsg && (
              <div className="p-3 bg-red-50/80 border border-red-200 text-red-700 rounded-xl text-xs font-semibold flex items-start gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Identifier Input */}
            <div className="space-y-1.5">
              <label htmlFor="identifier" className="block text-xs font-bold text-slate-800">
                Email / Professional ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="vet.amravati@livestock.gov.in"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/60 hover:bg-slate-50 focus:bg-white text-xs text-slate-900 rounded-xl border border-slate-200 focus:border-[#0f172a] focus:ring-1 focus:ring-[#0f172a] focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-bold text-slate-800">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your security password"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50/60 hover:bg-slate-50 focus:bg-white text-xs text-slate-900 rounded-xl border border-slate-200 focus:border-[#0f172a] focus:ring-1 focus:ring-[#0f172a] focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* DEMO QUICK FILL BOX */}
            <div className="border border-dashed border-amber-300/80 bg-amber-50/40 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-amber-800 tracking-wider flex items-center gap-1 uppercase">
                  <Zap className="w-3 h-3 text-amber-600 fill-amber-600" />
                  DEMO QUICK FILL
                </span>
                <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase">
                  CLICK TO AUTO-POPULATE
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill('VET')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    selectedRole === 'VET'
                      ? 'bg-white border-slate-300 text-slate-900 shadow-2xs font-bold'
                      : 'bg-white/60 border-amber-200/80 text-slate-700 hover:bg-white'
                  }`}
                >
                  <span>👨‍⚕️</span>
                  <span>Duty Vet</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickFill('FARMER')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    selectedRole === 'FARMER'
                      ? 'bg-white border-slate-300 text-slate-900 shadow-2xs font-bold'
                      : 'bg-white/60 border-amber-200/80 text-slate-700 hover:bg-white'
                  }`}
                >
                  <span>🧑‍🌾</span>
                  <span>Farmer</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickFill('GOVERNMENT')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    selectedRole === 'GOVERNMENT'
                      ? 'bg-white border-slate-300 text-slate-900 shadow-2xs font-bold'
                      : 'bg-white/60 border-amber-200/80 text-slate-700 hover:bg-white'
                  }`}
                >
                  <span>🏛️</span>
                  <span>Officer</span>
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900 accent-slate-900"
                />
                <span className="text-xs text-slate-600 font-medium">Remember this device</span>
              </label>

              <button
                type="button"
                onClick={() => addToast({ message: 'Demo mode: Default password is password123', type: 'info' })}
                className="text-xs font-bold text-slate-900 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#0b1736] hover:bg-[#152347] active:bg-[#070f24] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign in securely</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Official Security Box */}
          <div className="p-3 bg-emerald-50/60 border border-emerald-200/80 rounded-xl flex items-start gap-2.5 text-[#166534]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed font-medium">
              Official Government Digital Infrastructure. Session activity is audited under National Veterinary Healthcare Security Guidelines.
            </p>
          </div>

          {/* Registration link for farmers */}
          <div className="text-center pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              New farmer producer?{' '}
              <Link to="/register" className="font-bold text-slate-900 hover:underline">
                Create new livestock account
              </Link>
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-4 px-6 border-t border-slate-200/80 bg-white text-center text-[11px] text-slate-500 font-medium flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span>© 2026 Government of India • Livestock Health</span>
        <span className="hidden sm:inline">•</span>
        <button type="button" onClick={() => addToast({ message: 'Privacy policy strictly complies with DPDP Act 2023.', type: 'info' })} className="hover:text-slate-800 transition-colors">Privacy</button>
        <button type="button" onClick={() => addToast({ message: 'Screen reader & multilingual accessibility enabled.', type: 'info' })} className="hover:text-slate-800 transition-colors">Accessibility</button>
        <button type="button" onClick={() => addToast({ message: 'Helpline: 1800-425-0012 (24x7 Animal Health Helpline)', type: 'info' })} className="hover:text-slate-800 transition-colors">Help</button>
      </footer>
    </div>
  );
}

// ===================== Register Page =====================

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const loginStore = useAuthStore((s) => s.login);
  const addToast = useToastStore((s) => s.addToast);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    village: 'Thiruvannamalai',
    district: 'Thiruvannamalai',
    state: 'Tamil Nadu',
    language: 'en',
  });

  const updateField = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.register({
        name: form.name,
        phone: form.phone,
        email: form.email || undefined,
        password: form.password,
        village: form.village,
        district: form.district,
        state: form.state,
        language: form.language,
      });
      loginStore(res.token, res.farmer, 'FARMER');
      addToast({ message: 'Livestock account registered successfully', type: 'success' });
      navigate('/dashboard');
    } catch {
      addToast({ message: t.common.somethingWrong, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col font-sans">
      <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="text-xs font-semibold text-slate-700 hover:text-slate-900 inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Central Login</span>
        </button>
        <span className="text-xs font-bold text-slate-500">VetSentinel Farmer Registration</span>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[480px] flex flex-col gap-6">
          <div className="text-center space-y-1">
            <span className="text-[11px] font-extrabold text-[#15803d] tracking-wider uppercase">
              NEW LIVESTOCK PRODUCER
            </span>
            <h1 className="text-2xl font-extrabold text-[#0f172a]">Create Farmer Account</h1>
            <p className="text-xs text-slate-500">Register on VetSentinel for AI triage and clinical appointments</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Ravi Kumar"
                className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Mobile Number</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="9876543210"
                className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="Create secure password"
                className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">Village</label>
                <input
                  type="text"
                  value={form.village}
                  onChange={(e) => updateField('village', e.target.value)}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">District</label>
                <input
                  type="text"
                  value={form.district}
                  onChange={(e) => updateField('district', e.target.value)}
                  className="w-full px-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-[#0b1736] text-white py-3 rounded-xl text-xs font-bold hover:bg-[#152347] transition-all shadow-sm mt-3 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{loading ? 'Creating Account...' : 'Complete Registration'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
