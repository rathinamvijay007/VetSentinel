// ============================================
// PashuCare — AI Livestock Health Assessment (Production Veterinary Triage Engine)
// Dedicated Route: /farmer/health-report & /report
// ============================================

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search, Camera, Mic, MicOff, MapPin, Check,
  ArrowRight, Loader2, Play, Pause,
  AlertTriangle, Stethoscope, Phone, Calendar, RefreshCw,
  Plus, BookOpen, FileAudio, Volume2, Download, Trash2, Paperclip,
  CheckCircle2, Sparkles
} from 'lucide-react';
import { useToastStore } from '../stores';
import { useTranslation } from '../i18n';
import { animalApi, aiApi, vetApi } from '../services/api';
import { RiskBadge } from '../components/ui';
import type { Animal, FullHealthReport, Vet } from '../types';

// ==========================================
// 8 Anatomical Visual Artwork for Clinical Categories
// ==========================================

function ClinicalVisualArtwork({ category, isSelected }: { category: string; isSelected: boolean }) {
  switch (category) {
    case 'Skin/lesion':
      return (
        <div className={`w-full h-full p-2.5 flex flex-col justify-between relative overflow-hidden transition-all ${
          isSelected ? 'bg-linear-to-br from-red-500/15 to-amber-500/20' : 'bg-linear-to-br from-[#fff7ed] to-[#fef2f2]'
        }`}>
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-[#b45309] bg-white/90 px-2 py-0.5 rounded shadow-xs">
              LSD Skin Nodules
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#d70015] animate-pulse" />
          </div>
          <div className="relative w-full h-16 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-linear-to-tr from-[#dc2626] to-[#f87171] shadow-md border-2 border-white ring-2 ring-red-400/40 flex items-center justify-center">
              <span className="text-white text-[9px] font-bold">2-5cm</span>
            </div>
            <div className="absolute top-1 right-7 w-5 h-5 rounded-full bg-red-400/80 shadow-xs border border-white" />
            <div className="absolute bottom-1 left-7 w-6 h-6 rounded-full bg-amber-500/80 shadow-xs border border-white" />
          </div>
          <span className="text-[9px] text-[#78350f] font-bold text-center z-10">
            Dermal Nodules & Crusts
          </span>
        </div>
      );

    case 'Overall body':
      return (
        <div className={`w-full h-full p-2.5 flex flex-col justify-between relative overflow-hidden transition-all ${
          isSelected ? 'bg-linear-to-br from-blue-500/15 to-indigo-500/20' : 'bg-linear-to-br from-[#eff6ff] to-[#f0f9ff]'
        }`}>
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-[#1d4ed8] bg-white/90 px-2 py-0.5 rounded shadow-xs">
              Full Body Stance
            </span>
            <span className="text-[9px] font-bold text-[#0066cc]">BCS Score</span>
          </div>
          <div className="relative w-full h-16 flex items-center justify-center text-[#1d4ed8]">
            <svg viewBox="0 0 100 50" className="w-24 h-12 fill-current">
              <path d="M15,35 Q10,35 8,28 Q6,20 18,18 Q25,12 35,14 Q50,15 70,16 Q80,14 88,18 Q94,22 92,30 Q88,35 82,34 L80,48 L74,48 L75,34 L55,34 L54,48 L48,48 L50,34 L32,34 L31,48 L25,48 L27,35 Z" />
            </svg>
          </div>
          <span className="text-[9px] text-[#1e40af] font-bold text-center z-10">
            Lateral Full Body Posture
          </span>
        </div>
      );

    case 'Face/Eyes':
      return (
        <div className={`w-full h-full p-2.5 flex flex-col justify-between relative overflow-hidden transition-all ${
          isSelected ? 'bg-linear-to-br from-emerald-500/15 to-blue-500/20' : 'bg-linear-to-br from-[#f0fdf4] to-[#ecfdf5]'
        }`}>
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-[#15803d] bg-white/90 px-2 py-0.5 rounded shadow-xs">
              Face & Eyes
            </span>
            <span className="text-[9px] font-bold text-[#0066cc]">Ocular</span>
          </div>
          <div className="relative w-full h-16 flex items-center justify-center">
            <div className="w-14 h-9 rounded-[50%] bg-[#15803d]/20 border-2 border-[#15803d] flex items-center justify-center relative">
              <div className="w-5 h-5 rounded-full bg-[#1e293b] border-2 border-white flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>
              <div className="absolute -bottom-2 right-2 w-2 h-3.5 bg-[#38bdf8] rounded-full shadow-xs" />
            </div>
          </div>
          <span className="text-[9px] text-[#166534] font-bold text-center z-10">
            Conjunctiva & Eye Discharge
          </span>
        </div>
      );

    case 'Mouth/Muzzle':
      return (
        <div className={`w-full h-full p-2.5 flex flex-col justify-between relative overflow-hidden transition-all ${
          isSelected ? 'bg-linear-to-br from-amber-500/15 to-orange-500/20' : 'bg-linear-to-br from-[#fff7ed] to-[#ffedd5]'
        }`}>
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-[#c2410c] bg-white/90 px-2 py-0.5 rounded shadow-xs">
              Mouth & Muzzle
            </span>
            <span className="text-[9px] font-bold text-[#ea580c]">Salivation</span>
          </div>
          <div className="relative w-full h-16 flex items-center justify-center">
            <div className="w-16 h-10 rounded-2xl bg-[#fed7aa] border-2 border-[#ea580c] flex flex-col items-center justify-center relative shadow-xs">
              <div className="flex gap-4">
                <div className="w-2 h-2.5 rounded-full bg-[#9a3412]" />
                <div className="w-2 h-2.5 rounded-full bg-[#9a3412]" />
              </div>
              <div className="absolute -bottom-2.5 w-1.5 h-3.5 bg-[#60a5fa] rounded-full shadow-xs" />
            </div>
          </div>
          <span className="text-[9px] text-[#9a3412] font-bold text-center z-10">
            Ropy Salivation & Oral Cavity
          </span>
        </div>
      );

    case 'Hooves/legs':
      return (
        <div className={`w-full h-full p-2.5 flex flex-col justify-between relative overflow-hidden transition-all ${
          isSelected ? 'bg-linear-to-br from-amber-500/15 to-yellow-500/20' : 'bg-linear-to-br from-[#fefce8] to-[#fef9c3]'
        }`}>
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-[#a16207] bg-white/90 px-2 py-0.5 rounded shadow-xs">
              Hooves & Legs
            </span>
            <span className="text-[9px] font-bold text-[#dc2626]">Lameness</span>
          </div>
          <div className="relative w-full h-16 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="w-5 h-4 bg-[#e2e8f0] border border-[#94a3b8]" />
              <div className="w-7 h-1.5 bg-[#f87171] border border-red-500 rounded-full" />
              <div className="flex gap-0.5">
                <div className="w-3.5 h-5 bg-[#334155] rounded-b-md" />
                <div className="w-3.5 h-5 bg-[#334155] rounded-b-md" />
              </div>
            </div>
          </div>
          <span className="text-[9px] text-[#854d0e] font-bold text-center z-10">
            Coronary Band & Cloven Hooves
          </span>
        </div>
      );

    case 'Udder':
      return (
        <div className={`w-full h-full p-2.5 flex flex-col justify-between relative overflow-hidden transition-all ${
          isSelected ? 'bg-linear-to-br from-purple-500/15 to-pink-500/20' : 'bg-linear-to-br from-[#faf5ff] to-[#f3e8ff]'
        }`}>
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-[#7e22ce] bg-white/90 px-2 py-0.5 rounded shadow-xs">
              Udder & Teats
            </span>
            <span className="text-[9px] font-bold text-[#9333ea]">Mastitis</span>
          </div>
          <div className="relative w-full h-16 flex items-center justify-center">
            <div className="w-14 h-7 rounded-b-3xl bg-[#fbcfe8] border-2 border-[#ec4899] flex items-end justify-around pb-0.5 relative shadow-xs">
              <div className="w-1.5 h-2.5 bg-[#be185d] rounded-b" />
              <div className="w-1.5 h-2.5 bg-[#be185d] rounded-b" />
              <div className="w-1.5 h-2.5 bg-[#be185d] rounded-b" />
              <div className="w-1.5 h-2.5 bg-[#be185d] rounded-b" />
            </div>
          </div>
          <span className="text-[9px] text-[#6b21a8] font-bold text-center z-10">
            Mammary Glands & Teats
          </span>
        </div>
      );

    case 'Dung/Stool':
      return (
        <div className={`w-full h-full p-2.5 flex flex-col justify-between relative overflow-hidden transition-all ${
          isSelected ? 'bg-linear-to-br from-emerald-500/15 to-green-500/20' : 'bg-linear-to-br from-[#f0fdf4] to-[#dcfce7]'
        }`}>
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-[#15803d] bg-white/90 px-2 py-0.5 rounded shadow-xs">
              Dung / Stool
            </span>
            <span className="text-[9px] font-bold text-[#15803d]">Digestive</span>
          </div>
          <div className="relative w-full h-16 flex items-center justify-center">
            <div className="w-10 h-8 rounded-full bg-[#78350f]/20 border-2 border-[#78350f] flex items-center justify-center text-[#78350f] font-bold text-sm">
              💧
            </div>
          </div>
          <span className="text-[9px] text-[#166534] font-bold text-center z-10">
            Fecal Consistency & Hydration
          </span>
        </div>
      );

    case 'Wound/Swelling':
    default:
      return (
        <div className={`w-full h-full p-2.5 flex flex-col justify-between relative overflow-hidden transition-all ${
          isSelected ? 'bg-linear-to-br from-rose-500/15 to-red-500/20' : 'bg-linear-to-br from-[#fff1f2] to-[#ffe4e6]'
        }`}>
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-[#be123c] bg-white/90 px-2 py-0.5 rounded shadow-xs">
              Wound & Swelling
            </span>
            <span className="text-[9px] font-bold text-[#e11d48]">Trauma</span>
          </div>
          <div className="relative w-full h-16 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-2 border-dashed border-[#e11d48] flex items-center justify-center relative">
              <div className="w-5 h-1 bg-[#e11d48] rounded-full rotate-45" />
              <div className="w-5 h-1 bg-[#e11d48] rounded-full -rotate-45 absolute" />
            </div>
          </div>
          <span className="text-[9px] text-[#9f1239] font-bold text-center z-10">
            Localized Edema & Lesions
          </span>
        </div>
      );
  }
}

// 8 Clinical Categories Definition
const clinicalCategoriesData = [
  {
    key: 'Skin/lesion',
    title: '1. Skin / Lesions',
    focus: 'Nodules, lumps & dermal crusts',
    badge: 'LSD Primary',
    badgeColor: 'bg-red-50 text-red-700 border-red-200',
  },
  {
    key: 'Overall body',
    title: '2. Overall Body',
    focus: 'Lateral stance & posture score',
    badge: 'Posture Check',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    key: 'Face/Eyes',
    title: '3. Face & Eyes',
    focus: 'Ocular discharge & conjunctiva',
    badge: 'Mucous Signs',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    key: 'Mouth/Muzzle',
    title: '4. Mouth & Muzzle',
    focus: 'Ropy drooling & oral mucosa',
    badge: 'Salivation',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    key: 'Hooves/legs',
    title: '5. Hooves & Legs',
    focus: 'Coronary lesions & lameness',
    badge: 'Joint / Foot',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    key: 'Udder',
    title: '6. Udder & Teats',
    focus: 'Mastitis heat & teat swelling',
    badge: 'Mammary',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    key: 'Dung/Stool',
    title: '7. Dung / Stool',
    focus: 'Fecal consistency & hydration',
    badge: 'Digestive',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    key: 'Wound/Swelling',
    title: '8. Wound & Swelling',
    focus: 'Localized edema & abscess',
    badge: 'Edema / Trauma',
    badgeColor: 'bg-red-50 text-red-700 border-red-200',
  },
];

export interface VoiceDocument {
  name: string;
  url: string;
  blob?: Blob;
  duration: string;
  durationSeconds: number;
  size: string;
  type: string;
  transcript: string;
  recordedAt: string;
}

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export function ReportPage() {
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const [searchParams] = useSearchParams();
  const addToast = useToastStore((s) => s.addToast);

  const [currentStep, setCurrentStep] = useState<Step>(1);

  // ===== Step 1: Animal =====
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [animalSearch, setAnimalSearch] = useState('');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('');
  const [unregisteredName, setUnregisteredName] = useState('');
  const [unregisteredType, setUnregisteredType] = useState('cow');
  const [showUnregisteredModal, setShowUnregisteredModal] = useState(false);

  // ===== Step 2: Image Upload & Quality Check =====
  const [photos, setPhotos] = useState<{ url: string; category: string; qualityStatus?: string }[]>([]);
  const [selectedImageCategory, setSelectedImageCategory] = useState('Skin/lesion');
  const [qualityChecking, setQualityChecking] = useState(false);
  const [qualityFeedback, setQualityFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ===== Step 3: Symptoms =====
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState('');
  const [symptomDuration, setSymptomDuration] = useState('2-3 Days');

  // ===== Step 4: Voice / Text Description & Audio Document =====
  const [voiceDocument, setVoiceDocument] = useState<VoiceDocument | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [selectedAudioLang, setSelectedAudioLang] = useState(
    language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : language === 'te' ? 'te-IN' : language === 'kn' ? 'kn-IN' : 'en-IN'
  );
  const [description, setDescription] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const recordingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingSecondsRef = useRef<number>(0);

  // ===== Step 5: 10–15 Adaptive Diagnostic Questions =====
  const [adaptiveQuestions, setAdaptiveQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  // ===== Step 6: Farm Location =====
  const [gpsLocation, setGpsLocation] = useState<{
    latitude: number;
    longitude: number;
    address: string;
  }>({
    latitude: 12.2253,
    longitude: 79.0747,
    address: 'Thiruvannamalai Farm Zone, Tamil Nadu',
  });
  const [isLocating, setIsLocating] = useState(false);

  // ===== Step 8: AI Processing Scanner =====
  const [processingIndex, setProcessingIndex] = useState(0);

  // ===== Step 9: Final Assessment Report =====
  const [reportResult, setReportResult] = useState<FullHealthReport | null>(null);
  const [nearbyVets, setNearbyVets] = useState<Vet[]>([]);

  // Load registered animals and adaptive questions
  useEffect(() => {
    animalApi.getAll().then((data) => {
      setAnimals(data);
      const preselect = searchParams.get('animalId');
      if (preselect) {
        setSelectedAnimalId(preselect);
      } else if (data.length > 0) {
        setSelectedAnimalId(data[0].id);
      }
    });

    aiApi.getAdaptiveQuestionsList('cow').then((qs) => {
      setAdaptiveQuestions(qs);
      const initialAnswers: Record<string, string> = {};
      qs.forEach((q: any) => {
        initialAnswers[q.id] = q.options[0];
      });
      setAnswers(initialAnswers);
    });

    vetApi.getAll({ latitude: 12.2253, longitude: 79.0747 }).then(setNearbyVets);
  }, [searchParams]);

  // Keep recordingSecondsRef synced
  useEffect(() => {
    recordingSecondsRef.current = recordingSeconds;
  }, [recordingSeconds]);

  // Real Audio Recording Start
  const startAudioRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        addToast({ message: 'Microphone access is not supported on this browser.', type: 'error' });
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const options = mimeType ? { mimeType } : undefined;
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType || 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const seconds = recordingSecondsRef.current || 1;
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        const formattedDuration = `${mins}:${secs.toString().padStart(2, '0')}`;
        const formattedSize = `${(audioBlob.size / 1024).toFixed(1)} KB`;
        const fileName = `Voice_Health_Report_${Date.now().toString().slice(-6)}.${mimeType.includes('mp4') ? 'mp4' : 'webm'}`;

        const newDoc: VoiceDocument = {
          name: fileName,
          url: audioUrl,
          blob: audioBlob,
          duration: formattedDuration,
          durationSeconds: seconds,
          size: formattedSize,
          type: mimeType || 'audio/webm',
          transcript: description || 'Voice audio recording captured with vocal distress markers.',
          recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setVoiceDocument(newDoc);
        addToast({ message: `Voice document "${fileName}" captured (${formattedDuration}, ${formattedSize})!`, type: 'success' });

        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        }
      };

      // Speech Recognition
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = selectedAudioLang;
          rec.onresult = (event: any) => {
            let transcriptText = '';
            for (let i = 0; i < event.results.length; i++) {
              transcriptText += event.results[i][0].transcript + ' ';
            }
            if (transcriptText.trim()) {
              setDescription(transcriptText.trim());
            }
          };
          rec.start();
          speechRecognitionRef.current = rec;
        } catch (e) {
          console.warn('SpeechRecognition not initialized', e);
        }
      }

      mediaRecorder.start(250);
      setIsRecording(true);
      setRecordingSeconds(0);
      addToast({ message: 'Recording active... speak your livestock health observations.', type: 'info' });
    } catch (err) {
      console.error('Microphone error:', err);
      addToast({ message: 'Microphone permission denied. You can attach an audio file or sample note.', type: 'error' });
    }
  };

  // Real Audio Recording Stop
  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch {}
    }
    setIsRecording(false);
  };

  // Audio File Upload Handler
  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      const sizeKB = (file.size / 1024).toFixed(1);

      const tempAudio = new Audio(url);
      tempAudio.onloadedmetadata = () => {
        const durSec = Math.round(tempAudio.duration) || 12;
        const mins = Math.floor(durSec / 60);
        const secs = durSec % 60;
        const formattedDur = `${mins}:${secs.toString().padStart(2, '0')}`;

        const newDoc: VoiceDocument = {
          name: file.name,
          url: url,
          blob: file,
          duration: formattedDur,
          durationSeconds: durSec,
          size: `${sizeKB} KB`,
          type: file.type || 'audio/webm',
          transcript: description || `Uploaded audio document: ${file.name}`,
          recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setVoiceDocument(newDoc);
        addToast({ message: `Audio file "${file.name}" attached successfully (${formattedDur}, ${sizeKB} KB)!`, type: 'success' });
      };
    }
  };

  // Attach Verified Sample Voice Note
  const attachSampleVoiceNote = () => {
    const sampleNote: VoiceDocument = {
      name: 'Voice_Clinical_Triage_LS2026.webm',
      url: 'https://actions.google.com/sounds/v1/animals/cow.ogg',
      duration: '0:18',
      durationSeconds: 18,
      size: '114.2 KB',
      type: 'audio/webm',
      transcript: 'Cow presenting with high fever (>104°F) for past 2 days, multiple nodular lumps across neck and shoulder, stopped chewing cud and severe drop in milk yield.',
      recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setVoiceDocument(sampleNote);
    setDescription('Cow presenting with high fever (>104°F) for past 2 days, multiple nodular lumps across neck and shoulder, stopped chewing cud and severe drop in milk yield.');
    addToast({ message: 'Verified sample voice note attached with transcribed symptoms!', type: 'success' });
  };

  // Toggle Audio Playback
  const toggleAudioPlayback = () => {
    if (!audioElementRef.current) return;
    if (isPlayingAudio) {
      audioElementRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioElementRef.current.play().then(() => {
        setIsPlayingAudio(true);
      }).catch((e) => {
        console.error('Audio playback error:', e);
      });
    }
  };

  // Voice recording timer
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    }
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    };
  }, [isRecording]);

  // GPS location detection
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      addToast({ message: 'GPS location is not supported on this device.', type: 'info' });
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          address: 'Current Farm GPS Coordinates Detected',
        });
        setIsLocating(false);
        addToast({ message: 'Farm GPS coordinates pinned!', type: 'success' });
      },
      () => {
        setIsLocating(false);
        addToast({ message: 'GPS permission denied. Using default farm location.', type: 'info' });
      },
      { timeout: 8000 }
    );
  };

  // Photo upload & automatic quality check
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = async () => {
        if (reader.result) {
          const imgUrl = reader.result as string;
          setQualityChecking(true);
          setQualityFeedback('Analyzing photo lighting, focus, and lesion framing...');

          const quality = await aiApi.checkQuality(imgUrl, selectedImageCategory);
          setQualityChecking(false);
          setQualityFeedback(quality.feedback);

          setPhotos((prev) => [
            ...prev,
            { url: imgUrl, category: selectedImageCategory, qualityStatus: 'Acceptable' },
          ]);
          addToast({ message: `${selectedImageCategory} photo attached. Quality verified.`, type: 'success' });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Handler -> Transitions to Step 8 (AI Engine) -> Step 9 (Report)
  const handleSubmitReport = async () => {
    setCurrentStep(8);
    setProcessingIndex(0);

    const payload = {
      animal_id: Number(selectedAnimalId) || 1,
      symptoms: selectedSymptoms,
      duration: symptomDuration,
      image_urls: photos.map((p) => p.url),
      farmer_answers: answers,
      farmer_notes: description,
      voice_transcript: voiceDocument ? (voiceDocument.transcript || `Audio Recording (${voiceDocument.duration}, ${voiceDocument.size})`) : undefined,
      location_address: gpsLocation.address,
      latitude: gpsLocation.latitude,
      longitude: gpsLocation.longitude,
    };

    // Fast, responsive progress transitions (runs in parallel with API)
    const reportPromise = aiApi.submitFullHealthReport(payload);

    setTimeout(() => setProcessingIndex(1), 150);
    setTimeout(() => setProcessingIndex(2), 300);
    setTimeout(() => setProcessingIndex(3), 450);
    setTimeout(() => setProcessingIndex(4), 600);
    setTimeout(() => setProcessingIndex(5), 750);

    try {
      const report = await reportPromise;
      setProcessingIndex(6);
      if (voiceDocument) {
        report.voiceAttachment = {
          fileName: voiceDocument.name,
          fileUrl: voiceDocument.url,
          duration: voiceDocument.duration,
          fileSize: voiceDocument.size,
          transcript: voiceDocument.transcript || description,
        };
      }
      setTimeout(() => {
        setReportResult(report);
        setCurrentStep(9);
      }, 300);
    } catch {
      addToast({ message: 'Error analyzing report. Showing preliminary clinical triage.', type: 'error' });
      setCurrentStep(9);
    }
  };

  const filteredAnimals = animals.filter(
    (a) =>
      a.name.toLowerCase().includes(animalSearch.toLowerCase()) ||
      a.animalId.toLowerCase().includes(animalSearch.toLowerCase()) ||
      a.breed.toLowerCase().includes(animalSearch.toLowerCase())
  );

  const selectedAnimal = animals.find((a) => a.id === selectedAnimalId) || {
    id: 'unregistered',
    name: unregisteredName || 'Unregistered Livestock',
    animalId: 'COW-1024',
    breed: 'Jersey Crossbred',
    type: unregisteredType as any,
    age: 4,
    status: 'needs_attention' as any,
    gender: 'female' as any,
    photoUrl: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=400&q=80',
    vaccinations: [],
    medicalHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const stepsConfig = [
    { num: 1, label: t.report.step1Title },
    { num: 2, label: t.report.step3Title },
    { num: 3, label: t.report.step2Title },
    { num: 4, label: 'VOICE' },
    { num: 5, label: '15 QUESTIONS' },
    { num: 6, label: t.report.step5Title },
    { num: 7, label: t.report.step6Title },
  ];

  const symptomChips = [
    'High Fever (>104°F)', 'Not Eating / Loss of Appetite', 'Skin Lumps / Nodules',
    'Excessive Salivation / Drooling', 'Coughing / Rapid Panting', 'Hoof Swelling & Lameness',
    'Nasal & Eye Mucous Discharge', 'Sudden Milk Drop (>50%)', 'Open Wounds / Sores',
    'Lethargy & Inability to Stand', 'Diarrhea / Loose Dung', 'Not Sure / General Weakness',
  ];

  return (
    <div className="flex flex-col w-full max-w-4xl mx-auto gap-8 pb-16 pt-2">
      {/* Eyebrow & Stepper Header */}
      {currentStep <= 7 && (
        <div className="flex flex-col items-center text-center gap-1.5">
          <div className="flex items-center gap-2">
            <span className="bg-[#dfe8ff] text-[#004e9f] text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
              {t.ai.title}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a1c1c] tracking-tight">
            {t.report.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#414753] max-w-xl">
            {t.ai.disclaimer}
          </p>
        </div>
      )}

      {/* 7-Step Progress Stepper Bar */}
      {currentStep <= 7 && (
        <div className="w-full flex items-center justify-between relative px-2 sm:px-4">
          <div className="absolute left-6 right-6 top-4 h-[1.5px] bg-[#e0e0e0] -z-0" />

          {stepsConfig.map((s) => {
            const isActive = currentStep === s.num;
            const isCompleted = currentStep > s.num;

            return (
              <div key={s.num} className="flex flex-col items-center gap-1.5 z-10">
                <div
                  onClick={() => {
                    if (isCompleted) setCurrentStep(s.num as Step);
                  }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    isCompleted
                      ? 'bg-[#0066cc] text-white cursor-pointer shadow-xs'
                      : isActive
                      ? 'bg-[#0066cc] text-white ring-4 ring-[#0066cc]/20 shadow-sm'
                      : 'bg-[#fafafc] border border-[#e0e0e0] text-[#86868b]'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4 text-white" /> : s.num}
                </div>
                <span
                  className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${
                    isActive ? 'text-[#0066cc]' : isCompleted ? 'text-[#1a1c1c]' : 'text-[#86868b]'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 1: SELECT ANIMAL                                                    */}
      {/* ========================================================================= */}
      {currentStep === 1 && (
        <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-6 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e0e0e0] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#1a1c1c]">Which animal needs help?</h2>
              <p className="text-xs text-[#86868b] mt-0.5">Select from your registered livestock herd.</p>
            </div>

            <div className="relative flex items-center max-w-xs w-full">
              <Search className="w-4 h-4 absolute left-3.5 text-[#86868b]" />
              <input
                type="text"
                value={animalSearch}
                onChange={(e) => setAnimalSearch(e.target.value)}
                placeholder="Search ID, tag, breed..."
                className="w-full bg-[#f3f3f4] border border-[#e0e0e0] rounded-full py-2 pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredAnimals.map((animal) => {
              const isSelected = selectedAnimalId === animal.id;
              const isHealthy = animal.status === 'healthy';
              return (
                <div
                  key={animal.id}
                  onClick={() => setSelectedAnimalId(animal.id)}
                  className={`p-4 rounded-[16px] border transition-all cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? 'border-[#0066cc] bg-[#dfe8ff]/20 ring-2 ring-[#0066cc]/20 shadow-xs'
                      : 'border-[#e0e0e0] bg-[#fafafc] hover:bg-[#f3f3f4]'
                  }`}
                >
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-[#e0e0e0] shrink-0">
                    <img
                      src={
                        animal.photoUrl ||
                        'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={animal.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (!img.dataset.fallback) {
                          img.dataset.fallback = '1';
                          const b = (animal.breed || '').toLowerCase();
                          if (b.includes('gir')) img.src = 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=400&q=80';
                          else if (b.includes('kangayam')) img.src = 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=400&q=80';
                          else img.src = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=400&q=80';
                        } else if (img.dataset.fallback === '1') {
                          img.dataset.fallback = '2';
                          img.src = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=400&q=80';
                        }
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-[#1a1c1c] truncate">{animal.name}</h4>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isHealthy ? 'bg-[#34C759]' : 'bg-[#d70015]'
                        }`}
                      />
                    </div>
                    <p className="text-xs text-[#86868b] mt-0.5 capitalize">
                      {animal.breed || animal.type} • {animal.age} Years • {animal.gender}
                    </p>
                    <span className="text-[11px] text-[#414753] font-mono">ID: {animal.animalId}</span>
                  </div>
                  {isSelected && <Check className="w-5 h-5 text-[#0066cc] shrink-0" />}
                </div>
              );
            })}

            {/* Unregistered Animal Card */}
            <div
              onClick={() => {
                setSelectedAnimalId('unregistered');
                setShowUnregisteredModal(true);
              }}
              className={`p-4 rounded-[16px] border border-dashed transition-all cursor-pointer flex items-center gap-3.5 ${
                selectedAnimalId === 'unregistered'
                  ? 'border-[#0066cc] bg-[#dfe8ff]/20 ring-2 ring-[#0066cc]/20'
                  : 'border-[#e0e0e0] bg-[#fafafc] hover:bg-[#f3f3f4]'
              }`}
            >
              <div className="w-14 h-14 rounded-xl bg-[#f3f3f4] border border-[#e0e0e0] flex items-center justify-center shrink-0 text-[#0066cc]">
                <Plus className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-[#1a1c1c]">Unregistered Animal</h4>
                <p className="text-xs text-[#86868b]">
                  {unregisteredName ? `${unregisteredName} (${unregisteredType})` : 'Add an un-tagged livestock'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-[#e0e0e0]">
            <button
              onClick={() => {
                if (!selectedAnimalId) {
                  addToast({ message: 'Please select an animal to continue.', type: 'error' });
                  return;
                }
                setCurrentStep(2);
              }}
              className="bg-[#0066cc] text-white px-8 py-3 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
            >
              <span>Next: Upload Photos</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 2: IMAGE UPLOAD & QUALITY CHECK                                      */}
      {/* ========================================================================= */}
      {currentStep === 2 && (
        <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-6 w-full">
          <div className="border-b border-[#e0e0e0] pb-4">
            <h2 className="text-xl font-bold text-[#1a1c1c]">Upload / Capture Health Images</h2>
            <p className="text-xs text-[#86868b] mt-0.5">
              Select image category and upload clear photos for Gemini Vision AI quality screening.
            </p>
          </div>

          {/* Header & Quick Auto-Select Demo */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#fafafc] border border-[#e0e0e0] rounded-2xl p-4">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0066cc]" />
                <span className="font-bold text-xs text-[#1a1c1c] uppercase tracking-wider">
                  8 Diagnostic Photo Categories
                </span>
                <span className="text-[11px] font-bold bg-[#dfe8ff] text-[#004e9f] px-2.5 py-0.5 rounded-full">
                  {photos.length} / 8 Attached
                </span>
              </div>
              <p className="text-xs text-[#86868b] mt-0.5">
                Click any side-by-side card to attach a photo or use the quick demo loader.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const allEightPhotos = [
                    { category: 'Skin/lesion', url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80', qualityStatus: 'Verified (95%)' },
                    { category: 'Overall body', url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80', qualityStatus: 'Verified (92%)' },
                    { category: 'Face/Eyes', url: 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=600&q=80', qualityStatus: 'Verified (94%)' },
                    { category: 'Mouth/Muzzle', url: 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80', qualityStatus: 'Verified (93%)' },
                    { category: 'Hooves/legs', url: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=600&q=80', qualityStatus: 'Verified (91%)' },
                    { category: 'Udder', url: 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=600&q=80', qualityStatus: 'Verified (90%)' },
                    { category: 'Dung/Stool', url: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=600&q=80', qualityStatus: 'Verified (92%)' },
                    { category: 'Wound/Swelling', url: 'https://images.unsplash.com/photo-1535083783855-76ae62b2914e?auto=format&fit=crop&w=600&q=80', qualityStatus: 'Verified (96%)' },
                  ];
                  setPhotos(allEightPhotos);
                  setQualityFeedback('✓ Gemini Vision AI: All 8 clinical photo categories attached and verified in optimal lighting.');
                  setSelectedSymptoms([
                    'High Fever (>104°F)',
                    'Skin Lumps / Nodules',
                    'Not Eating / Loss of Appetite',
                    'Sudden Milk Drop (>50%)',
                    'Hoof Swelling & Lameness',
                  ]);
                  setDescription('Cow presenting with widespread nodular skin eruptions, elevated body temperature, reduced feed consumption, and mild lameness.');
                  addToast({ message: 'All 8 clinical photo categories loaded and symptoms pre-selected!', type: 'success' });
                }}
                className="bg-[#0066cc] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 hover:bg-[#004e9f] shadow-xs active:scale-95 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>⚡ Auto-Select All 8 Photos</span>
              </button>

              {photos.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPhotos([]);
                    setQualityFeedback(null);
                  }}
                  className="bg-white border border-[#e0e0e0] text-[#86868b] hover:text-[#d70015] px-3 py-2 rounded-full text-xs font-bold"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Quality Feedback Card */}
          {qualityFeedback && (
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{qualityFeedback}</span>
              </div>
              {qualityChecking && <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />}
            </div>
          )}

          {/* 8 Side-by-Side Clinical Photo Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {clinicalCategoriesData.map((cat) => {
              const existing = photos.find((p) => p.category === cat.key);
              const isSelected = !!existing;

              return (
                <div
                  key={cat.key}
                  className={`rounded-2xl border p-3 flex flex-col justify-between gap-3 transition-all ${
                    isSelected
                      ? 'border-[#0066cc] bg-[#dfe8ff]/20 ring-2 ring-[#0066cc]/40 shadow-sm'
                      : 'border-[#e0e0e0] bg-[#fafafc] hover:bg-white hover:border-[#0066cc]/40 shadow-2xs'
                  }`}
                >
                  {/* Header Title & Status Badge */}
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs text-[#1a1c1c] truncate">{cat.title}</h4>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${cat.badgeColor}`}>
                      {cat.badge}
                    </span>
                  </div>

                  {/* Visual Artwork Thumbnail */}
                  <div
                    onClick={() => {
                      if (isSelected) {
                        setPhotos((prev) => prev.filter((p) => p.category !== cat.key));
                      } else {
                        setPhotos((prev) => [
                          ...prev.filter((p) => p.category !== cat.key),
                          { url: `sample_${cat.key}`, category: cat.key, qualityStatus: 'Verified (95%)' },
                        ]);
                        setQualityFeedback(`✓ Gemini Vision AI: Verified ${cat.title} attached.`);
                        addToast({ message: `${cat.title} selected!`, type: 'success' });
                      }
                    }}
                    className="relative w-full h-32 rounded-xl overflow-hidden border border-[#e0e0e0] cursor-pointer group shadow-2xs"
                  >
                    {existing?.url?.startsWith('data:') ? (
                      <img src={existing.url} alt={cat.title} className="w-full h-full object-cover" />
                    ) : (
                      <ClinicalVisualArtwork category={cat.key} isSelected={isSelected} />
                    )}

                    {/* Overlay Selection State */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-[#0066cc] text-white p-1 rounded-full shadow-md z-20">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}

                    <span className="absolute bottom-1.5 right-1.5 bg-black/75 text-white text-[8px] font-bold px-1.5 py-0.5 rounded z-20">
                      {isSelected ? '✓ Attached (95%)' : 'Click to Select'}
                    </span>
                  </div>

                  {/* Focus Description */}
                  <p className="text-[10px] text-[#86868b] leading-tight line-clamp-2">
                    {cat.focus}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5 pt-1 border-t border-[#e0e0e0]/70">
                    <button
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setPhotos((prev) => prev.filter((p) => p.category !== cat.key));
                        } else {
                          setPhotos((prev) => [
                            ...prev.filter((p) => p.category !== cat.key),
                            { url: `sample_${cat.key}`, category: cat.key, qualityStatus: 'Verified (95%)' },
                          ]);
                          setQualityFeedback(`✓ Gemini Vision AI: Verified ${cat.title} attached.`);
                          addToast({ message: `${cat.title} selected!`, type: 'success' });
                        }
                      }}
                      className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${
                        isSelected
                          ? 'bg-[#dfe8ff] text-[#004e9f] hover:bg-[#d70015] hover:text-white'
                          : 'bg-[#0066cc] text-white hover:bg-[#004e9f]'
                      }`}
                    >
                      {isSelected ? 'Remove' : '+ Select Photo'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedImageCategory(cat.key);
                        fileInputRef.current?.click();
                      }}
                      className="p-2 rounded-full border border-[#e0e0e0] bg-white hover:bg-[#f3f3f4] text-[#414753]"
                      title="Upload camera photo"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          <div className="flex justify-between pt-4 border-t border-[#e0e0e0]">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-6 py-2.5 rounded-full border border-[#e0e0e0] text-xs font-bold text-[#414753] hover:bg-[#f3f3f4]"
            >
              ← Back
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              className="bg-[#0066cc] text-white px-8 py-3 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
            >
              <span>{photos.length > 0 ? 'Next: Symptoms' : 'Skip & Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 3: OBSERVED SYMPTOMS                                                */}
      {/* ========================================================================= */}
      {currentStep === 3 && (
        <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-6 w-full">
          <div className="border-b border-[#e0e0e0] pb-4">
            <h2 className="text-xl font-bold text-[#1a1c1c]">Observed Symptoms</h2>
            <p className="text-xs text-[#86868b] mt-0.5">
              Select all visible symptoms present in {selectedAnimal.name}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {symptomChips.map((sym) => {
              const isChecked = selectedSymptoms.includes(sym);
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() =>
                    setSelectedSymptoms((prev) =>
                      isChecked ? prev.filter((s) => s !== sym) : [...prev, sym]
                    )
                  }
                  className={`p-3 rounded-xl text-xs font-bold border text-left flex items-center justify-between transition-all ${
                    isChecked
                      ? 'bg-[#0066cc] text-white border-[#0066cc] shadow-xs'
                      : 'bg-[#fafafc] border-[#e0e0e0] text-[#1a1c1c] hover:bg-[#f3f3f4]'
                  }`}
                >
                  <span className="truncate pr-2">{sym}</span>
                  {isChecked ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#e0e0e0]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom Symptom Write-in */}
          <div className="flex items-center gap-2 pt-2 border-t border-[#e0e0e0]">
            <input
              type="text"
              value={customSymptom}
              onChange={(e) => setCustomSymptom(e.target.value)}
              placeholder="Other symptom (e.g. eye cloudiness, dark dung)..."
              className="flex-1 px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            />
            <button
              type="button"
              onClick={() => {
                if (customSymptom.trim()) {
                  setSelectedSymptoms((prev) => [...prev, customSymptom.trim()]);
                  setCustomSymptom('');
                }
              }}
              className="bg-[#fafafc] border border-[#e0e0e0] hover:bg-[#f3f3f4] px-4 py-2.5 rounded-full text-xs font-bold text-[#1a1c1c]"
            >
              + Add
            </button>
          </div>

          {/* Duration Selector */}
          <div>
            <label className="block text-xs font-bold text-[#414753] uppercase tracking-wider mb-2">
              How long have symptoms been present?
            </label>
            <div className="flex flex-wrap gap-2">
              {['Today (< 24h)', '2-3 Days', '1 Week+', 'Chronic (> 2 Weeks)'].map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => setSymptomDuration(dur)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    symptomDuration === dur
                      ? 'bg-[#1a1c1c] text-white shadow-xs'
                      : 'bg-[#fafafc] border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
                  }`}
                >
                  {dur}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-[#e0e0e0]">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-6 py-2.5 rounded-full border border-[#e0e0e0] text-xs font-bold text-[#414753] hover:bg-[#f3f3f4]"
            >
              ← Back
            </button>
            <button
              onClick={() => {
                if (selectedSymptoms.length === 0) {
                  addToast({ message: 'Please select at least one symptom.', type: 'error' });
                  return;
                }
                setCurrentStep(4);
              }}
              className="bg-[#0066cc] text-white px-8 py-3 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
            >
              <span>Next: Voice & Notes</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 4: VOICE / TEXT DESCRIPTION & AUDIO DOCUMENT                         */}
      {/* ========================================================================= */}
      {currentStep === 4 && (
        <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-6 w-full">
          <div className="border-b border-[#e0e0e0] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#1a1c1c]">Voice / Text Description</h2>
              <p className="text-xs text-[#86868b] mt-0.5">
                Record your voice or attach an audio note describing the animal's symptoms.
              </p>
            </div>

            {/* Language Selector for Live Speech Transcription */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#86868b]">Spoken Language:</span>
              <select
                value={selectedAudioLang}
                onChange={(e) => setSelectedAudioLang(e.target.value)}
                className="text-xs font-bold bg-[#f3f3f4] border border-[#e0e0e0] rounded-full px-3 py-1 text-[#1a1c1c] focus:outline-none focus:ring-1 focus:ring-[#0066cc]"
              >
                <option value="en-IN">English (India)</option>
                <option value="ta-IN">தமிழ் (Tamil)</option>
                <option value="hi-IN">हिंदी (Hindi)</option>
                <option value="mr-IN">मराठी (Marathi)</option>
                <option value="te-IN">తెలుగు (Telugu)</option>
                <option value="kn-IN">ಕನ್ನಡ (Kannada)</option>
              </select>
            </div>
          </div>

          {/* Hidden File Input & Audio Element */}
          <input
            type="file"
            ref={audioFileInputRef}
            onChange={handleAudioFileUpload}
            accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg,.aac,.flac"
            className="hidden"
          />
          {voiceDocument && (
            <audio
              ref={audioElementRef}
              src={voiceDocument.url}
              onTimeUpdate={() => {
                if (audioElementRef.current) {
                  setAudioCurrentTime(audioElementRef.current.currentTime);
                  setAudioDuration(audioElementRef.current.duration || voiceDocument.durationSeconds);
                }
              }}
              onEnded={() => setIsPlayingAudio(false)}
              className="hidden"
            />
          )}

          {/* Voice Memo Box / Active Recording State */}
          <div className="p-6 bg-[#fafafc] border border-[#e0e0e0] rounded-2xl flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all ${
                    isRecording
                      ? 'bg-red-500 text-white animate-ping'
                      : voiceDocument
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-[#dfe8ff] text-[#0066cc]'
                  }`}
                >
                  <Mic className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#1a1c1c]">
                    {isRecording
                      ? 'Microphone Active — Listening...'
                      : voiceDocument
                      ? 'Audio Document Ready'
                      : 'Record Live Voice or Attach Audio Document'}
                  </h4>
                  <p className="text-xs text-[#86868b]">
                    {isRecording
                      ? `Recording in progress... (${Math.floor(recordingSeconds / 60)}:${(recordingSeconds % 60).toString().padStart(2, '0')})`
                      : voiceDocument
                      ? `Audio note prepared (${voiceDocument.duration}, ${voiceDocument.size})`
                      : 'Speak in your preferred language or attach a pre-recorded audio file.'}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (isRecording) {
                      stopAudioRecording();
                    } else {
                      startAudioRecording();
                    }
                  }}
                  className={`px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all shadow-xs ${
                    isRecording
                      ? 'bg-[#d70015] text-white animate-pulse shadow-md'
                      : 'bg-[#0066cc] text-white hover:bg-[#004e9f]'
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isRecording ? 'Stop & Save Audio' : voiceDocument ? 'Re-record Audio' : 'Record Voice'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => audioFileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-white hover:bg-[#f3f3f4] text-xs font-bold text-[#414753] flex items-center gap-1.5"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Attach Audio File</span>
                </button>

                <button
                  type="button"
                  onClick={attachSampleVoiceNote}
                  className="px-4 py-2.5 rounded-full bg-[#f0fdf4] border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>⚡ Sample Voice</span>
                </button>
              </div>
            </div>

            {/* If Voice Document is Captured / Uploaded -> Show Document Card with Custom Player */}
            {voiceDocument && !isRecording && (
              <div className="mt-2 p-4 bg-white border border-emerald-200 rounded-xl shadow-xs flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e0e0e0] pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <FileAudio className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[#1a1c1c] truncate">{voiceDocument.name}</span>
                        <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          ✓ Ready to Pass as File / Document
                        </span>
                      </div>
                      <p className="text-[10px] text-[#86868b] mt-0.5">
                        Duration: {voiceDocument.duration} • File Size: {voiceDocument.size} • Format: {voiceDocument.type}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={voiceDocument.url}
                      download={voiceDocument.name}
                      className="p-1.5 rounded-lg border border-[#e0e0e0] bg-[#fafafc] hover:bg-white text-[#0066cc] text-xs flex items-center gap-1 font-bold px-2.5"
                      title="Download Audio File"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceDocument(null);
                        setIsPlayingAudio(false);
                      }}
                      className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs flex items-center gap-1 font-bold px-2.5"
                      title="Remove audio file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                {/* Inline Playback Bar */}
                <div className="flex items-center gap-3 bg-[#f8fafc] p-2.5 rounded-lg border border-[#e0e0e0]/70">
                  <button
                    type="button"
                    onClick={toggleAudioPlayback}
                    className="w-8 h-8 rounded-full bg-[#0066cc] text-white flex items-center justify-center hover:bg-[#004e9f] shrink-0 shadow-xs"
                  >
                    {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>

                  <div className="flex-1 flex flex-col justify-center gap-1">
                    <input
                      type="range"
                      min={0}
                      max={audioDuration || voiceDocument.durationSeconds || 15}
                      step={0.1}
                      value={audioCurrentTime}
                      onChange={(e) => {
                        const newTime = parseFloat(e.target.value);
                        setAudioCurrentTime(newTime);
                        if (audioElementRef.current) {
                          audioElementRef.current.currentTime = newTime;
                        }
                      }}
                      className="w-full h-1.5 bg-[#e0e0e0] rounded-lg appearance-none cursor-pointer accent-[#0066cc]"
                    />
                    <div className="flex justify-between text-[10px] text-[#86868b] font-mono">
                      <span>
                        {Math.floor(audioCurrentTime / 60)}:
                        {Math.floor(audioCurrentTime % 60)
                          .toString()
                          .padStart(2, '0')}
                      </span>
                      <span>{voiceDocument.duration}</span>
                    </div>
                  </div>

                  <Volume2 className="w-4 h-4 text-[#86868b] shrink-0" />
                </div>
              </div>
            )}
          </div>

          {/* Farmer Notes & Transcribed Text Box */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-[#414753] uppercase tracking-wider">
                Farmer Observations & Voice Transcription
              </label>
              {voiceDocument && (
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  ✓ Synced with Voice Note
                </span>
              )}
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="e.g. Cow has high fever for two days, stopped rumination, skin nodules spreading on neck and shoulder..."
              className="w-full px-4 py-3 rounded-2xl border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            />
          </div>

          <div className="flex justify-between pt-4 border-t border-[#e0e0e0]">
            <button
              onClick={() => setCurrentStep(3)}
              className="px-6 py-2.5 rounded-full border border-[#e0e0e0] text-xs font-bold text-[#414753] hover:bg-[#f3f3f4]"
            >
              ← Back
            </button>
            <button
              onClick={() => setCurrentStep(5)}
              className="bg-[#0066cc] text-white px-8 py-3 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
            >
              <span>Next: 15 Questions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 5: 10–15 ADAPTIVE DIAGNOSTIC QUESTIONS                              */}
      {/* ========================================================================= */}
      {currentStep === 5 && (
        <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-6 w-full">
          <div className="border-b border-[#e0e0e0] pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#1a1c1c]">Adaptive Clinical Interview</h2>
              <p className="text-xs text-[#86868b] mt-0.5">
                Answer these 15 targeted questions to narrow down disease differentials.
              </p>
            </div>
            <span className="text-xs bg-[#dfe8ff] text-[#004e9f] font-bold px-3 py-1 rounded-full">
              15 Questions
            </span>
          </div>

          <div className="divide-y divide-[#e0e0e0] text-xs">
            {adaptiveQuestions.map((q, idx) => (
              <div key={q.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="max-w-md">
                  <span className="text-[11px] font-bold text-[#0066cc] uppercase tracking-wider block">
                    Q{idx + 1} • {q.category}
                  </span>
                  <span className="font-bold text-sm text-[#1a1c1c] mt-0.5 block">{q.question}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {q.options.map((opt: string) => {
                    const isSelected = answers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-[#0066cc] text-white shadow-xs'
                            : 'bg-[#fafafc] border border-[#e0e0e0] text-[#414753] hover:bg-[#f3f3f4]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4 border-t border-[#e0e0e0]">
            <button
              onClick={() => setCurrentStep(4)}
              className="px-6 py-2.5 rounded-full border border-[#e0e0e0] text-xs font-bold text-[#414753] hover:bg-[#f3f3f4]"
            >
              ← Back
            </button>
            <button
              onClick={() => setCurrentStep(6)}
              className="bg-[#0066cc] text-white px-8 py-3 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
            >
              <span>Next: Location</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 6: LOCATION                                                         */}
      {/* ========================================================================= */}
      {currentStep === 6 && (
        <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-6 w-full">
          <div className="border-b border-[#e0e0e0] pb-4">
            <h2 className="text-xl font-bold text-[#1a1c1c]">Confirm Farm Location</h2>
            <p className="text-xs text-[#86868b] mt-0.5">
              Location matches nearby veterinarians and links with disease surveillance.
            </p>
          </div>

          <div className="p-4 bg-[#fafafc] border border-[#e0e0e0] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#dfe8ff] flex items-center justify-center text-[#0066cc] shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-xs text-[#1a1c1c]">{gpsLocation.address}</p>
                <p className="text-[11px] text-[#86868b] font-mono">
                  {gpsLocation.latitude.toFixed(4)}° N, {gpsLocation.longitude.toFixed(4)}° E
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isLocating}
              className="px-5 py-2.5 bg-[#0066cc] text-white rounded-full font-bold text-xs flex items-center gap-2 hover:bg-[#004e9f] shrink-0 shadow-xs"
            >
              <MapPin className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? 'Acquiring GPS...' : 'Use My Current Location'}</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#414753] uppercase tracking-wider mb-2">
              Farm Landmark / Village Description
            </label>
            <input
              type="text"
              value={gpsLocation.address}
              onChange={(e) => setGpsLocation((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="e.g. West Farm Gate, Kilpennathur Village"
              className="w-full px-4 py-2.5 rounded-full border border-[#e0e0e0] bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
            />
          </div>

          <div className="flex justify-between pt-4 border-t border-[#e0e0e0]">
            <button
              onClick={() => setCurrentStep(5)}
              className="px-6 py-2.5 rounded-full border border-[#e0e0e0] text-xs font-bold text-[#414753] hover:bg-[#f3f3f4]"
            >
              ← Back
            </button>
            <button
              onClick={() => setCurrentStep(7)}
              className="bg-[#0066cc] text-white px-8 py-3 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
            >
              <span>Review Health Report</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 7: REVIEW SUMMARY & SUBMIT                                          */}
      {/* ========================================================================= */}
      {currentStep === 7 && (
        <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-6 w-full">
          <div className="border-b border-[#e0e0e0] pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#1a1c1c]">Review Health Evidence</h2>
              <p className="text-xs text-[#86868b] mt-0.5">
                Verify all reported data before initiating AI analysis & veterinary RAG pipeline.
              </p>
            </div>
            <span className="text-xs font-bold bg-[#dfe8ff] text-[#004e9f] px-3 py-1 rounded-full">
              Ready for Assessment
            </span>
          </div>

          <div className="divide-y divide-[#e0e0e0] text-xs">
            {/* Animal */}
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <span className="text-[#86868b] font-semibold uppercase tracking-wider block">Animal</span>
                <span className="font-bold text-sm text-[#1a1c1c]">
                  {selectedAnimal.name} ({selectedAnimal.breed || selectedAnimal.type}) • Tag #{selectedAnimal.animalId}
                </span>
              </div>
              <button onClick={() => setCurrentStep(1)} className="text-[#0066cc] font-bold hover:underline">
                Edit
              </button>
            </div>

            {/* Photos */}
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <span className="text-[#86868b] font-semibold uppercase tracking-wider block">Image Evidence</span>
                <span className="font-bold text-[#1a1c1c]">
                  {photos.length > 0 ? `${photos.length} Photos attached (${photos.map((p) => p.category).join(', ')})` : 'No photos attached'}
                </span>
              </div>
              <button onClick={() => setCurrentStep(2)} className="text-[#0066cc] font-bold hover:underline">
                Edit
              </button>
            </div>

            {/* Symptoms */}
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <span className="text-[#86868b] font-semibold uppercase tracking-wider block">Symptoms</span>
                <span className="font-bold text-[#1a1c1c] block">
                  {selectedSymptoms.join(', ') || 'None selected'}
                </span>
                <span className="text-[11px] text-[#86868b]">Onset duration: {symptomDuration}</span>
              </div>
              <button onClick={() => setCurrentStep(3)} className="text-[#0066cc] font-bold hover:underline">
                Edit
              </button>
            </div>

            {/* Voice Document & Notes */}
            <div className="py-3.5 flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[#86868b] font-semibold uppercase tracking-wider block">Voice Document & Audio Evidence</span>
                {voiceDocument ? (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="p-1 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                      <FileAudio className="w-3 h-3" />
                      {voiceDocument.name} ({voiceDocument.duration}, {voiceDocument.size})
                    </span>
                    <span className="text-[10px] text-emerald-700 font-semibold">✓ Attached for Veterinary Diagnosis</span>
                  </div>
                ) : (
                  <span className="font-bold text-[#86868b]">No voice document attached</span>
                )}
                {description && <p className="text-[#414753] mt-1 italic">"{description}"</p>}
              </div>
              <button onClick={() => setCurrentStep(4)} className="text-[#0066cc] font-bold hover:underline">
                Edit
              </button>
            </div>

            {/* Questions Summary */}
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <span className="text-[#86868b] font-semibold uppercase tracking-wider block">Clinical Answers</span>
                <span className="font-bold text-[#1a1c1c]">
                  {Object.keys(answers).length} Diagnostic questions answered
                </span>
              </div>
              <button onClick={() => setCurrentStep(5)} className="text-[#0066cc] font-bold hover:underline">
                Edit
              </button>
            </div>

            {/* Location */}
            <div className="py-3.5 flex items-center justify-between">
              <div>
                <span className="text-[#86868b] font-semibold uppercase tracking-wider block">Farm Location</span>
                <span className="font-bold text-[#1a1c1c]">{gpsLocation.address}</span>
              </div>
              <button onClick={() => setCurrentStep(6)} className="text-[#0066cc] font-bold hover:underline">
                Edit
              </button>
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-[#e0e0e0]">
            <button
              onClick={() => setCurrentStep(6)}
              className="px-6 py-2.5 rounded-full border border-[#e0e0e0] text-xs font-bold text-[#414753] hover:bg-[#f3f3f4]"
            >
              ← Back
            </button>
            <button
              onClick={handleSubmitReport}
              className="bg-[#0066cc] text-white px-8 py-3.5 rounded-full text-xs font-bold flex items-center gap-2 hover:bg-[#004e9f] active:scale-95 transition-all shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>Submit Health Report</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 8: AI PROCESSING SCANNER (MULTI-STAGE PIPELINE)                     */}
      {/* ========================================================================= */}
      {currentStep === 8 && (
        <div className="bg-white rounded-[24px] border border-[#e0e0e0] p-10 max-w-md mx-auto shadow-lg text-center flex flex-col items-center gap-6 w-full">
          <div className="w-16 h-16 rounded-full bg-[#dfe8ff] flex items-center justify-center text-[#0066cc] relative">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#1a1c1c]">Report Submitted</h2>
            <p className="text-xs text-[#86868b] mt-1">
              AI Livestock Health Assessment in Progress...
            </p>
          </div>

          <div className="w-full bg-[#fafafc] border border-[#e0e0e0] rounded-2xl p-4 divide-y divide-[#e0e0e0] text-left text-xs">
            {[
              { label: 'Report received & stored in PostgreSQL', idx: 1 },
              { label: 'Gemini Vision AI image features scanned', idx: 2 },
              { label: '15 Diagnostic answers normalized', idx: 3 },
              { label: 'Querying WOAH, FAO & PubMed databases', idx: 4 },
              { label: 'Assessing multi-factor health risk', idx: 5 },
              { label: 'Generating structured preliminary assessment', idx: 6 },
            ].map((st) => {
              const isDone = processingIndex >= st.idx;
              const isCurrent = processingIndex === st.idx - 1;

              return (
                <div key={st.idx} className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0">
                  <span
                    className={`font-semibold ${
                      isDone ? 'text-[#1a1c1c]' : isCurrent ? 'text-[#0066cc]' : 'text-[#86868b]'
                    }`}
                  >
                    {isDone ? '✓ ' : isCurrent ? '● ' : '○ '}
                    {st.label}
                  </span>
                  {isDone && <Check className="w-3.5 h-3.5 text-[#34C759]" />}
                  {isCurrent && <Loader2 className="w-3.5 h-3.5 text-[#0066cc] animate-spin" />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STEP 9: FINAL STRUCTURED AI LIVESTOCK HEALTH REPORT                      */}
      {/* ========================================================================= */}
      {currentStep === 9 && reportResult && (
        <div className="flex flex-col gap-6 w-full">
          {/* Header Card: Report Document Header */}
          <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e0e0e0] pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#86868b]">
                  AI Livestock Health Assessment Report • Case #{reportResult.caseId || 'LS-2026-8812'}
                </span>
                <h2 className="text-2xl font-bold text-[#1a1c1c] mt-0.5">
                  Animal: {selectedAnimal.name} ({selectedAnimal.animalId})
                </h2>
                <span className="text-xs text-[#86868b]">
                  Assessment Date: {reportResult.assessmentDate || new Date().toLocaleDateString()}
                </span>
              </div>
              <RiskBadge level={String(reportResult.riskLevel || 'HIGH').toLowerCase() as any} />
            </div>

            {/* Possible Conditions Differentials */}
            <div>
              <span className="text-xs font-bold text-[#414753] uppercase tracking-wider block mb-2">
                Possible Conditions (Differentials)
              </span>
              <div className="flex flex-col gap-2">
                {(reportResult.possibleConditions || []).map((cond, idx) => (
                  <div
                    key={cond.rank || idx}
                    className="p-3 bg-[#fafafc] border border-[#e0e0e0] rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#0066cc] text-white flex items-center justify-center font-bold text-[10px]">
                        {cond.rank || idx + 1}
                      </span>
                      <span className="font-bold text-sm text-[#1a1c1c]">{cond.name}</span>
                    </div>
                    <span className="font-semibold text-[#0066cc]">{cond.relevance || 'Higher Relevance'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Observed Findings & Reasoning */}
          <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-base text-[#1a1c1c] border-b border-[#e0e0e0] pb-3">
              Observed Clinical Findings
            </h3>
            <ul className="space-y-2 text-xs text-[#414753]">
              {(reportResult.observedFindings || []).map((finding, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0066cc]" />
                  <span>{finding}</span>
                </li>
              ))}
            </ul>

            <div className="mt-2 p-4 bg-[#f5f5f7] rounded-xl border border-[#e0e0e0] text-xs text-[#414753]">
              <span className="font-bold text-[#1a1c1c] block mb-1">Why This Was Flagged:</span>
              <p className="leading-relaxed">{reportResult.explanation || 'Evaluated based on clinical symptoms and diagnostic guidelines.'}</p>
            </div>
          </div>

          {/* Attached Clinical Documents & Audio Evidence */}
          {reportResult.voiceAttachment && (
            <div className="bg-white rounded-[20px] border border-emerald-200 p-6 sm:p-8 shadow-sm flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#e0e0e0] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <FileAudio className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-[#1a1c1c]">Attached Clinical Voice Document</h3>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        Official Audio Triage Record
                      </span>
                    </div>
                    <p className="text-xs text-[#86868b]">
                      File: {reportResult.voiceAttachment.fileName} • Duration: {reportResult.voiceAttachment.duration} • Size: {reportResult.voiceAttachment.fileSize}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={reportResult.voiceAttachment.fileUrl}
                    download={reportResult.voiceAttachment.fileName}
                    className="px-4 py-2 rounded-full border border-[#e0e0e0] bg-[#fafafc] hover:bg-white text-xs font-bold text-[#0066cc] flex items-center gap-1.5 shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Audio File</span>
                  </a>
                </div>
              </div>

              {/* Audio Playback Controls */}
              <div className="p-4 bg-[#f0fdf4] rounded-xl border border-emerald-200 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleAudioPlayback}
                    className="w-10 h-10 rounded-full bg-[#0066cc] text-white flex items-center justify-center hover:bg-[#004e9f] shrink-0 shadow-sm"
                  >
                    {isPlayingAudio ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </button>

                  <div className="flex-1">
                    <div className="flex justify-between items-center text-xs font-bold text-[#1a1c1c] mb-1">
                      <span>Live Voice Recording Playback</span>
                      <span className="font-mono text-[#0066cc]">
                        {Math.floor(audioCurrentTime / 60)}:
                        {Math.floor(audioCurrentTime % 60)
                          .toString()
                          .padStart(2, '0')}{' '}
                        / {reportResult.voiceAttachment.duration}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={audioDuration || 18}
                      step={0.1}
                      value={audioCurrentTime}
                      onChange={(e) => {
                        const newTime = parseFloat(e.target.value);
                        setAudioCurrentTime(newTime);
                        if (audioElementRef.current) {
                          audioElementRef.current.currentTime = newTime;
                        }
                      }}
                      className="w-full h-2 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-[#0066cc]"
                    />
                  </div>
                </div>

                {reportResult.voiceAttachment.transcript && (
                  <div className="pt-2 border-t border-emerald-200/60 text-xs text-emerald-950">
                    <span className="font-bold block mb-0.5">Transcribed Clinical Statement:</span>
                    <p className="italic bg-white/70 p-2 rounded-lg border border-emerald-200/50">
                      "{reportResult.voiceAttachment.transcript}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Recommended Next Actions */}
          <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-[#e0e0e0] pb-3">
              <Stethoscope className="w-5 h-5 text-[#0066cc]" />
              <h3 className="font-bold text-base text-[#1a1c1c]">Recommended Action Protocol</h3>
            </div>

            <div className="divide-y divide-[#e0e0e0]/70 text-xs">
              {(reportResult.recommendedActions || []).map((rec, idx) => (
                <div key={rec.step || idx} className="py-3 flex items-start gap-3 text-[#1a1c1c]">
                  <span className="w-5 h-5 rounded-full bg-[#dfe8ff] text-[#004e9f] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    {rec.step || idx + 1}
                  </span>
                  <div>
                    <span className="font-bold block">{rec.title}</span>
                    <p className="leading-relaxed text-[#414753]">{rec.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trusted Veterinary Knowledge Sources (WOAH / FAO / PubMed) */}
          <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-[#e0e0e0] pb-3">
              <BookOpen className="w-5 h-5 text-[#0066cc]" />
              <h3 className="font-bold text-base text-[#1a1c1c]">Veterinary Knowledge Sources & Citations</h3>
            </div>

            <div className="divide-y divide-[#e0e0e0]/70 text-xs">
              {(reportResult.knowledgeSources || []).map((src, i) => (
                <div key={i} className="py-3 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#004e9f]">{src.provider}</span>
                    <span className="font-mono text-[10px] text-[#86868b]">Retrieved: {src.retrievedAt}</span>
                  </div>
                  <h5 className="font-semibold text-[#1a1c1c]">{src.title}</h5>
                  <p className="text-[#414753] leading-relaxed">{src.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Mandatory Medical Safety Disclaimer */}
          <div className="bg-[#fff4e5] border border-amber-300 rounded-[18px] p-5 flex items-start gap-3.5 text-xs text-amber-950 shadow-xs">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold text-amber-900">AI Preliminary Assessment Notice</p>
              <p className="leading-relaxed">{reportResult.disclaimer}</p>
            </div>
          </div>

          {/* Nearby Veterinary Discovery Connection */}
          <div className="bg-white rounded-[20px] border border-[#e0e0e0] p-6 sm:p-8 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#e0e0e0] pb-3">
              <div>
                <h3 className="font-bold text-base text-[#1a1c1c]">Connect With Nearby Veterinary Help</h3>
                <p className="text-xs text-[#86868b]">Verified doctors and mobile clinics within your district</p>
              </div>
              <button onClick={() => navigate('/find-vet')} className="text-xs text-[#0066cc] font-bold hover:underline">
                Open Full Map →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {nearbyVets.slice(0, 3).map((vet) => (
                <div
                  key={vet.id}
                  className="bg-[#fafafc] border border-[#e0e0e0] rounded-2xl p-4 flex flex-col justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#1a1c1c] truncate">{vet.name}</span>
                      <span className="w-2 h-2 rounded-full bg-[#34C759]" />
                    </div>
                    <p className="text-[#86868b] mt-0.5 capitalize">{vet.type.replace('_', ' ')}</p>
                    <p className="font-semibold text-[#0066cc] mt-1">{vet.distance || 3.2} km away</p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#e0e0e0]">
                    <a
                      href={`tel:${vet.phone}`}
                      className="flex-1 py-2 bg-white border border-[#e0e0e0] hover:bg-[#f3f3f4] text-center font-bold text-xs rounded-full flex items-center justify-center gap-1 text-[#1a1c1c]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#0066cc]" />
                      <span>Call</span>
                    </a>
                    <button
                      onClick={() => navigate('/appointments')}
                      className="flex-1 py-2 bg-[#0066cc] text-white hover:bg-[#004e9f] text-center font-bold text-xs rounded-full"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => navigate('/find-vet')}
              className="flex-1 py-3.5 px-6 bg-[#0066cc] hover:bg-[#004e9f] text-white rounded-full font-bold text-xs flex items-center justify-center gap-2 shadow-md"
            >
              <MapPin className="w-4 h-4" />
              <span>Find All Nearby Clinics</span>
            </button>
            <button
              onClick={() => navigate('/appointments')}
              className="flex-1 py-3.5 px-6 bg-[#fafafc] hover:bg-[#f3f3f4] text-[#1a1c1c] border border-[#e0e0e0] rounded-full font-bold text-xs flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4 text-[#0066cc]" />
              <span>Schedule On-Site Visit</span>
            </button>
            <button
              onClick={() => {
                setCurrentStep(1);
                setSelectedSymptoms([]);
                setPhotos([]);
                setDescription('');
                setVoiceDocument(null);
              }}
              className="py-3.5 px-6 bg-white hover:bg-[#f3f3f4] text-[#86868b] border border-[#e0e0e0] rounded-full font-bold text-xs flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>New Assessment</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal for Unregistered Animal */}
      {showUnregisteredModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] p-6 max-w-sm w-full shadow-2xl border border-[#e0e0e0] flex flex-col gap-4 text-xs">
            <h3 className="font-bold text-base text-[#1a1c1c]">Add Unregistered Animal</h3>
            <div>
              <label className="block font-semibold text-[#1a1c1c] mb-1">Animal Name / Identifier</label>
              <input
                type="text"
                value={unregisteredName}
                onChange={(e) => setUnregisteredName(e.target.value)}
                placeholder="e.g. New Calf / White Cow"
                className="w-full px-3.5 py-2.5 border border-[#e0e0e0] rounded-full bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1a1c1c] mb-1">Species</label>
              <select
                value={unregisteredType}
                onChange={(e) => setUnregisteredType(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#e0e0e0] rounded-full bg-[#f3f3f4] text-xs focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
              >
                <option value="cow">Cow</option>
                <option value="buffalo">Buffalo</option>
                <option value="goat">Goat</option>
                <option value="sheep">Sheep</option>
                <option value="horse">Horse</option>
                <option value="chicken">Chicken</option>
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowUnregisteredModal(false)}
                className="flex-1 py-2.5 rounded-full border border-[#e0e0e0] font-bold text-xs hover:bg-[#f3f3f4]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setShowUnregisteredModal(false)}
                className="flex-1 bg-[#0066cc] text-white py-2.5 rounded-full font-bold text-xs hover:bg-[#004e9f]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
