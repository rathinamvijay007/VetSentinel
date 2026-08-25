// ============================================
// PashuCare — English Translations (Complete)
// ============================================

const en = {
  // App
  appName: 'PashuCare',
  appSubtitle: 'Livestock Health & Veterinary Assistance',

  // Navigation
  nav: {
    home: 'Home',
    animals: 'My Animals',
    report: 'Report',
    findVet: 'Find Vet',
    appointments: 'Appointments',
    alerts: 'Alerts',
    profile: 'Profile',
    more: 'More',
    myCases: 'My Cases',
    settings: 'Settings',
  },

  // Greetings
  greeting: {
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
  },
  dashboardSubtitle: 'Your livestock health dashboard',

  // Stats
  stats: {
    totalAnimals: 'Total Animals',
    healthy: 'Healthy',
    underTreatment: 'Under Treatment',
    needsAttention: 'Needs Attention',
  },

  // Status
  status: {
    healthy: 'Healthy',
    under_treatment: 'Under Treatment',
    needs_attention: 'Needs Attention',
    critical: 'Critical',
  },

  // Emergency CTA
  emergency: {
    title: 'IS YOUR ANIMAL SICK?',
    subtitle: 'Report symptoms and get veterinary assistance.',
    reportButton: 'REPORT SICK ANIMAL',
  },

  // Quick Actions
  quickActions: {
    myAnimals: 'My Animals',
    findVet: 'Find Vet',
    appointments: 'Appointments',
    myCases: 'My Cases',
    alerts: 'Alerts',
  },

  // Health Alert
  healthAlert: {
    title: 'HEALTH ALERT',
    diseaseAlert: 'DISEASE ALERT',
    viewAlert: 'View Alert',
    viewDetails: 'View Details',
    distanceFromFarm: 'from your farm',
  },

  // Animals
  animals: {
    title: 'My Animals',
    addAnimal: 'ADD ANIMAL',
    viewDetails: 'View Details',
    animalId: 'Animal ID',
    age: 'Age',
    years: 'years',
    breed: 'Breed',
    weight: 'Weight',
    kg: 'kg',
    nextFollowUp: 'Next follow-up',
    nextVaccination: 'Next vaccination',
    noAnimals: 'No animals registered yet.',
    noAnimalsSubtitle: 'Add your first animal to start tracking its health.',
    healthSummary: 'Health Summary',
    currentStatus: 'Current Status',
    lastCheck: 'Last check',
    vaccinations: 'Vaccinations',
    medicalHistory: 'Medical History',
    reportProblem: 'Report Problem',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    type: 'Animal Type',
    name: 'Name',
    photo: 'Photo',
    farmLocation: 'Farm location',
    additionalDetails: 'Additional details',
  },

  // Animal types
  animalTypes: {
    cow: 'Cow',
    buffalo: 'Buffalo',
    goat: 'Goat',
    sheep: 'Sheep',
    chicken: 'Chicken',
    other: 'Other',
  },

  // Report
  report: {
    title: 'Report Sick Animal',
    step1Title: 'Animal',
    step2Title: 'Symptoms',
    step3Title: 'Photos',
    step4Title: 'Details',
    step5Title: 'Location',
    step6Title: 'Submit',
    whichAnimal: 'Which animal is sick?',
    addNewAnimal: 'Add New Animal',
    whatSymptoms: 'What symptoms are you noticing?',
    describeByVoice: 'Describe symptoms by voice',
    takePhoto: 'TAKE PHOTO',
    uploadGallery: 'UPLOAD FROM GALLERY',
    photoInstruction: 'Take a clear photo of the affected area.',
    retake: 'Retake',
    delete: 'Delete',
    addAnother: 'Add another photo',
    tapToSpeak: 'Tap to speak',
    detectedSymptoms: 'Detected symptoms',
    editOrConfirm: 'Edit or confirm the detected symptoms.',
    whereIsAnimal: 'Where is the animal?',
    useCurrentLocation: 'Use my current location',
    locationDetected: 'Location detected',
    gpsCoordinates: 'GPS coordinates captured',
    manualLocation: 'Select location manually',
    reportSummary: 'REPORT SUMMARY',
    photosUploaded: 'uploaded',
    voiceAdded: 'Added',
    locationCaptured: 'Captured',
    submitReport: 'SUBMIT REPORT',
    submittedSuccess: 'Report submitted successfully',
    caseId: 'Case ID',
    caseBeingAssessed: 'Your case is now being assessed.',
    viewCase: 'View Case',
    next: 'Next',
    back: 'Back',
    skip: 'Skip',
  },

  // Symptoms
  symptoms: {
    fever: 'Fever',
    notEating: 'Not eating',
    noseDischarge: 'Nose discharge',
    eyeProblem: 'Eye problem',
    wound: 'Wound',
    skinLumps: 'Skin lumps',
    hoofProblem: 'Hoof problem',
    abnormalDung: 'Abnormal dung',
    swelling: 'Swelling',
    weakness: 'Weakness',
  },

  // AI Assessment
  ai: {
    title: 'AI HEALTH ASSESSMENT',
    analyzing: 'Analyzing the information you provided...',
    symptomsAnalyzed: 'Symptoms analyzed',
    photosAnalyzed: 'Photos analyzed',
    historyChecked: 'Animal history checked',
    analyzingProgress: 'Analyzing...',
    moreInfo: 'I need a little more information.',
    yes: 'YES',
    no: 'NO',
    dontKnow: "DON'T KNOW",
    answerByVoice: 'Answer by voice',
    additionalPhoto: 'ONE MORE PHOTO NEEDED',
    preliminaryAssessment: 'PRELIMINARY AI ASSESSMENT',
    possibleCondition: 'Possible condition',
    riskLevel: 'Risk Level',
    confidence: 'Confidence',
    disclaimer: 'This is an AI-assisted preliminary assessment. It is NOT a confirmed diagnosis. A veterinarian must confirm the condition.',
    important: 'IMPORTANT',
    recommendedAction: 'RECOMMENDED ACTION',
    findVetNearby: 'FIND VET NEARBY',
    requestVetHelp: 'REQUEST VETERINARY HELP',
  },

  // Risk levels
  risk: {
    low: 'LOW',
    medium: 'MEDIUM',
    high: 'HIGH',
  },

  // Find Vet
  vet: {
    title: 'Find Vet',
    searchPlaceholder: 'Search veterinary clinic...',
    filterAll: 'All',
    filterGovernment: 'Government',
    filterPrivate: 'Private',
    filterPashuSakhi: 'Pashu Sakhi',
    filterMobileUnit: 'Mobile Unit',
    filterOpenNow: 'Open Now',
    filterDistance: 'Distance',
    open: 'Open',
    closed: 'Closed',
    services: 'Services',
    call: 'CALL',
    book: 'BOOK',
    directions: 'DIRECTIONS',
    km: 'km',
    min: 'min',
    myLocation: 'My Location',
    farmer: 'Farmer / Farm',
    pashuSakhi: 'Pashu Sakhi',
    vetClinic: 'Veterinary Clinic',
    mobileUnit: 'Mobile Veterinary Unit',
  },

  // Appointments
  appointment: {
    title: 'Appointments',
    upcoming: 'Upcoming',
    past: 'Past',
    bookAppointment: 'Book Appointment',
    noAppointments: 'No upcoming appointments.',
    findAVet: 'FIND A VET',
    chooseVet: 'Choose Vet',
    chooseDate: 'Choose Date',
    chooseTime: 'Choose Time',
    selectAnimal: 'Select Animal',
    reason: 'Reason',
    confirm: 'Confirm',
    confirmed: 'APPOINTMENT CONFIRMED',
    addToCalendar: 'Add to Calendar',
    viewAppointment: 'View Appointment',
    reschedule: 'Reschedule',
    cancel: 'Cancel',
    contactVet: 'Contact Vet',
    tomorrow: 'TOMORROW',
    today: 'TODAY',
    status: {
      confirmed: 'Confirmed',
      pending: 'Pending',
      completed: 'Completed',
      cancelled: 'Cancelled',
      rescheduled: 'Rescheduled',
    },
  },

  // Cases
  cases: {
    title: 'My Cases',
    noCases: 'No active cases.',
    noCasesSubtitle: 'If an animal becomes sick, you can report it here.',
    reportSickAnimal: 'REPORT SICK ANIMAL',
    trackCase: 'Track Case',
    caseNumber: 'CASE',
    lastUpdated: 'Last updated',
    timeline: {
      submitted: 'Submitted',
      ai_assessment: 'AI Assessment',
      vet_assigned: 'Vet Assigned',
      visit_scheduled: 'Visit Scheduled',
      under_examination: 'Under Examination',
      confirmed: 'Confirmed',
      resolved: 'Resolved',
    },
    contactVet: 'Contact Vet',
  },

  // Alerts
  alerts: {
    title: 'Alerts & Advisory',
    diseaseAlerts: 'Disease Alerts',
    vaccinationReminders: 'Vaccination Reminders',
    seasonalTips: 'Seasonal Tips',
    noAlerts: 'No alerts at this time.',
    vaccinationDue: 'vaccination is due',
    viewAnimal: 'View Animal',
    recommendations: 'Recommendations',
  },

  // Profile
  profile: {
    title: 'Profile',
    phone: 'Phone',
    village: 'Village',
    farmLocation: 'Farm Location',
    preferredLanguage: 'Preferred Language',
    livestock: 'Livestock',
    registeredAnimals: 'Registered Animals',
    language: 'Language',
    notifications: 'Notifications',
    locationPermission: 'Location Permission',
    voiceSettings: 'Voice Settings',
    accessibility: 'Accessibility',
    emergencyContact: 'Emergency Contact',
    accountSettings: 'Account Settings',
    logout: 'Logout',
  },

  // Auth
  auth: {
    welcomeBack: 'Welcome back',
    mobileNumber: 'Mobile Number',
    password: 'Password',
    login: 'LOGIN',
    forgotPassword: 'Forgot password?',
    newFarmer: 'New farmer?',
    createAccount: 'CREATE ACCOUNT',
    register: 'Register',
    personalDetails: 'Personal Details',
    farmDetails: 'Farm Details',
    locationStep: 'Location',
    languageStep: 'Language',
    complete: 'Complete',
    fullName: 'Full Name',
    confirmPassword: 'Confirm Password',
    district: 'District',
    state: 'State',
  },

  // Accessibility
  accessibility: {
    title: 'Accessibility Settings',
    textSize: 'Text Size',
    normal: 'Normal',
    large: 'Large',
    extraLarge: 'Extra Large',
    voiceAssistance: 'Voice Assistance',
    highContrast: 'High Contrast',
    reducedMotion: 'Reduced Motion',
  },

  // Language
  language: {
    title: 'Language',
    english: 'English',
    tamil: 'தமிழ்',
    hindi: 'हिन्दी',
    marathi: 'मराठी',
    telugu: 'తెలుగు',
    kannada: 'ಕನ್ನಡ',
  },

  // Common
  common: {
    loading: 'Loading...',
    retry: 'Try Again',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    close: 'Close',
    search: 'Search',
    filter: 'Filter',
    noResults: 'No results found.',
    somethingWrong: 'Something went wrong.',
    reportSafe: 'Your report is safe. Please try again.',
    noInternet: 'Internet connection is unavailable.',
    infoSaved: 'Your information has been saved.',
    locationUnavailable: "We couldn't detect your location.",
    enableLocation: 'Please turn on location or select your village manually.',
    cameraPermission: 'Camera permission is required to take an animal photo.',
    poorConnection: 'Poor connection',
    savedLocally: 'Your report will be saved and uploaded when connection returns.',
    waitingConnection: 'Waiting for connection',
    savedOnDevice: 'Saved on this device.',
    retryNow: 'Retry Now',
  },
};

export default en;
export type TranslationKeys = typeof en;
