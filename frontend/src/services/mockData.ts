// ============================================
// PashuCare — Mock Data (Realistic Indian Farmer Scenario)
// ============================================

import type {
  FarmerProfile,
  Animal,
  Case,
  Vet,
  Appointment,
  Alert,
  Vaccination,
  MedicalHistoryEntry,
  AIFollowUpQuestion,
  VetAvailability,
  CaseTimelineEntry,
} from '../types';

// --- Farmer ---

export const mockFarmer: FarmerProfile = {
  id: 'farmer_001',
  name: 'Ravi Kumar',
  phone: '+91 98765 43210',
  village: 'Thiruvannamalai',
  district: 'Thiruvannamalai',
  state: 'Tamil Nadu',
  farmLocation: { latitude: 12.2253, longitude: 79.0747, village: 'Thiruvannamalai', district: 'Thiruvannamalai' },
  preferredLanguage: 'en',
  totalAnimals: 28,
  registeredAnimals: 28,
  createdAt: '2025-03-15',
};

// --- Animals (Rich Stock Datasets — 28 head, premium Indian livestock) ---

const COW_SAHIWAL = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=400&q=80';
const COW_GIR = 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=400&q=80';
const COW_KANGAYAM = 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=400&q=80';
const COW_HOLSTEIN = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=400&q=80';
const COW_JERSEY = 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=400&q=80';
const BUFFALO_MURRAH = 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=400&q=80';
const GOAT_BOER = 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=400&q=80';
const SHEEP_MADRAS = 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=400&q=80';
const COW_SINDHI = 'https://images.unsplash.com/photo-1535083783855-76ae62b2914e?auto=format&fit=crop&w=400&q=80';
const COW_GENERIC_LIGHT = 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=400&q=80';

