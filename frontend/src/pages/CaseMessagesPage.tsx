// ============================================
// PashuCare — MODULE 8: 💬 Secure Case-Tied Farmer-Veterinarian Communication
// ID: 5861826288599815112
// ============================================

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Phone, Image, Mic, MicOff, Send,
  CheckCheck, ShieldCheck, FileText, AlertCircle,
  Play, Pause, X, Stethoscope
} from 'lucide-react';
import { caseApi } from '../services/api';
import { useToastStore } from '../stores';
import { useTranslation } from '../i18n';
import { LoadingSpinner } from '../components/ui';
import type { Case } from '../types';

interface Message {
  id: string;
  sender: 'farmer' | 'vet';
  text?: string;
  imageUrl?: string;
  voiceUrl?: string;
  voiceDuration?: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
}

export function CaseMessagesPage() {
  const { t } = useTranslation();
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);

  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);

  // Message Thread State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'farmer',
      text: 'Doctor, the cow is running a 104°F fever and stopped ruminating since yesterday morning.',
      timestamp: 'Yesterday, 09:30 AM',
      status: 'read',
    },
    {
      id: 'm2',
      sender: 'vet',
      text: 'Thank you for reporting. I have reviewed the AI preliminary report for suspected Lumpy Skin Disease differential. Please isolate the animal immediately.',
      timestamp: 'Yesterday, 10:05 AM',
      status: 'read',
    },
    {
      id: 'm3',
      sender: 'vet',
      text: 'Please upload a close-up photo of the muzzle and skin nodules so I can assess before dispatching the mobile unit.',
      timestamp: 'Yesterday, 10:06 AM',
      status: 'read',
    },
    {
      id: 'm4',
      sender: 'farmer',
      imageUrl: 'https://images.unsplash.com/photo-1546445317-29f4545f9d52?auto=format&fit=crop&w=600&q=80',
      text: 'Here is the photo of the neck and shoulder nodules.',
      timestamp: 'Yesterday, 10:20 AM',
      status: 'read',
    },
    {
      id: 'm5',
      sender: 'vet',
      text: 'Acknowledged. The nodules show localized erythema. I have prescribed antiseptic spray and scheduled an on-site visit for tomorrow morning at 10:00 AM.',
      timestamp: 'Today, 08:15 AM',
      status: 'read',
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);

  // Voice Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Audio Playback
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioElementsRef = useRef<Record<string, HTMLAudioElement>>({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load Case Details
  useEffect(() => {
    const id = caseId || '1';
    caseApi.getById(id).then((c) => {
      setCaseData(c || {
        id: '1',
        caseNumber: '#LS-2026-001023',
        farmerId: 'farmer_001',
        animalId: '1',
        animalName: 'Ganga (Indigenous Cow)',
        animalType: 'cow',
        symptoms: ['High Fever', 'Skin Nodules', 'Appetite Loss'],
        photos: [],
        description: 'Bovine patient presenting high fever and nodular skin eruption.',
        status: 'UNDER_TREATMENT',
        createdAt: '2026-08-23',
        updatedAt: '2026-08-24',
        timeline: [],
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [caseId]);

  // Scroll to bottom on message updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, attachedImage]);

  // Start Voice Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const durationStr = `0:${recordingSeconds < 10 ? '0' : ''}${recordingSeconds}`;

        const newMsg: Message = {
          id: `msg_${Date.now()}`,
          sender: 'farmer',
          voiceUrl: audioUrl,
          voiceDuration: durationStr,
          timestamp: 'Just now',
          status: 'sent',
        };

        setMessages((prev) => [...prev, newMsg]);
        addToast({ message: 'Voice message attached and sent to doctor!', type: 'success' });
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      addToast({ message: 'Microphone access denied or unavailable.', type: 'info' });
    }
  };

  // Stop Voice Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    }
  };

  // Play / Pause Inline Audio Note
  const togglePlayAudio = (id: string, url: string) => {
    if (playingAudioId === id) {
      audioElementsRef.current[id]?.pause();
      setPlayingAudioId(null);
      return;
    }

    if (playingAudioId && audioElementsRef.current[playingAudioId]) {
      audioElementsRef.current[playingAudioId].pause();
    }

    if (!audioElementsRef.current[id]) {
      const audio = new Audio(url);
      audio.onended = () => setPlayingAudioId(null);
      audioElementsRef.current[id] = audio;
    }

    audioElementsRef.current[id].play();
    setPlayingAudioId(id);
  };

  // Handle Photo Attachment
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Send Message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachedImage) return;

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      sender: 'farmer',
      text: inputText.trim() || undefined,
      imageUrl: attachedImage || undefined,
      timestamp: 'Just now',
      status: 'sent',
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
    setAttachedImage(null);

    // Simulated doctor response after 2 seconds
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_${Date.now() + 1}`,
          sender: 'vet',
          text: 'Message received. I will check the records and review during the clinic consultation.',
          timestamp: 'Just now',
          status: 'read',
        },
      ]);
    }, 2000);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col w-full max-w-4xl mx-auto h-[85vh] bg-white rounded-[24px] border border-[#e0e0e0] overflow-hidden shadow-md">
      {/* Case Chat Header */}
      <div className="bg-[#f5f5f7] border-b border-[#e0e0e0] p-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/my-cases')}
            className="p-2 rounded-full bg-white border border-[#e0e0e0] text-[#1a1c1c] hover:bg-[#e8e8ea] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0066cc] text-white flex items-center justify-center font-bold text-sm shadow-2xs">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-sm text-[#1a1c1c]">Dr. Arun (Dispensary Officer)</h2>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Vet
                </span>
              </div>
              <p className="text-xs text-[#86868b]">
                Case <strong className="text-[#0066cc]">#{caseData?.caseNumber || 'LS-2026-001023'}</strong> • Patient: <strong className="text-[#1a1c1c]">{caseData?.animalName || 'Ganga (Cow)'}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/my-cases/${caseId || '1'}`)}
            className="hidden sm:flex px-3.5 py-1.5 bg-white border border-[#e0e0e0] hover:bg-[#f3f3f4] text-[#1a1c1c] rounded-full text-xs font-bold items-center gap-1"
          >
            <FileText className="w-3.5 h-3.5 text-[#0066cc]" />
            <span>{t.cases.title}</span>
          </button>
          <a
            href="tel:+919876543210"
            className="px-4 py-2 bg-[#d70015] hover:bg-[#ba1a1a] text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs"
            title="Emergency Vet Hotline"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{t.vet.call} 1962</span>
          </a>
        </div>
      </div>

      {/* Case Notification Pill */}
      <div className="bg-[#dfe8ff]/60 border-b border-[#c3d5ff] px-4 py-2 flex items-center justify-between text-xs text-[#004e9f]">
        <div className="flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-[#0066cc] shrink-0" />
          <span>This conversation is securely logged in the permanent medical file for Case #{caseData?.caseNumber || 'LS-2026-001023'}.</span>
        </div>
        <span className="font-bold uppercase tracking-wider text-[10px] bg-white px-2 py-0.5 rounded-md text-[#0066cc]">
          {caseData?.status || 'UNDER_TREATMENT'}
        </span>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#fafafc]">
        {messages.map((msg) => {
          const isFarmer = msg.sender === 'farmer';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isFarmer ? 'items-end' : 'items-start'} max-w-[85%] ${isFarmer ? 'ml-auto' : 'mr-auto'}`}
            >
              <div
                className={`p-3.5 rounded-[18px] text-xs leading-relaxed space-y-2 shadow-2xs ${
                  isFarmer
                    ? 'bg-[#0066cc] text-white rounded-br-xs'
                    : 'bg-white text-[#1a1c1c] border border-[#e0e0e0] rounded-bl-xs'
                }`}
              >
                {/* Image Attachment */}
                {msg.imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-white/20 max-w-xs">
                    <img src={msg.imageUrl} alt="Case upload" className="w-full h-auto object-cover" />
                  </div>
                )}

                {/* Voice Note Attachment */}
                {msg.voiceUrl && (
                  <div className={`flex items-center gap-3 p-2 rounded-xl ${isFarmer ? 'bg-white/10' : 'bg-[#f3f3f4]'}`}>
                    <button
                      onClick={() => togglePlayAudio(msg.id, msg.voiceUrl!)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        isFarmer ? 'bg-white text-[#0066cc]' : 'bg-[#0066cc] text-white'
                      }`}
                    >
                      {playingAudioId === msg.id ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                    </button>
                    <div>
                      <span className="font-bold block text-[11px]">Voice Medical Note</span>
                      <span className="text-[10px] opacity-80">{msg.voiceDuration || '0:06'}</span>
                    </div>
                  </div>
                )}

                {/* Text Message */}
                {msg.text && <p>{msg.text}</p>}
              </div>

              {/* Timestamp & Read Receipt */}
              <div className="flex items-center gap-1 text-[10px] text-[#86868b] mt-1 px-1">
                <span>{msg.timestamp}</span>
                {isFarmer && <CheckCheck className="w-3 h-3 text-[#0066cc]" />}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview if selected */}
      {attachedImage && (
        <div className="p-3 bg-[#f5f5f7] border-t border-[#e0e0e0] flex items-center gap-3">
          <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#e0e0e0]">
            <img src={attachedImage} alt="Attachment" className="w-full h-full object-cover" />
            <button
              onClick={() => setAttachedImage(null)}
              className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <span className="text-xs text-[#414753] font-semibold">Photo attached. Add a note or click send.</span>
        </div>
      )}

      {/* Voice Recording Live Bar */}
      {isRecording && (
        <div className="p-3 bg-red-50 border-t border-red-200 flex items-center justify-between text-xs text-red-700 animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
            <span className="font-bold">Recording Voice Note... 0:{recordingSeconds < 10 ? '0' : ''}{recordingSeconds}</span>
          </div>
          <button
            onClick={stopRecording}
            className="px-4 py-1.5 bg-red-600 text-white rounded-full font-bold text-xs hover:bg-red-700"
          >
            Send Audio Note
          </button>
        </div>
      )}

      {/* Message Input Footer */}
      <form onSubmit={handleSendMessage} className="p-3.5 bg-white border-t border-[#e0e0e0] flex items-center gap-2 shrink-0">
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={handleImageSelect}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2.5 rounded-full text-[#414753] hover:bg-[#f3f3f4] hover:text-[#1a1c1c] transition-colors"
          title="Attach Clinical Photo"
        >
          <Image className="w-5 h-5 text-[#0066cc]" />
        </button>

        <button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          className={`p-2.5 rounded-full transition-colors ${
            isRecording ? 'bg-red-100 text-red-600' : 'text-[#414753] hover:bg-[#f3f3f4]'
          }`}
          title={isRecording ? 'Stop Recording' : 'Record Voice Note'}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-[#0066cc]" />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Message Dr. Arun regarding symptoms, feeding, or meds..."
          className="flex-1 px-4 py-2.5 bg-[#f3f3f4] border border-[#e0e0e0] rounded-full text-xs text-[#1a1c1c] focus:outline-none focus:ring-2 focus:ring-[#0066cc]"
        />

        <button
          type="submit"
          disabled={!inputText.trim() && !attachedImage}
          className="p-2.5 bg-[#0066cc] disabled:bg-[#86868b]/40 text-white rounded-full hover:bg-[#004e9f] transition-all shadow-2xs shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
