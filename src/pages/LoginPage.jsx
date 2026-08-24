import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, Mail, ArrowRight, Stethoscope } from 'lucide-react';

export const LoginPage = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('arun.kumar@vethealth.gov.in');
  const [password, setPassword] = useState('VetSentinel@123');
  const { login } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email, password);
    if (onLoginSuccess) onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-[#012d1d] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Graphic Accents */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-emerald-700/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl" />

      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden relative z-10 border border-emerald-900/30">
        {/* Top Branding Section */}
        <div className="bg-[#1b4332] p-8 text-center text-white relative">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shadow-inner">
            <Shield className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black tracking-tight">VetSentinel</h1>
          <p className="text-xs text-emerald-300 font-medium mt-1">
            Veterinary Disease Surveillance &amp; Response
          </p>
          <div className="mt-3 inline-block bg-emerald-950/80 px-3 py-1 rounded-full text-[10px] font-bold text-emerald-200 border border-emerald-700/50 uppercase tracking-wider">
            Authorized Veterinarian Portal
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Vet ID / Email Address:</label>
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
            <div className="font-bold mb-1">Demo Veterinarian Credentials:</div>
            <div>Vet ID: <strong>arun.kumar@vethealth.gov.in</strong></div>
            <div>Password: <strong>VetSentinel@123</strong></div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#012d1d] hover:bg-[#1b4332] text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-95"
          >
            <span>SECURE VET LOGIN</span>
            <ArrowRight className="w-4 h-4 text-emerald-400" />
          </button>

          <p className="text-[10px] text-center text-slate-400 mt-4">
            Protected by State Animal Husbandry Department Encryption & Multi-Factor Auth.
          </p>
        </form>
      </div>
    </div>
  );
};
