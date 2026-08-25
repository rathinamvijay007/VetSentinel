// ============================================
// PashuCare — Core Type Definitions
// ============================================

// --- Enums ---

export type AnimalType = 'cow' | 'buffalo' | 'goat' | 'sheep' | 'chicken' | 'horse' | 'pig' | 'dog' | 'other';
export type AnimalGender = 'male' | 'female';
export type HealthStatus = 'healthy' | 'under_treatment' | 'needs_attention' | 'critical';
export type CaseStatus =
  | 'submitted'
  | 'ai_assessment'
  | 'vet_assigned'
  | 'visit_scheduled'
  | 'under_examination'
  | 'confirmed'
  | 'resolved';
export type RiskLevel = 'low' | 'medium' | 'high';
export type AlertType = 'disease' | 'vaccination' | 'seasonal';
export type AppointmentStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled' | 'rescheduled';
export type VetType = 'government' | 'private' | 'pashu_sakhi' | 'mobile_unit';
export type Language = 'en' | 'ta' | 'hi' | 'mr' | 'te' | 'kn';
export type TextSize = 'normal' | 'large' | 'extra-large';

// --- Core Models ---

export interface FarmerProfile {
  id: string;
  name: string;
  phone: string;
  village: string;
  district: string;
  state: string;
  farmLocation: GeoLocation;
  preferredLanguage: Language;
  totalAnimals: number;
  registeredAnimals: number;
  avatarUrl?: string;
  emergencyContact?: string;
  createdAt: string;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  address?: string;
  village?: string;
  district?: string;
}

export interface Animal {
  id: string;
  farmerId: string;
  type: AnimalType;
  breed: string;
  name: string;
  age: number;
  gender: AnimalGender;
  animalId: string; // government tag ID
  photoUrl?: string;
  weight?: number;
  location?: GeoLocation;
  status: HealthStatus;
  nextFollowUp?: string;
  nextVaccination?: string;
  additionalDetails?: string;
  createdAt: string;
}

export interface Vaccination {
  id: string;
  animalId: string;
  name: string;
  date: string;
  nextDue?: string;
  completed: boolean;
  vetName?: string;
}

export interface MedicalHistoryEntry {
  id: string;
  animalId: string;
  date: string;
  condition: string;
  treatment: string;
  status: 'completed' | 'ongoing';
  vetName?: string;
  notes?: string;
}

// --- Symptom ---

export interface Symptom {
  id: string;
  key: string;
  icon: string;
  labelKey: string; // translation key
}

// --- Cases ---

