// ============================================
// PashuCare — Main Layout & Farmer Navigation
// Premium Grainy Green + Liquid Glass Edition
// ============================================

import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Beef,
  Stethoscope,
  Calendar,
  Bell,
  ShieldAlert,
  Search,
  User,
  Globe,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useTranslation, languageNames, availableLanguages } from '../i18n';
import type { Language } from '../types';
import { useAuthStore, useAccessibilityStore } from '../stores';
import { ToastContainer, NetworkStatus } from './ui';

export function MainLayout() {
  const { t, language, setLanguage } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const farmer = useAuthStore((s) => s.farmer);
  const logout = useAuthStore((s) => s.logout);
  const { textSize, highContrast, reducedMotion } = useAccessibilityStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('text-large', 'text-extra-large', 'high-contrast', 'reduced-motion');
    if (textSize === 'large') html.classList.add('text-large');
    if (textSize === 'extra-large') html.classList.add('text-extra-large');
    if (highContrast) html.classList.add('high-contrast');
    if (reducedMotion) html.classList.add('reduced-motion');
  }, [textSize, highContrast, reducedMotion]);

  const navItems = [
    { to: '/', pathName: 'home', icon: LayoutDashboard, label: t.nav.home },
    { to: '/my-animals', pathName: 'my-animals', icon: Beef, label: t.nav.animals },
    { to: '/report', pathName: 'report', icon: ShieldAlert, label: t.nav.report },
    { to: '/find-vet', pathName: 'find-vet', icon: Stethoscope, label: t.nav.findVet },
    { to: '/appointments', pathName: 'appointments', icon: Calendar, label: t.nav.appointments },
    { to: '/alerts', pathName: 'alerts', icon: Bell, label: t.nav.alerts },
  ];

  const mobileBottomNavItems = [
    { to: '/', icon: LayoutDashboard, label: t.nav.home },
    { to: '/my-animals', icon: Beef, label: t.nav.animals },
    { to: '/report', icon: ShieldAlert, label: t.nav.report, isPrimary: true },
    { to: '/find-vet', icon: Stethoscope, label: t.nav.findVet },
    { to: '/appointments', icon: Calendar, label: t.nav.appointments },
  ];

  return (
    <div className="min-h-screen grainy-green-bg text-[#1a1c1c] font-sans relative pb-20 md:pb-0 overflow-x-hidden">
      {/* ambient orbs over the grain */}
      <div className="grain-orb grain-orb--1 hidden lg:block" aria-hidden="true" />
      <div className="grain-orb grain-orb--2 hidden lg:block" aria-hidden="true" />
      <div className="grain-orb grain-orb--3 hidden lg:block" aria-hidden="true" />

      <NetworkStatus />

      {/* ===== Fixed Left Sidebar — dark forest glass ===== */}
      <aside
        className={`fixed left-0 top-0 h-full w-72 z-50 flex flex-col py-7 transition-transform duration-300 border-r
          bg-[#0b1e14]/90 backdrop-blur-[22px] border-white/10
          shadow-[4px_0_32px_rgba(0,0,0,0.22),inset_-1px_0_0_rgba(255,255,255,0.06)]
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        {/* subtle inner highlight */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.07] via-transparent to-transparent" aria-hidden="true" />
        {/* Brand */}
        <div className="relative px-7 mb-10 flex items-center justify-between gap-3">
          <NavLink to="/" className="flex items-center gap-3 text-decoration-none group">
            <img
              alt="PashuCare"
              className="h-[30px] w-auto object-contain rounded-sm"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAPTwsWRlivpOaTtHM7UX44NjgXBlmxZqd6PMTmjB-vDfu4q0wQH0xQ3xxkYDIv8LyM_4To9eRInhQiEIMND2d1MPJYds7_IHx_ciyJIOtkK3g1WieZUW1Qcg9NeZojmzIob2YA_R89IXDcyUhZM-FqtIEDquUo5sWFNl_XXypxybnEuJrGsCZW-2D1cQ4L2kGi-Nf-B1NUiZJme15j2cPcKskLVTe0HCJ0JH5eR4lrhOz3Af_xaWmt"
            />
            <span className="font-bold text-[19px] text-white tracking-tight">PashuCare</span>
          </NavLink>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden w-8 h-8 rounded-full bg-white/10 text-white/70 hover:text-white flex items-center justify-center"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="relative flex-1 px-3.5 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.to === '/'
                ? location.pathname === '/' || location.pathname === '/dashboard' || location.pathname === '/home'
                : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                data-path={item.pathName}
                onClick={() => setMobileMenuOpen(false)}
                className={`group flex items-center px-3.5 py-[11px] rounded-[12px] transition-all font-medium text-[13.5px] tracking-[-0.01em] border ${
                  isActive
                    ? 'bg-white/[0.11] text-white font-semibold border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_16px_rgba(0,0,0,0.12)]'
                    : 'text-white/62 border-transparent hover:text-white hover:bg-white/[0.07] hover:border-white/10'
                }`}
              >
                <span className={`w-8 h-8 rounded-[9px] flex items-center justify-center mr-3 transition-colors ${isActive ? 'bg-white text-[#0e2a1c]' : 'bg-white/10 text-white/80 group-hover:bg-white/15'}`}>
                  <Icon className="w-[15px] h-[15px]" />
                </span>
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="relative mx-7 my-5 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

        {/* User Footer */}
        <div className="relative px-5 flex flex-col gap-2">
          <NavLink
            to="/profile"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 p-2.5 rounded-[14px] bg-white/[0.07] border border-white/10 hover:bg-white/[0.10] transition-colors text-decoration-none backdrop-blur-md"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1a7a3b] to-[#0f4d24] flex items-center justify-center shadow-sm border border-white/15">
              <User className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-white text-[13px] font-semibold truncate leading-none">
                {farmer?.name || 'Ravi Kumar'}
              </span>
              <span className="text-white/55 text-[10px] uppercase tracking-[0.12em] font-medium mt-1">
                Premium Member
              </span>
            </div>
          </NavLink>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[12.5px] font-medium text-white/60 hover:text-white hover:bg-white/10 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.profile.logout}</span>
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-[#0a1a12]/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ===== Main Content Area ===== */}
      <div className="md:pl-72 min-h-screen flex flex-col relative z-10">
        {/* Fixed Top Header — light liquid glass */}
        <header className="sticky top-0 z-40 flex items-center justify-between px-4 sm:px-7 h-[64px] gap-4
                           bg-white/74 backdrop-blur-[18px] border-b border-white/40
                           shadow-[0_1px_0_rgba(255,255,255,0.65)_inset,0_8px_32px_rgba(16,40,24,0.08)]">
          {/* Mobile */}
          <div className="flex items-center gap-3 md:hidden shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="w-9 h-9 rounded-full bg-white border border-[#e0e0e0] text-[#1a1c1c] flex items-center justify-center hover:bg-[#fafafc] transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>
            <span className="font-bold text-[17px] tracking-tight text-[#1a1c1c]">PashuCare</span>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-[420px] hidden sm:block">
            <div className="relative flex items-center group">
              <Search className="w-4 h-4 absolute left-3.5 text-[#86868b] group-focus-within:text-[#0f5a2a] transition-colors" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/80 border border-white/60 rounded-full py-[9px] pl-10 pr-4 text-[13px] font-medium text-[#1a1c1c] focus:outline-none focus:ring-2 focus:ring-[#0f5a2a]/20 focus:border-[#0f5a2a]/20 focus:bg-white placeholder:text-[#9aa0a6] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_2px_10px_rgba(16,40,24,0.05)] transition-all"
                placeholder={`${t.common.search}...`}
              />
            </div>
          </div>

          {/* Right tools */}
          <div className="flex items-center gap-2.5 sm:gap-3 ml-auto shrink-0">
            {/* Language */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 px-3 py-[7px] rounded-full text-[12px] font-semibold tracking-wide text-[#1a1c1c] bg-white border border-[#e8e8e8] hover:bg-white shadow-sm transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-[#5f6368]" />
                <span>{language.toUpperCase()}</span>
              </button>
              {langOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setLangOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 bg-white/92 backdrop-blur-xl border border-white/60 rounded-2xl shadow-[0_16px_40px_rgba(16,40,24,0.14)] py-2 w-44 z-40 overflow-hidden">
                    {availableLanguages.map((lang) => (
                      <button
                        key={lang}
                        onClick={() => {
                          setLanguage(lang as Language);
                          setLangOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-[13px] transition-colors ${
                          language === lang
                            ? 'bg-[#e8f3ea] font-semibold text-[#0f5a2a]'
                            : 'text-[#1a1c1c] hover:bg-black/[0.04]'
                        }`}
                      >
                        {languageNames[lang as Language]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Bell */}
            <NavLink
              to="/alerts"
              className="relative w-9 h-9 rounded-full bg-white border border-[#e8e8e8] flex items-center justify-center text-[#414753] hover:text-[#0f5a2a] hover:border-[#cfe3d4] transition-colors shadow-sm"
              aria-label="Alerts"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#d70015] rounded-full ring-2 ring-white" />
            </NavLink>

            {/* Profile */}
            <NavLink
              to="/profile"
              className="flex items-center gap-2.5 pl-1.5 pr-1 py-1 rounded-full bg-white border border-[#e8e8e8] shadow-sm hover:border-[#cfe3d4] transition-colors text-decoration-none group"
            >
              <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#1a1c1c] hidden lg:block pl-2">
                {farmer?.name || 'Ravi Kumar'}
              </span>
              <span className="text-[11px] font-medium text-[#5f6368] hidden xl:block">• EN</span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0f5a2a] to-[#0b3d1c] flex items-center justify-center text-white shadow-sm">
                <User className="w-4 h-4" />
              </div>
            </NavLink>
          </div>
        </header>

        {/* Outlet container */}
        <main className="flex-1 w-full relative min-h-screen px-4 sm:px-7 py-7 sm:py-9">
          <Outlet />
        </main>
      </div>

      {/* Bottom Mobile Nav — white glass */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-[68px] bg-white/88 backdrop-blur-[18px] border-t border-white/50 z-40 flex items-center justify-around px-2 shadow-[0_-8px_32px_rgba(16,40,24,0.10)]">
        {mobileBottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.to === '/'
              ? location.pathname === '/' || location.pathname === '/dashboard' || location.pathname === '/home'
              : location.pathname.startsWith(item.to);

          if (item.isPrimary) {
            return (
              <NavLink key={item.to} to={item.to} className="flex flex-col items-center justify-center -mt-5 group">
                <div className="w-[54px] h-[54px] rounded-full bg-gradient-to-br from-[#0f7a3a] to-[#0b4d24] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(12,60,28,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] group-active:scale-[0.97] transition-transform border border-white/20">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold text-[#0f5a2a] mt-1">{item.label}</span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-colors ${
                isActive ? 'text-[#0f5a2a] font-bold bg-[#0f5a2a]/10' : 'text-[#86868b] hover:text-[#1a1c1c]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <ToastContainer />
    </div>
  );
}
