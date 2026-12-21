export interface LanguageOption {
  code: string;
  isoCode: string;
  name: string;
  native: string;
  rtl: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'English', isoCode: 'en', name: 'English', native: 'English', rtl: false },
  { code: 'Urdu', isoCode: 'ur', name: 'Urdu', native: 'اردو', rtl: true },
  { code: 'Sindhi', isoCode: 'sd', name: 'Sindhi', native: 'سنڌي', rtl: true },
  { code: 'Arabic', isoCode: 'ar', name: 'Arabic', native: 'العربية', rtl: true },
  { code: 'Hindi', isoCode: 'hi', name: 'Hindi', native: 'हिन्दी', rtl: false },
  { code: 'Punjabi', isoCode: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', rtl: false },
  { code: 'Pashto', isoCode: 'ps', name: 'Pashto', native: 'پښتو', rtl: true },
  { code: 'Bengali', isoCode: 'bn', name: 'Bengali', native: 'বাংলা', rtl: false },
  { code: 'French', isoCode: 'fr', name: 'French', native: 'Français', rtl: false },
  { code: 'Spanish', isoCode: 'es', name: 'Spanish', native: 'Español', rtl: false },
  { code: 'Chinese', isoCode: 'zh', name: 'Chinese', native: '中文', rtl: false },
  { code: 'Turkish', isoCode: 'tr', name: 'Turkish', native: 'Türkçe', rtl: false },
  { code: 'German', isoCode: 'de', name: 'German', native: 'Deutsch', rtl: false },
  { code: 'Italian', isoCode: 'it', name: 'Italian', native: 'Italiano', rtl: false },
  { code: 'Japanese', isoCode: 'ja', name: 'Japanese', native: '日本語', rtl: false },
  { code: 'Portuguese', isoCode: 'pt', name: 'Portuguese', native: 'Português', rtl: false },
];

export interface TranslationDictionary {
  // Brand & Top Navigation
  appName: string;
  tagline: string;
  home: string;
  plantScanner: string;
  plantDiseaseScanner: string;
  mySavedGarden: string;
  nutritionDb: string;
  comparison: string;
  knowledgeHub: string;
  aiAssistant: string;
  history: string;
  adminDashboard: string;
  selectLanguage: string;

  // Splash Screen
  splashInit: string;
  splashVision: string;
  splashDatabase: string;
  splashSensors: string;
  splashPreparing: string;
  splashFooter: string;

  // Homepage Hero
  heroBadge: string;
  heroTitleLine1: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  heroCtaScanner: string;
  heroCtaExplore: string;
  videoUnsupported: string;

  // Scanner & Upload Interface
  aiVisionBadge: string;
  scannerHeading: string;
  scannerSubheading: string;
  dropPromptTitle: string;
  dropHereActive: string;
  dragDrop: string;
  browseFiles: string;
  fileRequirements: string;
  liveCamera: string;
  uploadImage: string;
  capturePhoto: string;
  switchCamera: string;
  stopCamera: string;
  changeImage: string;
  scanNow: string;
  diagnosePlant: string;
  retryScan: string;
  readyForScan: string;
  readyForDiseaseScan: string;
  analyzing: string;
  analyzingDesc: string;
  diseaseScannerDesc: string;

  // Analysis Progress Steps
  stepPreparing: string;
  stepConnecting: string;
  stepAnalyzing: string;
  stepSymptoms: string;
  stepResults: string;

  // Errors & Alerts
  apiNotConfiguredWarning: string;
  cameraPermissionError: string;
  unsupportedFormatError: string;
  fileTooLargeError: string;
  serviceBusyError: string;
  chatErrorReply: string;
  failedToGetReply: string;

  // Toast Notifications & Sharing
  alreadyInGardenToast: string;
  addedToGardenToast: string;
  removedFromGardenToast: string;
  noteSavedToast: string;
  wateredTodayToast: string;
  linkCopied: string;
  translatingReport: string;

  // Plant Doctor Dashboard Header & Actions
  plantDoctorTitle: string;
  scanAnother: string;
  saveToMyGarden: string;
  savedSuccess: string;
  downloadPdfReport: string;
  shareResults: string;

  // Dashboard Tabs
  tabOverview: string;
  tabBotanical: string;
  tabCareGuide: string;
  tabUsesEdibility: string;
  tabProtection: string;
  tabSchedule: string;

