import React, { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, Mail, ArrowRight, Building2, Stethoscope, Tractor } from 'lucide-react';

const portalOptions = {
  farmer: {
    label: 'Farmer Portal',
    shortLabel: 'Farmer',
    icon: Tractor,
    fieldLabel: 'Mobile / Email Address:',
    demoLabel: 'Demo Farmer Credentials:',
    email: 'ramesh.patil@example.com',
    password: 'Farmer@123',
    loginLabel: 'SECURE FARMER LOGIN',
  },
  government: {
    label: 'Government Portal',
    shortLabel: 'Government',
    icon: Building2,
    fieldLabel: 'Official ID / Email Address:',
    demoLabel: 'Demo Government Credentials:',
    email: 'district.officer@vethealth.gov.in',
    password: 'GovtSentinel@123',
    loginLabel: 'SECURE GOVERNMENT LOGIN',
  },
  veterinarian: {
    label: 'Veterinarian Portal',
    shortLabel: 'Veterinarian',
    icon: Stethoscope,
    fieldLabel: 'Vet ID / Email Address:',
    demoLabel: 'Demo Veterinarian Credentials:',
    email: 'arun.kumar@vethealth.gov.in',
    password: 'VetSentinel@123',
    loginLabel: 'SECURE VET LOGIN',
  },
};

export const LoginPage = ({ onLoginSuccess, isTransitioning = false }) => {
  const [activePortal, setActivePortal] = useState('farmer');
  const [email, setEmail] = useState(portalOptions.farmer.email);
  const [password, setPassword] = useState(portalOptions.farmer.password);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loginAudioRef = useRef(null);
  const { login } = useAuth();
  const portal = portalOptions[activePortal];

  const handlePortalChange = (portalKey) => {
    setActivePortal(portalKey);
    setEmail(portalOptions[portalKey].email);
    setPassword(portalOptions[portalKey].password);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    if (!loginAudioRef.current) {
      loginAudioRef.current = new Audio('/sounds/login.mp3');
      loginAudioRef.current.volume = 0.45;
    }
    loginAudioRef.current.currentTime = 0;
    loginAudioRef.current.play().catch(() => {});
    login(email, password);
    if (onLoginSuccess) onLoginSuccess();
  };

  return (
    <div className={`login-screen min-h-screen bg-emerald-50 flex items-center justify-center p-4 relative overflow-hidden ${isTransitioning ? 'login-screen--transitioning' : ''}`}>
      {/* Background Graphic Accents */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-emerald-200/50 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-teal-200/50 rounded-full blur-3xl" />

      <div className="login-panel max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-visible relative z-10 border border-emerald-200">
        {/* Top Branding Section */}
        <div className="bg-white p-8 text-center text-slate-900 relative border-b border-emerald-100">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-inner">
            <Shield className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black tracking-tight">VetSentinel</h1>
          <p className="text-xs text-emerald-700 font-medium mt-1">
            Veterinary Disease Surveillance &amp; Response
          </p>
          <div className="mt-3 inline-block bg-emerald-50 px-3 py-1 rounded-full text-[10px] font-bold text-emerald-800 border border-emerald-200 uppercase tracking-wider">
            {portal.label}
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Choose portal">
            {Object.entries(portalOptions).map(([portalKey, option]) => {
              const Icon = option.icon;
              const isActive = activePortal === portalKey;
              return (
                <button
                  key={portalKey}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handlePortalChange(portalKey)}
                  className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[10px] font-bold transition-colors ${isActive ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="truncate">{option.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{portal.fieldLabel}</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 text-xs text-slate-900 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Password:</label>
              <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Password reset link sent to government email.'); }} className="text-[11px] text-emerald-700 hover:underline font-semibold">
                Forgot Password?
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 text-xs text-slate-900 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick Preset Demo Login Credentials */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-[11px] text-emerald-900">
            <div className="font-bold mb-1">{portal.demoLabel}</div>
            <div>ID / Email: <strong>{portal.email}</strong></div>
            <div>Password: <strong>{portal.password}</strong></div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`login-submit w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-95 ${isSubmitting ? 'login-submit--loading' : ''}`}
          >
            <span>{isSubmitting ? 'CONNECTING TO SURVEILLANCE' : portal.loginLabel}</span>
            {isSubmitting ? <span className="login-submit__loader" aria-hidden="true" /> : <ArrowRight className="w-4 h-4 text-emerald-400" />}
          </button>

          <p className="text-[10px] text-center text-slate-400 mt-4">
            Protected by State Animal Husbandry Department Encryption & Multi-Factor Auth.
          </p>
        </form>
      </div>

      {isTransitioning && (
        <div className="water-transition" aria-label="Activating secure workspace" role="status">
          <span className="water-transition__droplet" aria-hidden="true" />
          <span className="water-transition__ripple" aria-hidden="true" />
        </div>
      )}
    </div>
  );
};