export interface Case {
  id: string;
  caseNumber: string;
  farmerId: string;
  animalId: string;
  animalName: string;
  animalType: AnimalType;
  symptoms: string[];
  photos: string[];
  voiceRecordingUrl?: string;
  voiceTranscript?: string;
  location?: GeoLocation;
  description?: string;
  status: CaseStatus;
  riskLevel?: RiskLevel;
  aiAssessment?: AIAssessment;
  assignedVetId?: string;
  assignedVetName?: string;
  timeline: CaseTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface CaseTimelineEntry {
  id: string;
  stage: CaseStatus;
  title: string;
  description: string;
  date: string;
  time: string;
  completed: boolean;
  current: boolean;
}

// --- AI ---

export interface AIAssessment {
  caseId: string;
  possibleCondition: string;
  riskLevel: RiskLevel;
  confidence: number;
  recommendations: AIRecommendation[];
  disclaimer: string;
  analyzedAt: string;
}

export interface AIRecommendation {
  icon: string;
  text: string;
  priority: 'high' | 'medium' | 'low';
}

export interface AIFollowUpQuestion {
  id: string;
  question: string;
  options: string[];
  allowVoice?: boolean;
}

export interface KnowledgeSourceItem {
  provider: string;
  title: string;
  summary: string;
  sourceUrl: string;
  retrievedAt: string;
  relevanceScore: number;
}

export interface DiseaseDifferential {
  rank: number;
  name: string;
  relevance: string;
  confidenceTier: string;
}

export interface FullHealthReport {
  caseId: string;
  animalId: string | number;
  assessmentDate: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  possibleConditions: DiseaseDifferential[];
  observedFindings: string[];
  explanation: string;
  recommendedActions: {
    step: number;
    title: string;
    action: string;
    priority: string;
  }[];
  knowledgeSources: KnowledgeSourceItem[];
  voiceAttachment?: {
    fileName: string;
    fileUrl: string;
    duration: string;
    fileSize: string;
    transcript?: string;
  };
  disclaimer: string;
}

export interface AIAdditionalImageRequest {
  id: string;
  instruction: string;
  bodyPart: string;
}

// --- Veterinary ---

export interface Vet {
  id: string;
  name: string;
  type: VetType;
  phone: string;
  address: string;
  location: GeoLocation;
  distance?: number;
  travelTime?: string;
  isOpen: boolean;
  services: string[];
  rating?: number;
  photoUrl?: string;
  openHours?: string;
}

export interface VetAvailability {
  vetId: string;
  date: string;
  slots: TimeSlot[];
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

// --- Appointments ---

export interface Appointment {
  id: string;
  caseId?: string;
  farmerId: string;
  vetId: string;
  vetName: string;
  vetClinicName: string;
  vetPhone: string;
  vetLocation: GeoLocation;
  animalId: string;
  animalName: string;
  animalType: AnimalType;
  date: string;
  time: string;
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
}

// --- Alerts ---

export interface Alert {
  id: string;
  type: AlertType;
  title: string;
  description: string;
  severity: RiskLevel;
  distance?: number;
  animalName?: string;
  animalId?: string;
  recommendations?: string[];
  date: string;
  read: boolean;
  location?: GeoLocation;
}

// --- Accessibility ---

export interface AccessibilitySettings {
  textSize: TextSize;
  voiceAssistance: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}

// --- Auth ---

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  phone: string;
  password: string;
  village: string;
  district: string;
  state: string;
  farmLocation?: GeoLocation;
  preferredLanguage: Language;
}

export interface AuthResponse {
  token: string;
  role?: 'FARMER' | 'VET' | 'GOVERNMENT';
  farmer: FarmerProfile;
}

// --- Report Wizard State ---

export interface ReportWizardState {
  currentStep: number;
  selectedAnimalId: string | null;
  selectedSymptoms: string[];
  photos: string[];
  voiceRecordingUrl: string | null;
  voiceTranscript: string | null;
  location: GeoLocation | null;
  description: string;
  isSubmitting: boolean;
}

// --- API Response ---

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

// --- AI Daily Livestock Intelligence Hub Types ---

export interface IntelligenceSourceMeta {
  id: string;
  name: string;
  slug: string;
  source_type: 'GOVERNMENT_OFFICIAL' | 'RESEARCH_INSTITUTE' | 'INTERNATIONAL_BODY';
  trust_tier: 'TIER_1' | 'TIER_2' | 'TIER_3';
  authority: string;
  url: string;
  country: string;
  last_fetched_at?: string;
}

export interface DiseaseOutbreakEvent {
  id: string;
  disease_name: string;
  scientific_name?: string;
  affected_species: string[];
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'CONFIRMED' | 'UNDER_INVESTIGATION' | 'CONTAINED' | 'VACCINATION_DRIVE';
  state: string;
  district: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  radius_code: 'VERY_NEAR' | 'NEAR' | 'REGIONAL' | 'GENERAL';
  radius_label: string;
  reported_cases: number;
  confirmed_date: string;
  verified_sources_count: number;
  sources: {
    name: string;
    authority: string;
    url: string;
    trust_tier: string;
    source_type: string;
  }[];
  farmer_friendly_summary: string;
  symptoms_vernacular: string[];
  prevention_sop: string[];
}

export interface LivestockAdvisoryItem {
  id: string;
  title: string;
  category: 'OUTBREAK' | 'GOVERNMENT' | 'VACCINATION' | 'SEASONAL' | 'GLOBAL';
  priority: 'CRITICAL' | 'WARNING' | 'INFORMATION' | 'REMINDER';
  affected_species: string[];
  target_state: string;
  target_district?: string;
  latitude?: number;
  longitude?: number;
  distance_km: number;
  radius_code: 'VERY_NEAR' | 'NEAR' | 'REGIONAL' | 'GENERAL';
  radius_label: string;
  ai_summary: string;
  action_checklist: string[];
  source_name: string;
  source_url: string;
  source_trust_badge: string;
  sources_confirmed_count: number;
  published_date: string;
}

export interface HealthTipItem {
  id: string;
  title: string;
  season: string;
  species: string;
  why_it_matters: string;
  what_to_do: string[];
  when_to_call_vet: string;
  source: string;
}

export interface VaccinationCampaignItem {
  id: string;
  disease_target: string;
  scheme_name: string;
  target_species: string[];
  eligible_age: string;
  start_date: string;
  end_date: string;
  state: string;
  district?: string;
  cost: string;
  authority: string;
  guidelines_summary: string;
}

export interface PersonalizedRiskAnalysis {
  score: number;
  level: 'HIGH' | 'MEDIUM' | 'LOW';
  label: string;
  primary_threat?: string;
  summary: string;
  factors: string[];
}

export interface DailyBriefData {
  title: string;
  greeting_name: string;
  summary: string;
  metrics: {
    relevant_updates: number;
    nearby_alerts: number;
    vaccination_campaigns: number;
    preventive_tips: number;
    sources_analyzed: number;
  };
  generated_at: string;
}

export interface PipelineTelemetry {
  status: string;
  last_updated: string;
  sources_checked: number;
  articles_ingested: number;
  duplicates_removed: number;
  execution_time_ms: number;
  step_logs?: string[];
}

export interface IntelligenceDashboardData {
  farmer: {
    name: string;
    village?: string;
    district?: string;
    latitude: number;
    longitude: number;
    registered_species: string[];
  };
  daily_brief: DailyBriefData;
  risk_analysis: PersonalizedRiskAnalysis;
  disease_events: DiseaseOutbreakEvent[];
  advisories: LivestockAdvisoryItem[];
  health_tips: HealthTipItem[];
  vaccination_campaigns: VaccinationCampaignItem[];
  sources: IntelligenceSourceMeta[];
  pipeline_telemetry: PipelineTelemetry;
}