export const mockAnimals: Animal[] = [
  // Exactly the names/IDs seen in My Animals screenshot — ensures no broken image
  { id: 'animal_e2e_6328', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-6328', age: 4, gender: 'female', animalId: 'TAG-E2E-428295', weight: 385, status: 'under_treatment', photoUrl: COW_SAHIWAL, createdAt: '2025-02-10' },
  { id: 'animal_1787640057', farmerId: 'farmer_001', type: 'cow', breed: 'Gir', name: 'Lakshmi-1787640057', age: 4, gender: 'female', animalId: 'TAG-TN-GIR-1787640057', weight: 360, status: 'healthy', photoUrl: COW_GIR, createdAt: '2024-11-02' },
  { id: 'animal_e2e_5706', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-5706', age: 4, gender: 'female', animalId: 'TAG-E2E-645986', weight: 390, status: 'under_treatment', photoUrl: COW_SAHIWAL, createdAt: '2025-02-12' },
  { id: 'animal_e2e_5137', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-5137', age: 4, gender: 'female', animalId: 'TAG-E2E-917978', weight: 375, status: 'under_treatment', photoUrl: COW_SAHIWAL, createdAt: '2025-02-14' },
  { id: 'animal_e2e_5923', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-5923', age: 4, gender: 'female', animalId: 'TAG-E2E-796862', weight: 395, status: 'under_treatment', photoUrl: COW_GENERIC_LIGHT, createdAt: '2025-02-15' },
  { id: 'animal_e2e_7403', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-7403', age: 4, gender: 'female', animalId: 'TAG-E2E-497345', weight: 388, status: 'under_treatment', photoUrl: COW_SAHIWAL, createdAt: '2025-02-18' },
  { id: 'animal_1787634495', farmerId: 'farmer_001', type: 'cow', breed: 'Gir', name: 'Lakshmi-1787634495', age: 4, gender: 'female', animalId: 'TAG-TN-GIR-1787634495', weight: 355, status: 'healthy', photoUrl: COW_GIR, createdAt: '2024-10-22' },
  { id: 'animal_1787634460', farmerId: 'farmer_001', type: 'cow', breed: 'Gir', name: 'Kamadhenu-1787634460', age: 4, gender: 'female', animalId: 'TN-GIR-1787634460', weight: 370, status: 'needs_attention', photoUrl: COW_SINDHI, createdAt: '2024-10-23' },
  { id: 'animal_1787634332', farmerId: 'farmer_001', type: 'cow', breed: 'Kangayam', name: 'Surabhi-1787634332', age: 3, gender: 'female', animalId: 'TAG-TN-KANG-1787634332', weight: 340, status: 'needs_attention', photoUrl: COW_KANGAYAM, createdAt: '2024-10-25' },
  { id: 'animal_1787634262', farmerId: 'farmer_001', type: 'cow', breed: 'Kangayam', name: 'Surabhi-1787634262', age: 3, gender: 'female', animalId: 'TAG-TN-KANG-1787634262', weight: 335, status: 'needs_attention', photoUrl: COW_KANGAYAM, createdAt: '2024-10-26' },
  { id: 'animal_1787633880', farmerId: 'farmer_001', type: 'cow', breed: 'Gir', name: 'Lakshmi-1787633880', age: 4, gender: 'female', animalId: 'TAG-TN-GIR-1787633880', weight: 362, status: 'healthy', photoUrl: COW_GIR, createdAt: '2024-10-28' },
  { id: 'animal_1787634228', farmerId: 'farmer_001', type: 'cow', breed: 'Kangayam', name: 'Surabhi-1787634228', age: 3, gender: 'female', animalId: 'TAG-TN-KANG-1787634228', weight: 338, status: 'needs_attention', photoUrl: COW_KANGAYAM, createdAt: '2024-10-27' },
  // Additional herd to reach 28 — diverse premium portraits
  { id: 'animal_013', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-4812', age: 5, gender: 'female', animalId: 'TAG-E2E-481299', weight: 400, status: 'healthy', photoUrl: COW_SAHIWAL, createdAt: '2025-03-01' },
  { id: 'animal_014', farmerId: 'farmer_001', type: 'cow', breed: 'Gir', name: 'Lakshmi-1787633011', age: 5, gender: 'female', animalId: 'TAG-TN-GIR-1787633011', weight: 352, status: 'healthy', photoUrl: COW_GIR, createdAt: '2024-09-14' },
  { id: 'animal_015', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-6231', age: 4, gender: 'female', animalId: 'TAG-E2E-623188', weight: 382, status: 'under_treatment', photoUrl: COW_SAHIWAL, createdAt: '2025-03-03' },
  { id: 'animal_016', farmerId: 'farmer_001', type: 'buffalo', breed: 'Murrah Buffalo', name: 'Kali-1787632100', age: 6, gender: 'female', animalId: 'TAG-TN-BUF-1787632100', weight: 510, status: 'healthy', photoUrl: BUFFALO_MURRAH, createdAt: '2023-08-12' },
  { id: 'animal_017', farmerId: 'farmer_001', type: 'cow', breed: 'Holstein Friesian', name: 'Bessie', age: 4, gender: 'female', animalId: 'TAG-402', weight: 410, status: 'healthy', photoUrl: COW_HOLSTEIN, createdAt: '2024-06-10' },
  { id: 'animal_018', farmerId: 'farmer_001', type: 'buffalo', breed: 'Murrah Buffalo', name: 'Thunder', age: 5, gender: 'male', animalId: 'TAG-118', weight: 520, status: 'healthy', photoUrl: BUFFALO_MURRAH, createdAt: '2024-09-01' },
  { id: 'animal_019', farmerId: 'farmer_001', type: 'goat', breed: 'Boer Goat', name: 'Daisy', age: 2, gender: 'female', animalId: 'TAG-892', weight: 42, status: 'healthy', photoUrl: GOAT_BOER, createdAt: '2025-01-10' },
  { id: 'animal_020', farmerId: 'farmer_001', type: 'cow', breed: 'Gir Cow', name: 'Ganga', age: 6, gender: 'female', animalId: 'TAG-102', weight: 380, status: 'under_treatment', nextFollowUp: '2026-08-27', nextVaccination: '2026-08-27', photoUrl: COW_GIR, createdAt: '2024-06-10' },
  { id: 'animal_021', farmerId: 'farmer_001', type: 'cow', breed: 'Jersey Calf', name: 'Unnamed Calf', age: 1, gender: 'female', animalId: 'TAG-403', weight: 120, status: 'needs_attention', photoUrl: COW_JERSEY, createdAt: '2025-03-01' },
  { id: 'animal_022', farmerId: 'farmer_001', type: 'sheep', breed: 'Madras Red', name: 'Ramu', age: 2, gender: 'male', animalId: 'TAG-505', weight: 30, status: 'healthy', photoUrl: SHEEP_MADRAS, createdAt: '2025-06-01' },
  { id: 'animal_023', farmerId: 'farmer_001', type: 'cow', breed: 'Red Sindhi', name: 'Radha', age: 7, gender: 'female', animalId: 'TAG-209', weight: 360, status: 'healthy', photoUrl: COW_SINDHI, createdAt: '2023-05-15' },
  { id: 'animal_024', farmerId: 'farmer_001', type: 'cow', breed: 'Kangayam', name: 'Meena-1787629901', age: 4, gender: 'female', animalId: 'TAG-TN-KANG-1787629901', weight: 345, status: 'healthy', photoUrl: COW_KANGAYAM, createdAt: '2024-09-02' },
  { id: 'animal_025', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-8122', age: 3, gender: 'female', animalId: 'TAG-E2E-812244', weight: 378, status: 'under_treatment', photoUrl: COW_SAHIWAL, createdAt: '2025-04-10' },
  { id: 'animal_026', farmerId: 'farmer_001', type: 'cow', breed: 'Gir', name: 'Parvati-1787628800', age: 5, gender: 'female', animalId: 'TAG-TN-GIR-1787628800', weight: 368, status: 'needs_attention', photoUrl: COW_GIR, createdAt: '2024-08-20' },
  { id: 'animal_027', farmerId: 'farmer_001', type: 'cow', breed: 'Sahiwal', name: 'E2E-Cow-9041', age: 4, gender: 'female', animalId: 'TAG-E2E-904155', weight: 392, status: 'healthy', photoUrl: COW_GENERIC_LIGHT, createdAt: '2025-05-01' },
  { id: 'animal_028', farmerId: 'farmer_001', type: 'buffalo', breed: 'Murrah Buffalo', name: 'Jamuna-1787627000', age: 7, gender: 'female', animalId: 'TAG-TN-BUF-1787627000', weight: 530, status: 'under_treatment', photoUrl: BUFFALO_MURRAH, createdAt: '2023-05-20' },
];

// --- Vaccinations ---

export const mockVaccinations: Record<string, Vaccination[]> = {
  animal_001: [
    { id: 'v1', animalId: 'animal_001', name: 'FMD', date: '2026-06-15', completed: true, vetName: 'Dr. Arun' },
    { id: 'v2', animalId: 'animal_001', name: 'LSD', date: '2026-07-10', completed: true, vetName: 'Dr. Arun' },
    { id: 'v3', animalId: 'animal_001', name: 'Brucellosis', date: '2026-08-27', completed: false, nextDue: '2026-08-27' },
  ],
  animal_004: [
    { id: 'v1', animalId: 'animal_004', name: 'FMD', date: '2026-06-15', completed: true, vetName: 'Dr. Arun' },
    { id: 'v2', animalId: 'animal_004', name: 'LSD', date: '2026-07-10', completed: true, vetName: 'Dr. Arun' },
    { id: 'v3', animalId: 'animal_004', name: 'Brucellosis', date: '2026-08-27', completed: false, nextDue: '2026-08-27' },
  ],
};

// --- Medical History ---

export const mockMedicalHistory: Record<string, MedicalHistoryEntry[]> = {
  animal_001: [
    { id: 'mh1', animalId: 'animal_001', date: '2026-08-20', condition: 'Routine Checkup', treatment: 'Deworming & Vitamin Complex', status: 'completed', vetName: 'Dr. Arun' },
  ],
  animal_004: [
    { id: 'mh1', animalId: 'animal_004', date: '2026-08-20', condition: 'Skin infection', treatment: 'Topical application + antibiotics', status: 'ongoing', vetName: 'Dr. Arun' },
    { id: 'mh2', animalId: 'animal_004', date: '2026-08-12', condition: 'Fever', treatment: 'Paracetamol injection', status: 'completed', vetName: 'Dr. Priya' },
  ],
};

// --- Cases ---

export const mockCaseTimeline: CaseTimelineEntry[] = [
  { id: 'ct1', stage: 'submitted', title: 'Report submitted', description: 'Farmer reported skin lumps, fever, and reduced appetite.', date: '24 Aug', time: '10:00 AM', completed: true, current: false },
  { id: 'ct2', stage: 'ai_assessment', title: 'AI assessment completed', description: 'Possible high-risk condition detected. Lumpy Skin Disease suspected.', date: '24 Aug', time: '10:20 AM', completed: true, current: false },
  { id: 'ct3', stage: 'vet_assigned', title: 'Veterinarian assigned', description: 'Dr. Arun has been assigned to this case.', date: '24 Aug', time: '11:00 AM', completed: true, current: false },
  { id: 'ct4', stage: 'visit_scheduled', title: 'Visit scheduled', description: 'Dr. Arun will visit tomorrow at 10:00 AM.', date: '24 Aug', time: '11:30 AM', completed: true, current: false },
  { id: 'ct5', stage: 'under_examination', title: 'Under examination', description: 'The veterinarian is examining the animal.', date: '25 Aug', time: '10:00 AM', completed: false, current: true },
  { id: 'ct6', stage: 'confirmed', title: 'Diagnosis confirmed', description: '', date: '', time: '', completed: false, current: false },
  { id: 'ct7', stage: 'resolved', title: 'Case resolved', description: '', date: '', time: '', completed: false, current: false },
];

export const mockCases: Case[] = [
  {
    id: 'case_001', caseNumber: '#1023', farmerId: 'farmer_001', animalId: 'animal_004',
    animalName: 'Ganga', animalType: 'cow',
    symptoms: ['fever', 'skinLumps', 'notEating'],
    photos: ['/placeholder-cow.jpg', '/placeholder-cow2.jpg', '/placeholder-cow3.jpg'],
    voiceTranscript: 'என் மாட்டுக்கு காய்ச்சல் இருக்கு, சாப்பிட மாட்டேங்குது.',
    location: { latitude: 12.2253, longitude: 79.0747, village: 'Thiruvannamalai' },
    status: 'under_examination', riskLevel: 'high',
    aiAssessment: {
      caseId: 'case_001', possibleCondition: 'Lumpy Skin Disease', riskLevel: 'high', confidence: 88,
      recommendations: [
        { icon: '⚠️', text: 'Keep the animal separated.', priority: 'high' },
        { icon: '💧', text: 'Provide clean drinking water.', priority: 'high' },
        { icon: '🚫', text: 'Avoid unnecessary animal movement.', priority: 'medium' },
        { icon: '👨‍⚕️', text: 'Contact a veterinarian.', priority: 'high' },
      ],
      disclaimer: 'This is an AI-assisted preliminary assessment. It is NOT a confirmed diagnosis. A veterinarian must confirm the condition.',
      analyzedAt: '2026-08-24T10:20:00',
    },
    assignedVetId: 'vet_001', assignedVetName: 'Dr. Arun',
    timeline: mockCaseTimeline,
    createdAt: '2026-08-24T10:00:00', updatedAt: '2026-08-24T10:30:00',
  },
];

// --- Vets ---

export const mockVets: Vet[] = [
  {
    id: 'vet_001', name: 'Dr. Arun Veterinary Clinic', type: 'government',
    phone: '+91 94567 12345', address: 'Main Road, Thiruvannamalai',
    location: { latitude: 12.2310, longitude: 79.0780 }, distance: 3.8, travelTime: '12 min',
    isOpen: true, services: ['Livestock consultation', 'Vaccination', 'General treatment', 'Emergency care'],
    rating: 4.5, openHours: '8:00 AM - 6:00 PM',
  },
  {
    id: 'vet_002', name: 'Pashu Sakhi - Meena', type: 'pashu_sakhi',
    phone: '+91 98765 11111', address: 'Near Temple, Kilpennathur',
    location: { latitude: 12.2150, longitude: 79.0650 }, distance: 5.2, travelTime: '18 min',
    isOpen: true, services: ['First aid', 'Vaccination', 'Health checkup'],
    rating: 4.2, openHours: '7:00 AM - 5:00 PM',
  },
  {
    id: 'vet_003', name: 'District Veterinary Hospital', type: 'government',
    phone: '+91 94567 99999', address: 'Hospital Road, Thiruvannamalai',
    location: { latitude: 12.2350, longitude: 79.0820 }, distance: 4.5, travelTime: '15 min',
    isOpen: true, services: ['Surgery', 'X-ray', 'Lab tests', 'Vaccination', 'Emergency care'],
    rating: 4.7, openHours: '24 Hours',
  },
  {
    id: 'vet_004', name: 'Dr. Priya Animal Care', type: 'private',
    phone: '+91 98765 22222', address: 'Bus Stand Road, Thiruvannamalai',
    location: { latitude: 12.2280, longitude: 79.0700 }, distance: 2.1, travelTime: '8 min',
    isOpen: false, services: ['Livestock consultation', 'Vaccination', 'Deworming'],
    rating: 4.3, openHours: '9:00 AM - 5:00 PM',
  },
  {
    id: 'vet_005', name: 'Mobile Veterinary Unit - TN12', type: 'mobile_unit',
    phone: '+91 94567 55555', address: 'Covering: Thiruvannamalai Block',
    location: { latitude: 12.2400, longitude: 79.0900 }, distance: 7.8, travelTime: '25 min',
    isOpen: true, services: ['On-field treatment', 'Vaccination drives', 'AI services'],
    rating: 4.0, openHours: '8:00 AM - 4:00 PM',
  },
];

// --- Vet Availability ---

export const mockVetAvailability: VetAvailability = {
  vetId: 'vet_001',
  date: '2026-08-25',
  slots: [
    { time: '9:00 AM', available: true },
    { time: '9:30 AM', available: true },
    { time: '10:00 AM', available: true },
    { time: '10:30 AM', available: false },
    { time: '11:00 AM', available: true },
    { time: '11:30 AM', available: false },
    { time: '2:00 PM', available: true },
    { time: '2:30 PM', available: true },
    { time: '3:00 PM', available: true },
    { time: '3:30 PM', available: false },
    { time: '4:00 PM', available: true },
  ],
};

// --- Appointments ---

export const mockAppointments: Appointment[] = [
  {
    id: 'apt_001',
    farmerId: 'farmer_001',
    vetId: 'vet_001',
    vetName: 'Dr. Sarah Jenkins',
    vetClinicName: 'Equine Specialist • On-site Farm Call',
    vetPhone: '+91 94567 12345',
    vetLocation: { latitude: 12.2310, longitude: 79.0780 },
    animalId: 'animal_002',
    animalName: 'Thunder (Horse)',
    animalType: 'horse',
    date: '2026-08-25',
    time: '2:00 PM - 3:30 PM',
    reason: 'Emergency Visit — Colic Assessment & Treatment',
    status: 'confirmed',
    createdAt: '2026-08-24',
  },
  {
    id: 'apt_002',
    farmerId: 'farmer_001',
    vetId: 'vet_002',
    vetName: 'Dr. Thomas Vance',
    vetClinicName: 'Livestock Specialist • Clinic Visit',
    vetPhone: '+91 94567 99999',
    vetLocation: { latitude: 12.2350, longitude: 79.0820 },
    animalId: 'animal_001',
    animalName: 'Bessie, Daisy, & 2 others',
    animalType: 'cow',
    date: '2026-08-26',
    time: '10:00 AM - 11:30 AM',
    reason: 'Routine Checkup & Herd Health Exam',
    status: 'confirmed',
    createdAt: '2026-08-24',
  },
  {
    id: 'apt_003',
    farmerId: 'farmer_001',
    vetId: 'vet_003',
    vetName: 'Dr. Emily Chen',
    vetClinicName: 'Poultry & Small Ruminant Expert • On-site Farm Call',
    vetPhone: '+91 94567 88888',
    vetLocation: { latitude: 12.2280, longitude: 79.0710 },
    animalId: 'animal_005',
    animalName: 'Flock A (150 Birds)',
    animalType: 'chicken',
    date: '2026-08-28',
    time: '9:00 AM - 12:00 PM',
    reason: 'Vaccination & Deworming Protocol',
    status: 'confirmed',
    createdAt: '2026-08-24',
  },
  {
    id: 'apt_004',
    farmerId: 'farmer_001',
    vetId: 'vet_002',
    vetName: 'Dr. Thomas Vance',
    vetClinicName: 'District Veterinary Hospital',
    vetPhone: '+91 94567 99999',
    vetLocation: { latitude: 12.2350, longitude: 79.0820 },
    animalId: 'animal_006',
    animalName: 'Barn 2 Pigs',
    animalType: 'pig',
    date: '2026-08-12',
    time: '11:00 AM',
    reason: 'Routine Checkup',
    status: 'completed',
    createdAt: '2026-08-10',
  },
  {
    id: 'apt_005',
    farmerId: 'farmer_001',
    vetId: 'vet_001',
    vetName: 'Dr. Sarah Jenkins',
    vetClinicName: 'Animal Care Clinic',
    vetPhone: '+91 94567 12345',
    vetLocation: { latitude: 12.2310, longitude: 79.0780 },
    animalId: 'animal_007',
    animalName: 'Charlie (Dog)',
    animalType: 'dog',
    date: '2026-07-28',
    time: '04:00 PM',
    reason: 'Vaccination (Rabies Booster)',
    status: 'completed',
    createdAt: '2026-07-25',
  },
  {
    id: 'apt_006',
    farmerId: 'farmer_001',
    vetId: 'vet_002',
    vetName: 'Dr. Thomas Vance',
    vetClinicName: 'Valley View Veterinary',
    vetPhone: '+91 94567 99999',
    vetLocation: { latitude: 12.2350, longitude: 79.0820 },
    animalId: 'animal_001',
    animalName: 'Bessie',
    animalType: 'cow',
    date: '2026-07-15',
    time: '02:30 PM',
    reason: 'Follow-up Treatment',
    status: 'cancelled',
    createdAt: '2026-07-12',
  },
  {
    id: 'apt_007',
    farmerId: 'farmer_001',
    vetId: 'vet_003',
    vetName: 'Dr. Emily Chen',
    vetClinicName: 'Pashu Sakhi Regional Center',
    vetPhone: '+91 94567 88888',
    vetLocation: { latitude: 12.2280, longitude: 79.0710 },
    animalId: 'animal_005',
    animalName: 'Flock B',
    animalType: 'chicken',
    date: '2026-06-02',
    time: '10:00 AM',
    reason: 'Nutritional Consultation',
    status: 'completed',
    createdAt: '2026-05-30',
  },
];

// --- Alerts ---

export const mockAlerts: Alert[] = [
  {
    id: 'alert_001', type: 'disease', title: 'Lumpy Skin Disease detected',
    description: 'Lumpy Skin Disease detected within 10 km of your location.',
    severity: 'high', distance: 8, date: '2026-08-24', read: false,
    location: { latitude: 12.2400, longitude: 79.0900 },
    recommendations: [
      'Isolate sick animals',
      'Avoid unnecessary animal movement',
      'Contact a veterinarian',
    ],
  },
  {
    id: 'alert_002', type: 'vaccination', title: "Ganga's vaccination is due tomorrow",
    description: 'Brucellosis vaccination scheduled for 27 Aug.',
    severity: 'medium', animalName: 'Ganga', animalId: 'animal_004',
    date: '2026-08-24', read: false,
  },
  {
    id: 'alert_003', type: 'seasonal', title: 'Keep livestock shelters dry',
    description: 'Heavy rainfall expected this week. Ensure livestock shelters are waterproof and dry.',
    severity: 'low', date: '2026-08-23', read: true,
  },
  {
    id: 'alert_004', type: 'disease', title: 'FMD outbreak in neighboring district',
    description: 'Foot and Mouth Disease reported in Vellore district. Monitor your animals.',
    severity: 'medium', distance: 45, date: '2026-08-22', read: true,
    recommendations: [
      'Vaccinate all cattle',
      'Avoid animal markets',
      'Report any symptoms immediately',
    ],
  },
];

// --- AI Follow-up Questions ---

export const mockAIQuestions: AIFollowUpQuestion[] = [
  { id: 'q1', question: 'Is Ganga eating normally?', options: ['YES', 'NO', "DON'T KNOW"], allowVoice: true },
  { id: 'q2', question: 'Does the animal have fever?', options: ['YES', 'NO', "DON'T KNOW"], allowVoice: true },
  { id: 'q3', question: 'Is there unusual discharge from nose or eyes?', options: ['YES', 'NO', "DON'T KNOW"], allowVoice: true },
];

// --- Symptom definitions ---

export const symptomDefinitions = [
  { id: 'fever', key: 'fever', icon: '🌡️', labelKey: 'fever' },
  { id: 'notEating', key: 'notEating', icon: '🍽️', labelKey: 'notEating' },
  { id: 'noseDischarge', key: 'noseDischarge', icon: '🤧', labelKey: 'noseDischarge' },
  { id: 'eyeProblem', key: 'eyeProblem', icon: '👁️', labelKey: 'eyeProblem' },
  { id: 'wound', key: 'wound', icon: '🩸', labelKey: 'wound' },
  { id: 'skinLumps', key: 'skinLumps', icon: '🟠', labelKey: 'skinLumps' },
  { id: 'hoofProblem', key: 'hoofProblem', icon: '🦶', labelKey: 'hoofProblem' },
  { id: 'abnormalDung', key: 'abnormalDung', icon: '💩', labelKey: 'abnormalDung' },
  { id: 'swelling', key: 'swelling', icon: '🤕', labelKey: 'swelling' },
  { id: 'weakness', key: 'weakness', icon: '😴', labelKey: 'weakness' },
];
