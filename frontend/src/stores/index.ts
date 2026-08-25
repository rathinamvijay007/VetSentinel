// ============================================
// PashuCare — Zustand Stores
// ============================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  FarmerProfile,
  AccessibilitySettings,
  TextSize,
  ReportWizardState,
  GeoLocation,
} from '../types';

// --- Auth Store ---

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  role: 'FARMER' | 'VET' | 'GOVERNMENT' | null;
  farmer: FarmerProfile | null;
  login: (token: string, farmer: FarmerProfile, role?: 'FARMER' | 'VET' | 'GOVERNMENT') => void;
  logout: () => void;
  updateProfile: (farmer: Partial<FarmerProfile>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      token: null,
      role: null,
      farmer: null,
      login: (token, farmer, role = 'FARMER') => set({ isAuthenticated: true, token, farmer, role }),
      logout: () => set({ isAuthenticated: false, token: null, role: null, farmer: null }),
      updateProfile: (updates) =>
        set((state) => ({
          farmer: state.farmer ? { ...state.farmer, ...updates } : null,
        })),
    }),
    { name: 'pashucare_auth' }
  )
);

// --- Accessibility Store ---

interface AccessibilityState extends AccessibilitySettings {
  setTextSize: (size: TextSize) => void;
  toggleVoiceAssistance: () => void;
  toggleHighContrast: () => void;
  toggleReducedMotion: () => void;
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set) => ({
      textSize: 'normal',
      voiceAssistance: false,
      highContrast: false,
      reducedMotion: false,
      setTextSize: (size) => set({ textSize: size }),
      toggleVoiceAssistance: () => set((s) => ({ voiceAssistance: !s.voiceAssistance })),
      toggleHighContrast: () => set((s) => ({ highContrast: !s.highContrast })),
      toggleReducedMotion: () => set((s) => ({ reducedMotion: !s.reducedMotion })),
    }),
    { name: 'pashucare_accessibility' }
  )
);

// --- Network Store ---

interface NetworkState {
  isOnline: boolean;
  setOnline: (status: boolean) => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  setOnline: (status) => set({ isOnline: status }),
}));

// --- Report Wizard Store ---

interface ReportState extends ReportWizardState {
  setStep: (step: number) => void;
  setAnimal: (animalId: string) => void;
  toggleSymptom: (symptomId: string) => void;
  addPhoto: (url: string) => void;
  removePhoto: (index: number) => void;
  setVoice: (url: string | null, transcript: string | null) => void;
  setLocation: (location: GeoLocation | null) => void;
  setDescription: (desc: string) => void;
  setSubmitting: (val: boolean) => void;
  reset: () => void;
}

const initialReportState: ReportWizardState = {
  currentStep: 0,
  selectedAnimalId: null,
  selectedSymptoms: [],
  photos: [],
  voiceRecordingUrl: null,
  voiceTranscript: null,
  location: null,
  description: '',
  isSubmitting: false,
};

export const useReportStore = create<ReportState>()(
  persist(
    (set) => ({
      ...initialReportState,
      setStep: (step) => set({ currentStep: step }),
      setAnimal: (animalId) => set({ selectedAnimalId: animalId }),
      toggleSymptom: (symptomId) =>
        set((state) => ({
          selectedSymptoms: state.selectedSymptoms.includes(symptomId)
            ? state.selectedSymptoms.filter((s) => s !== symptomId)
            : [...state.selectedSymptoms, symptomId],
        })),
      addPhoto: (url) => set((state) => ({ photos: [...state.photos, url] })),
      removePhoto: (index) =>
        set((state) => ({ photos: state.photos.filter((_, i) => i !== index) })),
      setVoice: (url, transcript) =>
        set({ voiceRecordingUrl: url, voiceTranscript: transcript }),
      setLocation: (location) => set({ location }),
      setDescription: (desc) => set({ description: desc }),
      setSubmitting: (val) => set({ isSubmitting: val }),
      reset: () => set(initialReportState),
    }),
    { name: 'pashucare_report_draft' }
  )
);

// --- Toast Store ---

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

interface ToastState {
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, toast.duration || 4000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