  // Tab 1: Overview & Health Metrics
  analysis: string;
  metricsSubtitle: string;
  aiVisionConfidenceLabel: string;
  overallHealth: string;
  visualConditionScore: string;
  leafHealth: string;
  turgorCuticleIndex: string;
  aiConfidence: string;
  modelClassification: string;
  imageQuality: string;
  lightingFocusClarity: string;
  healthyTissue: string;
  unhealthyCondition: string;
  diseaseSeverity: string;
  visiblePhysicalDamage: string;
  diagnosticSummary: string;
  wateringRecommendation: string;
  sunlightRequirement: string;
  pathologyStatus: string;
  healthyDiseaseFree: string;
  visualHealthInspection: string;
  overallHealthyBadge: string;
  attentionRecommendedBadge: string;
  physicalDamageDetected: string;
  visibleDiseasesLabel: string;
  noneDetectedVisually: string;
  pestSymptomsLabel: string;
  noPestTraces: string;
  nutrientSignsLabel: string;
  noVisibleDeficiency: string;
  visibleProblemsLabel: string;
  noneReported: string;

  // Tab 2: Botanical Profile
  plantIntroductionTitle: string;
  plantIntroductionSubtitle: string;
  speciesAndFamily: string;
  nativeOrigin: string;
  botanicalDescription: string;
  whatIsThisPlant: string;
  whatIsItUsedFor: string;
  whereDoesItGrow: string;
  whatMakesItSpecial: string;
  morphologicalTitle: string;
  morphologicalSubtitle: string;
  leafShapeLabel: string;
  leafColorLabel: string;
  stemStructureLabel: string;
  flowerCharacteristicsLabel: string;
  rootArchitectureLabel: string;
  growthPatternLabel: string;
  approxGrowingReqsLabel: string;
  keyBotanicalDistinctions: string;

  // Tab 3: Care Guide
  wateringGuide: string;
  frequencyLabel: string;
  volumeDepthLabel: string;
  signsOverwatering: string;
  signsUnderwatering: string;
  sunlightGuide: string;
  lightExposureLabel: string;
  dailySunlightHoursLabel: string;
  recommendedPlacementLabel: string;
  soilGuide: string;
  optimalSoilMixLabel: string;
  drainageStandardLabel: string;
  targetSoilPhLabel: string;
  tempHumidity: string;
  idealTempRangeLabel: string;
  humidityNeedsLabel: string;
  seasonalClimateCareLabel: string;
  fertilizerGuide: string;
  fertilizerTypeLabel: string;
  applicationTimingFreqLabel: string;
  deficiencySignsLabel: string;
  pruningTrimmingLabel: string;
  leafCleaningLabel: string;
  repottingSupportLabel: string;
  ongoingGrowthMaintenanceLabel: string;

  // Tab 4: Uses, Edibility & Nutrition
  edibleProduceTitle: string;
  toxicityWarningTitle: string;
  edibleBadge: string;
  nonEdibleToxicBadge: string;
  culinaryPrepTitle: string;
  ediblePartsLabel: string;
  cookingMethodsLabel: string;
  preparationTipsLabel: string;
  nutritionalInfo: string;
  per100g: string;
  calories: string;
  protein: string;
  carbs: string;
  fiber: string;
  sugars: string;
  fat: string;
  keyVitaminsLabel: string;
  keyMineralsLabel: string;
  nutritionalBenefitsLabel: string;
  notApplicableNonEdible: string;
  plantUsesTitle: string;
  practicalUsesLabel: string;
  agriculturalUsesLabel: string;
  gardeningUsesLabel: string;
  decorativeUsesLabel: string;
  environmentalWildlifeLabel: string;
  traditionalCommercialLabel: string;

  // Tab 5: Protection & Disease
  pathologyAssessmentTitle: string;
  severity: string;
  visibleSymptoms: string;
  possiblePathogenicCauses: string;
  safeTreatmentOptionsLabel: string;
  organicRemediesLabel: string;
  diseasePreventionLabel: string;
  pestPreventionLabel: string;
  earlyWarningSignsLabel: string;
  recommendedNextStepsLabel: string;
  waterManagementLabel: string;
  fertilizerDisciplineLabel: string;
  environmentalProtectionLabel: string;
  consultExtensionExpertLabel: string;

  // Tab 6: Growth & Care Schedule
  weeklyCareSchedule: string;
  weeklyCareSubtitle: string;
  trackInMyGarden: string;
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
  seasonalAdviceLabel: string;
  growthStagesTimelineTitle: string;
  growthStagesTimelineSubtitle: string;
  lifecycleStagesLabel: string;
  stagePrefix: string;
  germinationInfoLabel: string;
  timeToMaturityLabel: string;
  floweringSeasonLabel: string;
  fruitingHarvestLabel: string;
  harvestingGuidanceLabel: string;
  suitableConditionsLabel: string;
  propagationMethodsLabel: string;

  // PDF Report & Disclaimer
  pdfReportTitle: string;
  pdfLangLabel: string;
  pdfIdLabel: string;
  pdfFamilyLabel: string;
  pdfSection1: string;
  pdfSection2: string;
  pdfSection3: string;
  pdfSection4: string;
  pdfSection5: string;
  pdfSection6: string;
  disclaimerTitle: string;
  disclaimerText: string;

  // My Garden View
  myGardenEmptyTitle: string;
  myGardenEmptyDesc: string;
  scanFirstPlant: string;
  myGardenTitle: string;
  myGardenSubtitle: string;
  plantsLabel: string;
  addNewPlant: string;
  savedOnLabel: string;
  healthSuffix: string;
  removeFromGardenTitle: string;
  lastWateredLabel: string;
  notLoggedLabel: string;
  markWateredToday: string;
  careScheduleChecklistLabel: string;
  cultivationNotesLabel: string;
  editBtn: string;
  notePlaceholder: string;
  cancelBtn: string;
  saveNoteBtn: string;
  noNotesYet: string;
  viewFullDoctorReport: string;

  // Comparison View
  aiComparativeBadge: string;
  compareTool: string;
  compareSubtitle: string;
  specimenALabel: string;
  specimenBLabel: string;
  specimenABadge: string;
  specimenBBadge: string;
  compareRowHealth: string;
  compareRowWater: string;
  compareRowSun: string;
  compareRowSoil: string;
  compareRowGrowth: string;
  compareRowDisease: string;
  compareRowMaintenance: string;
  compareRowUses: string;
  notAvailableShort: string;
  visualHealthScoreSuffix: string;
  highResistanceNoDisease: string;
  susceptibleToPrefix: string;
  edibleProducePrefix: string;
  ornamentalEcologicalPrefix: string;

  // Database, Knowledge, Assistant, History, Admin, Footer
  nutritionDbSubtitle: string;
  healthLabel: string;
  categoryLabel: string;
  edibleLabel: string;
  yesLabel: string;
  noLabel: string;
  caloriesLabel: string;
  knowledgeHubSubtitle: string;
  knowledgeCard1Title: string;
  knowledgeCard1Desc: string;
  knowledgeCard2Title: string;
  knowledgeCard2Desc: string;
  knowledgeCard3Title: string;
  knowledgeCard3Desc: string;
  assistantTitle: string;
  assistantReadyPrefix: string;
  assistantGreeting: string;
  aiThinking: string;
  typeMessage: string;
  historySubtitle: string;
  typeFood: string;
  typePlant: string;
  clearHistory: string;
  noHistory: string;
  adminTitle: string;
  adminSubtitle: string;
  totalScans: string;
  activeUsers: string;
  systemStatusLabel: string;
  systemOnlineValue: string;
  footerText: string;

  // Upgraded Protection, Nutrition, Reminders & Interactive Guides
  protectYourPlantHeading: string;
  howItSpreadsLabel: string;
  soilMaintenanceLabel: string;
  suitablePlantingSeasonLabel: string;
  verifiedVsEstimatedLabel: string;
  edibilityNotVerifiedTitle: string;
  edibilityNotVerifiedDesc: string;
  infoNotAvailable: string;
  lowImageQualityTitle: string;
  lowImageQualityDesc: string;
  lastFertilizedLabel: string;
  markFertilizedToday: string;
  lastPrunedLabel: string;
  markPrunedToday: string;
  lastPestCheckLabel: string;
  markPestCheckToday: string;
  fertilizedTodayToast: string;
  prunedTodayToast: string;
  pestCheckTodayToast: string;
  expandSection: string;
  collapseSection: string;
  askAiAboutThisTopic: string;
  knowledgeCard1Full: string;
  knowledgeCard2Full: string;
  knowledgeCard3Full: string;

  // Scan Complete Card, Accuracy & Localization Polish
  scanCompleteHeading: string;
  aiVisualEstimateNote: string;
  idConfidenceLabel: string;
  diseaseConfidenceLabel: string;
  diseaseDetectedLabel: string;
  noVisibleDisease: string;
  careTipsLabel: string;
  alternativeMatchesLabel: string;
  uncertainIdWarning: string;
  notPlantImageTitle: string;
  notPlantImageDesc: string;
  commonCareMistakesLabel: string;
  deleteScanTitle: string;
  compareBtnLabel: string;
  diseasesNavLabel: string;
  dashboardNavLabel: string;
  settingsNavLabel: string;
  retakePhotoLabel: string;
  useCameraLabel: string;
  capturedPhotoLabel: string;
  uploadedImageLabel: string;
  waterNeedsLabel: string;
  sunlightLabel: string;
  idealTempLabel: string;
  healthyLabel: string;
  unhealthyLabel: string;
}
