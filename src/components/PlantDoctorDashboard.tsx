import React, { useState } from 'react';
import {
  Sparkles, Heart, Download, Share2, RefreshCw, ShieldAlert, CheckCircle2,
  AlertTriangle, Droplets, Sun, Thermometer, Sprout, Bug, Check, Info,
  Layers, ShieldCheck, Leaf, Apple, Carrot, ArrowRight, BookmarkCheck, Calendar,
  ChevronDown, Shield, FlaskConical, Lightbulb, BarChart3
} from 'lucide-react';
import { CompletePlantAnalysis } from '../sampleItems';
import { TranslationDictionary } from '../translations';

interface PlantDoctorDashboardProps {
  analysis: CompletePlantAnalysis;
  currentImage: string | null;
  onScanAnother: () => void;
  onSaveToGarden: (analysis: CompletePlantAnalysis) => void;
  onShare: (analysis: CompletePlantAnalysis) => void;
  onDownloadPdf: (analysis: CompletePlantAnalysis) => void;
  isSaved?: boolean;
  isTranslating?: boolean;
  t: TranslationDictionary;
  selectedLang: string;
}

export const CircularProgressGauge: React.FC<{ 
  percentage: number; 
  title: string; 
  subtitle?: string;
  color?: 'emerald' | 'teal' | 'cyan' | 'amber' | 'rose';
  size?: number;
  strokeWidth?: number;
}> = ({ 
  percentage, 
  title, 
  subtitle,
  color = 'emerald',
  size = 110,
  strokeWidth = 9
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, Math.round(percentage)));
  const offset = circumference - (clamped / 100) * circumference;

  const colorMap = {
    emerald: { stroke: 'stroke-emerald-400', text: 'text-emerald-400', glow: 'drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]' },
    teal: { stroke: 'stroke-teal-400', text: 'text-teal-400', glow: 'drop-shadow-[0_0_10px_rgba(45,212,191,0.5)]' },
    cyan: { stroke: 'stroke-cyan-400', text: 'text-cyan-400', glow: 'drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]' },
    amber: { stroke: 'stroke-amber-400', text: 'text-amber-400', glow: 'drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]' },
    rose: { stroke: 'stroke-rose-400', text: 'text-rose-400', glow: 'drop-shadow-[0_0_10px_rgba(244,63,94,0.5)]' },
  }[color];

  return (
    <div className="flex flex-col items-center text-center p-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-800"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className={`${colorMap.stroke} transition-all duration-1000 ease-out ${colorMap.glow}`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-xl font-extrabold ${colorMap.text}`}>{clamped}%</span>
        </div>
      </div>
      <span className="text-xs font-bold text-white mt-2 max-w-[120px] truncate">{title}</span>
      {subtitle && <span className="text-[10px] text-slate-400">{subtitle}</span>}
    </div>
  );
};

export const PlantDoctorDashboard: React.FC<PlantDoctorDashboardProps> = ({
  analysis,
  currentImage,
  onScanAnother,
  onSaveToGarden,
  onShare,
  onDownloadPdf,
  isSaved = false,
  isTranslating = false,
  t,
  selectedLang
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'botanical' | 'care' | 'uses' | 'protection' | 'schedule'>('overview');
  const [checkedScheduleTasks, setCheckedScheduleTasks] = useState<Record<string, boolean>>({});
  const [showHealthBreakdown, setShowHealthBreakdown] = useState<boolean>(true);
  const [showProtectionPlan, setShowProtectionPlan] = useState<boolean>(true);

  const toggleTask = (day: string) => {
    setCheckedScheduleTasks(prev => ({
      ...prev,
      [day]: !prev[day]
    }));
  };

  const hp = {
    overallHealthScore: analysis.healthPercentages?.overallHealthScore ?? analysis.scores?.freshnessScore ?? 85,
    healthyConditionPercentage: (() => {
      const raw = analysis.healthPercentages?.healthyConditionPercentage ?? analysis.scores?.healthyPercentage ?? 80;
      return Math.min(100, Math.max(0, Math.round(raw)));
    })(),
    unhealthyConditionPercentage: 0,
    diseaseSeverityPercentage: analysis.healthPercentages?.diseaseSeverityPercentage ?? analysis.scores?.spoilageRiskScore ?? 0,
    visibleDamagePercentage: analysis.healthPercentages?.visibleDamagePercentage ?? 0,
    leafHealthPercentage: analysis.healthPercentages?.leafHealthPercentage ?? 85,
    aiConfidencePercentage: Math.min(100, Math.max(0, Math.round(analysis.healthPercentages?.aiConfidencePercentage ?? 80))),
    diseaseConfidencePercentage: typeof analysis.healthPercentages?.diseaseConfidencePercentage === 'number'
      ? Math.min(100, Math.max(0, Math.round(analysis.healthPercentages.diseaseConfidencePercentage)))
      : undefined,
    imageQualityScore: Math.min(100, Math.max(0, Math.round(analysis.healthPercentages?.imageQualityScore ?? 85))),
    assessmentSummary: analysis.healthPercentages?.assessmentSummary || analysis.scores?.nutritionalQuality || t.overallHealthyBadge,
    healthNote: analysis.healthPercentages?.healthNote || ''
  };
  hp.unhealthyConditionPercentage = 100 - hp.healthyConditionPercentage;

  const id = {
    commonName: analysis.identification?.commonName || analysis.identification?.foodName || analysis.plantIdentification?.plantName || t.typePlant,
    scientificName: analysis.identification?.scientificName || analysis.plantIdentification?.scientificName || '',
    family: analysis.identification?.family || t.pdfFamilyLabel,
    category: analysis.identification?.category || analysis.plantIdentification?.plantType || t.categoryLabel,
    species: analysis.identification?.species || analysis.identification?.scientificName || '',
    description: analysis.identification?.description || '',
    origin: analysis.identification?.origin || '',
    mainCharacteristics: analysis.identification?.mainCharacteristics || [],
    confidenceExplanation: analysis.identification?.confidenceExplanation || '',
    isPlantImage: analysis.identification?.isPlantImage !== false,
    alternativeMatches: Array.isArray(analysis.identification?.alternativeMatches) ? analysis.identification.alternativeMatches : []
  };

  const pi = analysis.plantInformation || {
    introduction: {
      whatIsThisPlant: id.description,
      whatIsItUsedFor: '',
      whereDoesItGrow: id.origin,
      whatMakesItSpecial: ''
    },
    characteristics: {
      leafShape: t.notAvailableShort,
      leafColor: t.notAvailableShort,
      stemCharacteristics: t.notAvailableShort,
      flowerCharacteristics: t.notAvailableShort,
      rootInformation: t.notAvailableShort,
      growthPattern: t.notAvailableShort,
      approximateRequirements: t.notAvailableShort
    },
    healthStatus: {
      isHealthy: hp.overallHealthScore > 70,
      isDamaged: hp.visibleDamagePercentage > 15,
      visibleDiseases: [],
      pestSymptoms: [],
      nutrientDeficiencySymptoms: [],
      visibleProblems: []
    },
    possibleDiseaseInfo: {
      diseaseName: analysis.diseaseAnalysis?.diseaseName || t.healthyDiseaseFree,
      visibleSymptoms: analysis.diseaseAnalysis?.visibleSymptoms || [],
      possibleCauses: analysis.diseaseAnalysis?.possibleCauses || [],
      severityEstimate: analysis.diseaseAnalysis?.severity || t.noneReported,
      recommendedNextSteps: analysis.diseaseAnalysis?.treatmentSuggestions || []
    }
  };

  const cg = analysis.careGuide || {
    watering: {
      volume: 'Moderate moisture',
      frequency: 'Every 3-5 days',
      signsOfOverwatering: ['Yellowing leaves'],
      signsOfUnderwatering: ['Wilting leaves']
    },
    sunlight: {
      type: 'Bright Indirect or Direct',
      hoursPerDay: '6 hours daily',
      placement: 'Well-lit area'
    },
    soil: {
      soilType: 'Loamy well-draining potting soil',
      drainage: 'Ensure drainage holes',
      phRange: 'pH 6.0 - 7.0'
    },
    temperature: {
      idealRange: '18°C - 26°C (65°F - 78°F)',
      humidityRequirements: '50% - 60% relative humidity',
      seasonalCare: 'Protect from winter frost'
    },
    fertilizer: {
      recommendedType: 'Balanced fertilizer',
      applicationTiming: 'Spring and summer active growth',
      frequency: 'Every 2-4 weeks',
      deficiencySigns: ['Pale foliage']
    },
    maintenance: {
      pruningInstructions: 'Prune dead foliage with clean shears',
      leafCleaning: 'Wipe leaves to remove dust',
      repottingGuidance: 'Repot every 1-2 years',
      growthMaintenance: 'Provide stakes or support if required'
    }
  };

  const ub = analysis.usesAndBenefits || {
    practicalUses: ['Culinary, agricultural, or decorative uses'],
    agriculturalUses: ['Cultivated crop or landscaping'],
    gardeningUses: ['Garden or indoor collection'],
    decorativeUses: ['Aesthetic natural foliage'],
    environmentalBenefits: ['Oxygen generation and carbon capture'],
    commercialUses: ['Commercial horticulture'],
    traditionalUses: ['Documented traditional uses'],
    edibility: {
      isEdible: false,
      edibleParts: [],
      commonCookingMethods: [],
      foodPreparation: 'Not applicable',
      toxicityWarning: 'Caution: Do not consume unless verified by an expert botanist.',
      safetyNotice: 'Wash hands after handling unknown plant species.'
    }
  };

  const pt = analysis.protectionAndTreatment || {
    diseaseProtection: ['Keep leaves dry and ensure good air flow'],
    pestPrevention: ['Inspect leaf undersides weekly'],
    safeTreatmentOptions: ['Apply safe horticultural sprays if symptoms appear'],
    organicTreatmentSuggestions: ['Neem oil or mild soap spray'],
    waterManagement: 'Avoid overhead watering onto foliage',
    fertilizerManagement: 'Do not over-fertilize',
    environmentalProtection: 'Shield from extreme drafts',
    earlyWarningSigns: ['Discolored leaf tips or spotting'],
    whenToConsultExpert: 'Consult local agricultural extension if leaf dieback accelerates'
  };

  const gi = analysis.growthInformation || {
    germinationInfo: 'Standard germination conditions',
    growthStages: ['Seedling', 'Vegetative', 'Flowering', 'Maturity'],
    approxGrowingTime: 'Depends on variety and season',
    floweringSeason: 'Spring / Summer',
    fruitingSeason: 'Summer / Autumn',
    harvestingInfo: 'Harvest at peak maturity',
    propagationMethods: ['Seeds', 'Cuttings'],
    suitableConditions: 'Temperate to subtropical'
  };

  const ni = analysis.nutritionalInformation || {
    isEdible: ub.edibility?.isEdible ?? false,
    disclaimer: 'Nutritional estimations based on standard database values.',
    calories: analysis.nutritionPer100g?.calories || '0 kcal',
    protein: analysis.nutritionPer100g?.protein || '0 g',
    carbohydrates: analysis.nutritionPer100g?.carbs || '0 g',
    dietaryFiber: analysis.nutritionPer100g?.fiber || '0 g',
    naturalSugars: analysis.nutritionPer100g?.naturalSugars || '0 g',
    fat: analysis.nutritionPer100g?.fat || '0 g',
    vitamins: analysis.nutritionPer100g?.vitamins || [],
    minerals: analysis.nutritionPer100g?.minerals || [],
    nutritionalBenefits: analysis.healthBenefits || []
  };

  const cs = analysis.careSchedule || {
    monday: 'Check soil moisture; water if dry.',
    tuesday: 'Inspect undersides of leaves for pests.',
    wednesday: 'Rotate plant 90 degrees for even light.',
    thursday: 'Wipe foliage with a damp cloth.',
    friday: 'Check humidity and room temperature.',
    saturday: 'Apply organic plant food if scheduled.',
    sunday: 'Review overall health and growth progress.',
    seasonalTips: 'Adjust watering and light according to the season.'
  };

  const scheduleDays: Array<{ key: keyof typeof cs; label: string }> = [
    { key: 'monday', label: t.monday },
    { key: 'tuesday', label: t.tuesday },
    { key: 'wednesday', label: t.wednesday },
    { key: 'thursday', label: t.thursday },
    { key: 'friday', label: t.friday },
    { key: 'saturday', label: t.saturday },
    { key: 'sunday', label: t.sunday },
  ];

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">

      {isTranslating && (
        <div className="print:hidden bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-5 py-3 flex items-center gap-3 text-xs font-bold text-emerald-300">
          <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
          <span>{t.translatingReport}</span>
        </div>
      )}
      
      {/* 1. SCAN COMPLETE! Neon-Emerald Summary Card */}
      {(() => {
        const diseaseNameRaw = (pi.possibleDiseaseInfo?.diseaseName || '').trim();
        const isNoDisease =
          pi.healthStatus?.isHealthy !== false &&
          (!diseaseNameRaw ||
            /no visible disease|no active disease|no active pathology|healthy|none/i.test(diseaseNameRaw));
        const severityRaw = (pi.possibleDiseaseInfo?.severityEstimate || 'None').trim();
        const isLowSeverity = /low|mild/i.test(severityRaw);
        const isMedSeverity = /med|mod/i.test(severityRaw);
        const isHighSeverity = /high|sev|crit/i.test(severityRaw);
        const severityTone = isHighSeverity
          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
          : isMedSeverity
          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
          : isLowSeverity
          ? 'bg-yellow-500/20 text-yellow-200 border-yellow-500/40'
          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
        const healthBadgeTone = !id.isPlantImage
          ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
          : hp.healthyConditionPercentage >= 70
          ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
          : hp.healthyConditionPercentage >= 40
          ? 'bg-amber-500/15 border-amber-400/45 text-amber-300'
          : 'bg-rose-500/15 border-rose-400/45 text-rose-300';
        const compactLabel = (val: string, maxLen = 48) => {
          const clean = (val || '').trim();
          if (!clean) return t.infoNotAvailable;
          const first = clean.split(/[.;]/)[0].trim();
          return first.length > maxLen ? `${first.slice(0, maxLen - 1).trim()}…` : first;
        };
        const shortWater = compactLabel(cg.watering?.frequency, 48);
        const shortSun = compactLabel(cg.sunlight?.type, 40);
        const shortTemp = compactLabel(cg.temperature?.idealRange, 48);
        const quickCareTip =
          (pi.possibleDiseaseInfo?.recommendedNextSteps?.[0] && !isNoDisease
            ? pi.possibleDiseaseInfo.recommendedNextSteps[0]
            : null) ||
          `${cg.watering?.frequency || ''}${cg.watering?.frequency && cg.sunlight?.type ? ' • ' : ''}${cg.sunlight?.type || ''}`.trim() ||
          t.infoNotAvailable;
        const isUncertain = id.isPlantImage && (hp.aiConfidencePercentage < 65 || hp.imageQualityScore < 40);

        return (
          <div className="bg-gradient-to-br from-[#061822] via-[#07201e] to-[#04111a] border border-emerald-400/35 rounded-3xl p-5 sm:p-7 shadow-[0_0_50px_rgba(16,185,129,0.16)] backdrop-blur-xl relative overflow-hidden space-y-6">
            <div className="absolute -top-24 -end-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -start-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Top Row: Check Badge + Scan Complete! + XX% Healthy Pill */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 shadow-lg ${
                  !id.isPlantImage
                    ? 'bg-rose-500 text-white shadow-rose-500/40'
                    : isUncertain
                    ? 'bg-amber-400 text-slate-950 shadow-amber-400/40'
                    : 'bg-emerald-400 text-slate-950 shadow-emerald-400/50'
                }`}>
                  {!id.isPlantImage || isUncertain
                    ? <AlertTriangle className="w-6 h-6 stroke-[2.5]" />
                    : <Check className="w-7 h-7 stroke-[3]" />}
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
                    {!id.isPlantImage ? t.notPlantImageTitle : t.scanCompleteHeading}
                  </h1>
                  <p className="text-xs text-emerald-200/80 font-medium mt-0.5">
                    {t.aiVisualEstimateNote}
                  </p>
                </div>
              </div>

              {id.isPlantImage && (
                <div className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl border shadow-inner shrink-0 ${healthBadgeTone}`}>
                  <BarChart3 className="w-5 h-5 shrink-0" />
                  <div className="leading-none">
                    <span className="text-xl font-black block">{hp.healthyConditionPercentage}%</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-90">{t.healthyLabel}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Non-Plant or Uncertainty Warning Banner */}
            {!id.isPlantImage && (
              <div className="relative z-10 bg-rose-950/55 border border-rose-500/45 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-100">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-rose-200">{t.notPlantImageTitle}</p>
                  <p className="leading-relaxed opacity-90">{t.notPlantImageDesc}</p>
                </div>
              </div>
            )}
            {isUncertain && (
              <div className="relative z-10 bg-amber-950/50 border border-amber-500/40 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-100">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-amber-200">{t.uncertainIdWarning}</p>
                  {hp.healthNote && <p className="leading-relaxed opacity-90">{hp.healthNote}</p>}
                </div>
              </div>
            )}

            {/* Main 2-Column Specimen Grid */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-center">
              {/* Square Photo with Neon Emerald Viewfinder Corner Brackets */}
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 mx-auto md:mx-0 p-2 shrink-0">
                <span className="absolute top-0 start-0 w-7 h-7 border-t-[3px] border-s-[3px] border-emerald-400 rounded-ss-2xl pointer-events-none" />
                <span className="absolute top-0 end-0 w-7 h-7 border-t-[3px] border-e-[3px] border-emerald-400 rounded-se-2xl pointer-events-none" />
                <span className="absolute bottom-0 start-0 w-7 h-7 border-b-[3px] border-s-[3px] border-emerald-400 rounded-es-2xl pointer-events-none" />
                <span className="absolute bottom-0 end-0 w-7 h-7 border-b-[3px] border-e-[3px] border-emerald-400 rounded-ee-2xl pointer-events-none" />
                <div className="w-full h-full rounded-2xl overflow-hidden bg-slate-950 border border-emerald-500/30 shadow-2xl">
                  {currentImage ? (
                    <img src={currentImage} alt={id.commonName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-emerald-500/10">
                      <Sprout className="w-12 h-12 text-emerald-400" />
                    </div>
                  )}
                </div>
              </div>

              {/* Clean Icon Detail Rows */}
              <div className="space-y-3 min-w-0">
                <div className="flex items-start gap-3">
                  <Leaf className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-400 block">{t.plantDoctorTitle}</span>
                    <span className="text-lg sm:text-xl font-extrabold text-white break-words">{id.commonName}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FlaskConical className="w-4 h-4 text-cyan-400 shrink-0 mt-1" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-400 block">{t.speciesAndFamily}</span>
                    <p className="text-sm font-bold text-emerald-300 break-words">
                      <span dir="ltr" className="italic inline-block">{id.scientificName || t.infoNotAvailable}</span>
                      {(id.family || id.category) && (
                        <span className="text-slate-400 font-medium"> • {id.family} • {id.category}</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Heart className={`w-4 h-4 shrink-0 mt-1 ${
                    hp.healthyConditionPercentage >= 70 ? 'text-emerald-400' : hp.healthyConditionPercentage >= 40 ? 'text-amber-400' : 'text-rose-400'
                  }`} />
                  <div className="min-w-0 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 block">{t.overallHealth}</span>
                      <span className="text-sm font-extrabold">
                        <span className="text-emerald-300">{hp.healthyConditionPercentage}% {t.healthyLabel}</span>
                        <span className="text-slate-500"> / </span>
                        <span className={hp.unhealthyConditionPercentage > 25 ? 'text-amber-300' : 'text-slate-300'}>
                          {hp.unhealthyConditionPercentage}% {t.unhealthyLabel}
                        </span>
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-cyan-300 font-bold">
                        {t.idConfidenceLabel}: {hp.aiConfidencePercentage}%
                      </span>
                      {typeof hp.diseaseConfidencePercentage === 'number' && id.isPlantImage && (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-teal-300 font-bold">
                          {t.diseaseConfidenceLabel}: {hp.diseaseConfidencePercentage}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  {isNoDisease ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                  )}
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-400 block">{t.diseaseDetectedLabel}</span>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className={`text-sm font-bold ${isNoDisease ? 'text-emerald-300' : 'text-amber-200'}`}>
                        {isNoDisease ? t.noVisibleDisease : diseaseNameRaw}
                      </span>
                      {!isNoDisease && severityRaw && severityRaw.toLowerCase() !== 'none' && (
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${severityTone}`}>
                          {t.severity}: {severityRaw}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-1" />
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-400 block">{t.careTipsLabel}</span>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{quickCareTip}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Alternative Possible Matches (when provided) */}
            {id.alternativeMatches.length > 0 && (
              <div className="relative z-10 bg-slate-950/60 border border-slate-800 rounded-2xl px-4 py-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400">{t.alternativeMatchesLabel}:</span>
                {id.alternativeMatches.slice(0, 3).map((match, idx) => (
                  <span key={idx} className="inline-flex flex-wrap items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200">
                    <span className="font-bold text-white">{match.commonName}</span>
                    {match.scientificName && (
                      <span dir="ltr" className="text-emerald-300/90 italic inline-block">({match.scientificName})</span>
                    )}
                    {typeof match.confidencePercentage === 'number' && match.confidencePercentage > 0 && (
                      <span className="text-cyan-300 font-bold">{Math.round(match.confidencePercentage)}%</span>
                    )}
                  </span>
                ))}
              </div>
            )}

            {/* Bottom 3-Pill Environment Strip */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/65 border border-emerald-500/25 rounded-2xl p-3">
              <div className="flex items-center gap-3 px-2 py-1 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
                  <Droplets className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-slate-400 block">{t.waterNeedsLabel}</span>
                  <span className="text-xs font-bold text-white leading-snug line-clamp-2 block" title={cg.watering?.frequency}>{shortWater}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 px-2 py-1 min-w-0 sm:border-s sm:border-e border-slate-800">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Sun className="w-4 h-4 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-slate-400 block">{t.sunlightLabel}</span>
                  <span className="text-xs font-bold text-white leading-snug line-clamp-2 block" title={cg.sunlight?.type}>{shortSun}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 px-2 py-1 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
                  <Thermometer className="w-4 h-4 text-rose-400" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-slate-400 block">{t.idealTempLabel}</span>
                  <span className="text-xs font-bold text-white leading-snug line-clamp-2 block" title={cg.temperature?.idealRange}>{shortTemp}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="relative z-10 print:hidden flex flex-wrap items-center justify-center sm:justify-between gap-3 pt-1">
              <button
                onClick={onScanAnother}
                className="px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-lg shadow-emerald-500/25 transition flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.scanAnother}</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={() => onDownloadPdf(analysis)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs font-bold border border-slate-700 shadow-lg transition flex items-center gap-2"
                >
                  <Download className="w-4 h-4 text-teal-400" />
                  <span>{t.downloadPdfReport}</span>
                </button>

                <button
                  onClick={() => onSaveToGarden(analysis)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 border shadow-lg ${
                    isSaved
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-slate-900/90 hover:bg-slate-800 text-white border-slate-700'
                  }`}
                >
                  {isSaved ? <BookmarkCheck className="w-4 h-4 text-emerald-400" /> : <Heart className="w-4 h-4 text-rose-400" />}
                  <span>{isSaved ? t.savedSuccess : t.saveToMyGarden}</span>
                </button>

                <button
                  onClick={() => onShare(analysis)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs font-bold border border-slate-700 shadow-lg transition flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4 text-cyan-400" />
                  <span>{t.shareResults}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 2. Interactive Navigation Tabs */}
      <div className="print:hidden flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs sm:text-sm font-bold scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-3 rounded-2xl transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'overview'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Leaf className="w-4 h-4" />
          <span>{t.tabOverview}</span>
        </button>

        <button
          onClick={() => setActiveTab('botanical')}
          className={`px-4 py-3 rounded-2xl transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'botanical'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{t.tabBotanical}</span>
        </button>

        <button
          onClick={() => setActiveTab('care')}
          className={`px-4 py-3 rounded-2xl transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'care'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Droplets className="w-4 h-4" />
          <span>{t.tabCareGuide}</span>
        </button>

        <button
          onClick={() => setActiveTab('uses')}
          className={`px-4 py-3 rounded-2xl transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'uses'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Apple className="w-4 h-4" />
          <span>{t.tabUsesEdibility}</span>
        </button>

        <button
          onClick={() => setActiveTab('protection')}
          className={`px-4 py-3 rounded-2xl transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'protection'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>{t.tabProtection}</span>
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`px-4 py-3 rounded-2xl transition-all whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'schedule'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>{t.tabSchedule}</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & HEALTH */}
      {activeTab === 'overview' && (
        <div className="print:hidden space-y-8 animate-fadeIn">
          {hp.imageQualityScore < 35 && (
            <div className="bg-amber-950/50 border border-amber-500/40 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-200">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold text-amber-300">{t.lowImageQualityTitle}</h4>
                <p className="leading-relaxed">{t.lowImageQualityDesc}</p>
              </div>
            </div>
          )}
          {/* Animated Circular Gauges */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <span>{t.analysis}</span>
                </h3>
                <p className="text-xs text-slate-400">{t.metricsSubtitle}</p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 text-emerald-400 border border-slate-700">
                {t.aiVisionConfidenceLabel}: {hp.aiConfidencePercentage}%
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-slate-950/60 p-4 rounded-3xl border border-slate-800/80">
              <CircularProgressGauge
                percentage={hp.overallHealthScore}
                title={t.overallHealth}
                subtitle={t.visualConditionScore}
                color={hp.overallHealthScore >= 75 ? 'emerald' : hp.overallHealthScore >= 50 ? 'amber' : 'rose'}
              />
              <CircularProgressGauge
                percentage={hp.leafHealthPercentage}
                title={t.leafHealth}
                subtitle={t.turgorCuticleIndex}
                color="teal"
              />
              <CircularProgressGauge
                percentage={hp.aiConfidencePercentage}
                title={t.aiConfidence}
                subtitle={t.modelClassification}
                color="cyan"
              />
              <CircularProgressGauge
                percentage={hp.imageQualityScore}
                title={t.imageQuality}
                subtitle={t.lightingFocusClarity}
                color="emerald"
              />
            </div>

            {/* Condition Breakdown Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-300">{t.healthyTissue}</span>
                  <span className="text-emerald-400">{hp.healthyConditionPercentage}%</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2">
                  <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${hp.healthyConditionPercentage}%` }} />
                </div>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-300">{t.unhealthyCondition}</span>
                  <span className="text-rose-400">{hp.unhealthyConditionPercentage}%</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2">
                  <div className="bg-rose-500 h-2 rounded-full" style={{ width: `${hp.unhealthyConditionPercentage}%` }} />
                </div>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-300">{t.diseaseSeverity}</span>
                  <span className="text-amber-400">{hp.diseaseSeverityPercentage}%</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${hp.diseaseSeverityPercentage}%` }} />
                </div>
              </div>

              <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-300">{t.visiblePhysicalDamage}</span>
                  <span className="text-orange-400">{hp.visibleDamagePercentage}%</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${hp.visibleDamagePercentage}%` }} />
                </div>
              </div>
            </div>

            {/* Diagnostic Summary */}
            <div className="mt-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 flex items-start space-x-4">
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">{t.diagnosticSummary}</h4>
                <p className="text-sm text-slate-300 leading-relaxed">{hp.assessmentSummary}</p>
                {id.confidenceExplanation && (
                  <p className="text-xs text-emerald-400/80 pt-1 italic">{id.confidenceExplanation}</p>
                )}
              </div>
            </div>
          </div>

          {/* Quick Snapshot Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-3">
              <div className="flex items-center space-x-3 text-emerald-400">
                <Droplets className="w-5 h-5" />
                <h4 className="font-bold text-white">{t.wateringRecommendation}</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">{cg.watering.frequency} • {cg.watering.volume}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-3">
              <div className="flex items-center space-x-3 text-teal-400">
                <Sun className="w-5 h-5" />
                <h4 className="font-bold text-white">{t.sunlightRequirement}</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">{cg.sunlight.type} • {cg.sunlight.hoursPerDay}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-3">
              <div className="flex items-center space-x-3 text-cyan-400">
                <Bug className="w-5 h-5" />
                <h4 className="font-bold text-white">{t.pathologyStatus}</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {pi.healthStatus.isHealthy ? t.healthyDiseaseFree : pi.possibleDiseaseInfo.diseaseName}
              </p>
            </div>
          </div>

          {/* Health Status Breakdown (Expandable) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">{t.visualHealthInspection}</h3>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className={`px-3 py-1 rounded-full border ${pi.healthStatus.isHealthy ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/15 text-amber-300 border-amber-500/30'}`}>
                  {pi.healthStatus.isHealthy ? t.overallHealthyBadge : t.attentionRecommendedBadge}
                </span>
                {pi.healthStatus.isDamaged && (
                  <span className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    {t.physicalDamageDetected}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setShowHealthBreakdown(v => !v)}
                  aria-expanded={showHealthBreakdown}
                  className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1 transition"
                >
                  <span>{showHealthBreakdown ? t.collapseSection : t.expandSection}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showHealthBreakdown ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
            {showHealthBreakdown && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
                  <span className="font-bold text-amber-400 uppercase block">{t.visibleDiseasesLabel}</span>
                  {pi.healthStatus.visibleDiseases?.length > 0 ? (
                    <ul className="text-slate-300 space-y-1">{pi.healthStatus.visibleDiseases.map((d, i) => <li key={i}>• {d}</li>)}</ul>
                  ) : <p className="text-slate-400">{t.noneDetectedVisually}</p>}
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
                  <span className="font-bold text-rose-400 uppercase block">{t.pestSymptomsLabel}</span>
                  {pi.healthStatus.pestSymptoms?.length > 0 ? (
                    <ul className="text-slate-300 space-y-1">{pi.healthStatus.pestSymptoms.map((d, i) => <li key={i}>• {d}</li>)}</ul>
                  ) : <p className="text-slate-400">{t.noPestTraces}</p>}
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
                  <span className="font-bold text-cyan-400 uppercase block">{t.nutrientSignsLabel}</span>
                  {pi.healthStatus.nutrientDeficiencySymptoms?.length > 0 ? (
                    <ul className="text-slate-300 space-y-1">{pi.healthStatus.nutrientDeficiencySymptoms.map((d, i) => <li key={i}>• {d}</li>)}</ul>
                  ) : <p className="text-slate-400">{t.noVisibleDeficiency}</p>}
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
                  <span className="font-bold text-orange-400 uppercase block">{t.visibleProblemsLabel}</span>
                  {pi.healthStatus.visibleProblems?.length > 0 ? (
                    <ul className="text-slate-300 space-y-1">{pi.healthStatus.visibleProblems.map((d, i) => <li key={i}>• {d}</li>)}</ul>
                  ) : <p className="text-slate-400">{t.noneReported}</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BOTANICAL PROFILE & CHARACTERISTICS */}
      {activeTab === 'botanical' && (
        <div className="print:hidden space-y-8 animate-fadeIn">
          {/* Introduction Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-xl font-extrabold text-white">{t.plantIntroductionTitle}</h3>
              <p className="text-xs text-slate-400 mt-1">{t.plantIntroductionSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
                <span className="font-bold text-slate-400 uppercase block mb-1">{t.speciesAndFamily}</span>
                <p className="text-white font-semibold">{id.species || id.scientificName} • {id.family}</p>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
                <span className="font-bold text-slate-400 uppercase block mb-1">{t.nativeOrigin}</span>
                <p className="text-emerald-300 font-semibold">{id.origin}</p>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
                <span className="font-bold text-slate-400 uppercase block mb-1">{t.botanicalDescription}</span>
                <p className="text-slate-300">{id.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-950/70 border border-slate-800/80 p-5 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">{t.whatIsThisPlant}</span>
                <p className="text-sm text-slate-200 leading-relaxed">{pi.introduction.whatIsThisPlant}</p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800/80 p-5 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">{t.whatIsItUsedFor}</span>
                <p className="text-sm text-slate-200 leading-relaxed">{pi.introduction.whatIsItUsedFor}</p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800/80 p-5 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{t.whereDoesItGrow}</span>
                <p className="text-sm text-slate-200 leading-relaxed">{pi.introduction.whereDoesItGrow}</p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800/80 p-5 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">{t.whatMakesItSpecial}</span>
                <p className="text-sm text-slate-200 leading-relaxed">{pi.introduction.whatMakesItSpecial}</p>
              </div>
            </div>
          </div>

          {/* Morphological Characteristics */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="text-xl font-extrabold text-white">{t.morphologicalTitle}</h3>
              <p className="text-xs text-slate-400 mt-1">{t.morphologicalSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">{t.leafShapeLabel}</span>
                <p className="text-sm font-semibold text-white">{pi.characteristics.leafShape}</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">{t.leafColorLabel}</span>
                <p className="text-sm font-semibold text-white">{pi.characteristics.leafColor}</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">{t.stemStructureLabel}</span>
                <p className="text-sm font-semibold text-white">{pi.characteristics.stemCharacteristics}</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">{t.flowerCharacteristicsLabel}</span>
                <p className="text-sm font-semibold text-white">{pi.characteristics.flowerCharacteristics}</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">{t.rootArchitectureLabel}</span>
                <p className="text-sm font-semibold text-white">{pi.characteristics.rootInformation}</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase">{t.growthPatternLabel}</span>
                <p className="text-sm font-semibold text-white">{pi.characteristics.growthPattern}</p>
              </div>

              {pi.characteristics.approximateRequirements && (
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1 sm:col-span-2 lg:col-span-3">
                  <span className="text-xs font-bold text-slate-400 uppercase">{t.approxGrowingReqsLabel}</span>
                  <p className="text-sm font-semibold text-emerald-300">{pi.characteristics.approximateRequirements}</p>
                </div>
              )}
            </div>

            {id.mainCharacteristics && id.mainCharacteristics.length > 0 && (
              <div className="pt-4 space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.keyBotanicalDistinctions}</h4>
                <div className="flex flex-wrap gap-2">
                  {id.mainCharacteristics.map((c, idx) => (
                    <span key={idx} className="px-3.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 font-medium">
                      ✓ {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: COMPLETE CARE GUIDE */}
      {activeTab === 'care' && (
        <div className="print:hidden space-y-8 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Watering Guide */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center space-x-3 text-cyan-400 border-b border-slate-800 pb-3">
                <Droplets className="w-6 h-6" />
                <h3 className="text-lg font-bold text-white">{t.wateringGuide}</h3>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.frequencyLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.watering.frequency}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.volumeDepthLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.watering.volume}</p>
                </div>
                <div className="pt-2 space-y-2">
                  <span className="text-xs font-bold text-amber-400 uppercase block">{t.signsOverwatering}</span>
                  <ul className="text-xs text-slate-300 space-y-1">
                    {cg.watering.signsOfOverwatering.map((s, idx) => (
                      <li key={idx} className="flex items-center space-x-2">
                        <span className="text-amber-400">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 space-y-2">
                  <span className="text-xs font-bold text-cyan-400 uppercase block">{t.signsUnderwatering}</span>
                  <ul className="text-xs text-slate-300 space-y-1">
                    {cg.watering.signsOfUnderwatering.map((s, idx) => (
                      <li key={idx} className="flex items-center space-x-2">
                        <span className="text-cyan-400">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Sunlight & Placement */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center space-x-3 text-amber-400 border-b border-slate-800 pb-3">
                <Sun className="w-6 h-6" />
                <h3 className="text-lg font-bold text-white">{t.sunlightGuide}</h3>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.lightExposureLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.sunlight.type}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.dailySunlightHoursLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.sunlight.hoursPerDay}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.recommendedPlacementLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.sunlight.placement}</p>
                </div>
              </div>
            </div>

            {/* Soil & Drainage */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center space-x-3 text-emerald-400 border-b border-slate-800 pb-3">
                <Sprout className="w-6 h-6" />
                <h3 className="text-lg font-bold text-white">{t.soilGuide}</h3>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.optimalSoilMixLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.soil.soilType}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.drainageStandardLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.soil.drainage}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.targetSoilPhLabel}</span>
                  <p className="text-emerald-300 font-bold">{cg.soil.phRange}</p>
                </div>
              </div>
            </div>

            {/* Temperature & Humidity */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center space-x-3 text-rose-400 border-b border-slate-800 pb-3">
                <Thermometer className="w-6 h-6" />
                <h3 className="text-lg font-bold text-white">{t.tempHumidity}</h3>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.idealTempRangeLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.temperature.idealRange}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.humidityNeedsLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.temperature.humidityRequirements}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase block">{t.seasonalClimateCareLabel}</span>
                  <p className="text-slate-200 font-medium">{cg.temperature.seasonalCare}</p>
                </div>
              </div>
            </div>

            {/* Fertilizer & Maintenance */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 md:col-span-2">
              <div className="flex items-center space-x-3 text-teal-400 border-b border-slate-800 pb-3">
                <ShieldCheck className="w-6 h-6" />
                <h3 className="text-lg font-bold text-white">{t.fertilizerGuide}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">{t.fertilizerTypeLabel}</span>
                    <p className="text-slate-200 font-medium">{cg.fertilizer.recommendedType}</p>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">{t.applicationTimingFreqLabel}</span>
                    <p className="text-slate-200 font-medium">{cg.fertilizer.applicationTiming} • {cg.fertilizer.frequency}</p>
                  </div>
                  {cg.fertilizer.deficiencySigns.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-amber-400 uppercase block">{t.deficiencySignsLabel}</span>
                      <ul className="text-xs text-slate-300 space-y-1 mt-1">
                        {cg.fertilizer.deficiencySigns.map((d, i) => (
                          <li key={i}>• {d}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">{t.pruningTrimmingLabel}</span>
                    <p className="text-slate-200 font-medium">{cg.maintenance.pruningInstructions}</p>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">{t.leafCleaningLabel}</span>
                    <p className="text-slate-200 font-medium">{cg.maintenance.leafCleaning}</p>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase block">{t.repottingSupportLabel}</span>
                    <p className="text-slate-200 font-medium">{cg.maintenance.repottingGuidance}</p>
                  </div>
                  {cg.maintenance.growthMaintenance && (
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase block">{t.ongoingGrowthMaintenanceLabel}</span>
                      <p className="text-slate-200 font-medium">{cg.maintenance.growthMaintenance}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Common Care Mistakes to Avoid */}
            {Array.isArray(cg.commonCareMistakes) && cg.commonCareMistakes.length > 0 && (
              <div className="bg-amber-950/35 border border-amber-500/35 rounded-3xl p-6 shadow-xl space-y-4 md:col-span-2">
                <div className="flex items-center space-x-3 text-amber-400 border-b border-amber-500/25 pb-3">
                  <AlertTriangle className="w-6 h-6" />
                  <h3 className="text-lg font-bold text-white">{t.commonCareMistakesLabel}</h3>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-amber-100/90">
                  {cg.commonCareMistakes.map((mistake, idx) => (
                    <li key={idx} className="bg-slate-950/65 border border-amber-500/25 rounded-2xl p-3.5 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>
      )}

      {/* TAB 4: USES, EDIBILITY & TOXICITY */}
      {activeTab === 'uses' && (
        <div className="print:hidden space-y-8 animate-fadeIn">
          
          {/* TOXICITY WARNING BANNER */}
          <div className={`p-6 rounded-3xl border shadow-2xl relative overflow-hidden ${
            ub.edibility?.isEdible 
              ? 'bg-emerald-950/40 border-emerald-500/40' 
              : 'bg-rose-950/40 border-rose-500/50 shadow-rose-950/50'
          }`}>
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-2xl shrink-0 ${
                ub.edibility?.isEdible ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
              }`}>
                {ub.edibility?.isEdible ? <CheckCircle2 className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-lg font-extrabold text-white">
                    {ub.edibility?.isEdible ? t.edibleProduceTitle : t.toxicityWarningTitle}
                  </h3>
                  <span className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase ${
                    ub.edibility?.isEdible ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'
                  }`}>
                    {ub.edibility?.isEdible ? t.edibleBadge : t.nonEdibleToxicBadge}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-200 leading-relaxed">
                  {ub.edibility?.toxicityWarning}
                </p>
                {ub.edibility?.safetyNotice && (
                  <p className="text-xs text-slate-400 italic pt-1">{ub.edibility.safetyNotice}</p>
                )}
              </div>
            </div>
          </div>

          {/* SMART NUTRITIONAL / PLANT CHARACTERISTICS DISPLAY */}
          {ub.edibility?.isEdible &&
            ni.nutritionStatus !== 'not_verified' &&
            ni.nutritionStatus !== 'unavailable' &&
            ni.nutritionStatus !== 'not_applicable' &&
            ni.calories &&
            !/^(0\s*kcal|n\/a|unknown|unavailable|information unavailable|none)$/i.test(ni.calories.trim()) ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Apple className="w-5 h-5 text-emerald-400" />
                  <span>{t.culinaryPrepTitle}</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase block mb-1">{t.ediblePartsLabel}</span>
                  <ul className="text-slate-200 font-medium space-y-1">
                    {ub.edibility.edibleParts.map((p, i) => <li key={i}>✓ {p}</li>)}
                  </ul>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase block mb-1">{t.cookingMethodsLabel}</span>
                  <ul className="text-slate-200 font-medium space-y-1">
                    {ub.edibility.commonCookingMethods.map((m, i) => <li key={i}>• {m}</li>)}
                  </ul>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase block mb-1">{t.preparationTipsLabel}</span>
                  <p className="text-slate-200 font-medium">{ub.edibility.foodPreparation}</p>
                </div>
              </div>

              {/* Verified Nutritional Table */}
              <div className="pt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                    <Carrot className="w-4 h-4 text-emerald-400" />
                    <span>{t.nutritionalInfo}</span>
                  </h4>
                  <span className="text-xs bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30">
                    {t.per100g}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
                  {[
                    { label: t.calories, val: ni.calories, cls: 'text-emerald-400' },
                    { label: t.protein, val: ni.protein, cls: 'text-teal-400' },
                    { label: t.carbs, val: ni.carbohydrates, cls: 'text-cyan-400' },
                    { label: t.fiber, val: ni.dietaryFiber, cls: 'text-emerald-300' },
                    { label: t.sugars, val: ni.naturalSugars, cls: 'text-amber-300' },
                    { label: t.fat, val: ni.fat, cls: 'text-slate-300' },
                  ]
                    .filter(m => m.val && !/^(n\/a|unknown|unavailable|information unavailable|none)$/i.test(m.val.trim()))
                    .map((metric, idx) => (
                      <div key={idx} className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                        <span className="text-xs text-slate-400 block">{metric.label}</span>
                        <span className={`text-lg font-extrabold ${metric.cls}`}>{metric.val}</span>
                      </div>
                    ))}
                </div>

                {((ni.vitamins && ni.vitamins.length > 0) || (ni.minerals && ni.minerals.length > 0)) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {ni.vitamins && ni.vitamins.length > 0 && (
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                        <span className="text-xs font-bold text-emerald-400 uppercase block">{t.keyVitaminsLabel}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {ni.vitamins.map((v, i) => (
                            <span key={i} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300">{v}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {ni.minerals && ni.minerals.length > 0 && (
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                        <span className="text-xs font-bold text-teal-400 uppercase block">{t.keyMineralsLabel}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {ni.minerals.map((m, i) => (
                            <span key={i} className="px-2.5 py-1 rounded-lg bg-teal-500/10 border border-teal-500/30 text-xs text-teal-300">{m}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {ni.nutritionalBenefits && ni.nutritionalBenefits.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{t.nutritionalBenefitsLabel}</span>
                    <ul className="text-xs text-slate-300 space-y-1">
                      {ni.nutritionalBenefits.map((b, i) => (
                        <li key={i} className="flex items-start space-x-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : ni.nutritionStatus === 'not_verified' || (!ub.edibility?.isEdible && hp.aiConfidencePercentage < 60) ? (
            <div className="bg-amber-950/40 border border-amber-500/40 rounded-3xl p-6 shadow-xl space-y-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-base font-extrabold text-amber-300">{t.edibilityNotVerifiedTitle}</h4>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {ni.disclaimer || t.edibilityNotVerifiedDesc}
                  </p>
                </div>
              </div>
            </div>
          ) : ni.nutritionStatus === 'unavailable' ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex items-start space-x-4">
              <Info className="w-6 h-6 text-cyan-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">{t.infoNotAvailable}</h4>
                <p className="text-xs text-slate-300">{ni.disclaimer || t.infoNotAvailable}</p>
              </div>
            </div>
          ) : (
            /* Ornamental / Non-edible specimen: Display Plant Characteristics instead of nutrition table */
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Leaf className="w-5 h-5 text-emerald-400" />
                  <span>{t.morphologicalTitle}</span>
                </h3>
                <span className="text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {ni.disclaimer || t.notApplicableNonEdible}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="font-bold text-emerald-400 uppercase block">{t.leafShapeLabel}</span>
                  <p className="text-slate-200">{pi.characteristics.leafShape}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="font-bold text-teal-400 uppercase block">{t.leafColorLabel}</span>
                  <p className="text-slate-200">{pi.characteristics.leafColor}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="font-bold text-cyan-400 uppercase block">{t.growthPatternLabel}</span>
                  <p className="text-slate-200">{pi.characteristics.growthPattern}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="font-bold text-amber-400 uppercase block">{t.approxGrowingReqsLabel}</span>
                  <p className="text-slate-200">{pi.characteristics.approximateRequirements}</p>
                </div>
              </div>
            </div>
          )}

          {/* Plant Uses & Benefits Categories */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <h3 className="text-xl font-extrabold text-white">{t.plantUsesTitle}</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-emerald-400 uppercase">{t.practicalUsesLabel}</span>
                <ul className="text-xs text-slate-300 space-y-1">
                  {ub.practicalUses.map((u, i) => <li key={i}>• {u}</li>)}
                </ul>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-teal-400 uppercase">{t.agriculturalUsesLabel}</span>
                <ul className="text-xs text-slate-300 space-y-1">
                  {ub.agriculturalUses.map((u, i) => <li key={i}>• {u}</li>)}
                </ul>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-cyan-400 uppercase">{t.gardeningUsesLabel}</span>
                <ul className="text-xs text-slate-300 space-y-1">
                  {ub.gardeningUses.map((u, i) => <li key={i}>• {u}</li>)}
                </ul>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-rose-400 uppercase">{t.decorativeUsesLabel}</span>
                <ul className="text-xs text-slate-300 space-y-1">
                  {ub.decorativeUses.map((u, i) => <li key={i}>• {u}</li>)}
                </ul>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-emerald-300 uppercase">{t.environmentalWildlifeLabel}</span>
                <ul className="text-xs text-slate-300 space-y-1">
                  {ub.environmentalBenefits.map((u, i) => <li key={i}>• {u}</li>)}
                </ul>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-amber-300 uppercase">{t.traditionalCommercialLabel}</span>
                <ul className="text-xs text-slate-300 space-y-1">
                  {ub.commercialUses.concat(ub.traditionalUses).slice(0, 4).map((u, i) => <li key={i}>• {u}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PROTECTION & DISEASE TREATMENT */}
      {activeTab === 'protection' && (
        <div className="print:hidden space-y-8 animate-fadeIn">
          
          {/* Active Pathology Diagnosis Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{t.pathologyAssessmentTitle}</span>
                <h3 className="text-2xl font-extrabold text-white mt-1">{pi.possibleDiseaseInfo.diseaseName}</h3>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-xs text-slate-400">{t.severity}:</span>
                <span className={`text-xs font-black px-4 py-1.5 rounded-full uppercase ${
                  pi.possibleDiseaseInfo.severityEstimate === 'None'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : pi.possibleDiseaseInfo.severityEstimate === 'Low'
                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                    : pi.possibleDiseaseInfo.severityEstimate === 'Moderate'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                }`}>
                  {pi.possibleDiseaseInfo.severityEstimate}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">{t.visibleSymptoms}</span>
                <ul className="text-slate-300 space-y-1.5">
                  {pi.possibleDiseaseInfo.visibleSymptoms.map((s, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-amber-400 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{t.possiblePathogenicCauses}</span>
                <ul className="text-slate-300 space-y-1.5">
                  {pi.possibleDiseaseInfo.possibleCauses.map((c, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-cyan-400 font-bold">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2 md:col-span-2 lg:col-span-1">
                <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">{t.howItSpreadsLabel}</span>
                <p className="text-slate-300 leading-relaxed">
                  {pi.possibleDiseaseInfo.spreadMechanism || t.noneDetectedVisually}
                </p>
              </div>
            </div>

            {/* HOW TO PROTECT YOUR PLANT Section */}
            <div className="pt-4 border-t border-slate-800 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center space-x-2 bg-emerald-500/15 border border-emerald-500/40 px-4 py-2 rounded-2xl text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
                  <Shield className="w-4 h-4" />
                  <span>{t.protectYourPlantHeading}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProtectionPlan(v => !v)}
                  aria-expanded={showProtectionPlan}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition"
                >
                  <span>{showProtectionPlan ? t.collapseSection : t.expandSection}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showProtectionPlan ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {showProtectionPlan && (
                <div className="space-y-6">
                  {/* Organic & Safe Treatment Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-950 p-5 rounded-2xl border border-emerald-900/40 space-y-3">
                      <div className="flex items-center space-x-2 text-emerald-400">
                        <CheckCircle2 className="w-5 h-5" />
                        <h4 className="text-sm font-bold text-white">{t.safeTreatmentOptionsLabel}</h4>
                      </div>
                      <ul className="text-xs text-slate-300 space-y-2">
                        {pt.safeTreatmentOptions.map((tr, i) => (
                          <li key={i} className="flex items-start space-x-2">
                            <span className="text-emerald-400">✓</span>
                            <span>{tr}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-slate-950 p-5 rounded-2xl border border-teal-900/40 space-y-3">
                      <div className="flex items-center space-x-2 text-teal-400">
                        <Leaf className="w-5 h-5" />
                        <h4 className="text-sm font-bold text-white">{t.organicRemediesLabel}</h4>
                      </div>
                      <ul className="text-xs text-slate-300 space-y-2">
                        {pt.organicTreatmentSuggestions.map((ot, i) => (
                          <li key={i} className="flex items-start space-x-2">
                            <span className="text-teal-400">✓</span>
                            <span>{ot}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Preventive Protection, Pest Defense & Early Warning Signs */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                      <span className="text-xs font-bold text-emerald-400 uppercase block">{t.diseasePreventionLabel}</span>
                      <ul className="text-xs text-slate-300 space-y-1.5">
                        {pt.diseaseProtection.map((item, i) => <li key={i}>• {item}</li>)}
                      </ul>
                    </div>
                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                      <span className="text-xs font-bold text-teal-400 uppercase block">{t.pestPreventionLabel}</span>
                      <ul className="text-xs text-slate-300 space-y-1.5">
                        {pt.pestPrevention.map((item, i) => <li key={i}>• {item}</li>)}
                      </ul>
                    </div>
                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
                      <span className="text-xs font-bold text-amber-400 uppercase block">{t.earlyWarningSignsLabel}</span>
                      <ul className="text-xs text-slate-300 space-y-1.5">
                        {pt.earlyWarningSigns.map((item, i) => <li key={i}>• {item}</li>)}
                      </ul>
                    </div>
                  </div>

                  {pi.possibleDiseaseInfo.recommendedNextSteps && pi.possibleDiseaseInfo.recommendedNextSteps.length > 0 && (
                    <div className="bg-slate-950 p-5 rounded-2xl border border-emerald-500/30 space-y-2">
                      <span className="text-xs font-bold text-emerald-400 uppercase block">{t.recommendedNextStepsLabel}</span>
                      <ul className="text-xs text-slate-200 space-y-1.5">
                        {pi.possibleDiseaseInfo.recommendedNextSteps.map((step, i) => (
                          <li key={i} className="flex items-start space-x-2">
                            <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5 rtl:rotate-180" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Cultural & Soil Management Rules */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 pt-2 text-xs">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="font-bold text-cyan-400 uppercase">{t.waterManagementLabel}</span>
                      <p className="text-slate-300">{pt.waterManagement}</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="font-bold text-amber-400 uppercase">{t.fertilizerDisciplineLabel}</span>
                      <p className="text-slate-300">{pt.fertilizerManagement}</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="font-bold text-teal-400 uppercase">{t.soilMaintenanceLabel}</span>
                      <p className="text-slate-300">{pt.soilMaintenance || cg.soil.drainage}</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="font-bold text-emerald-400 uppercase">{t.environmentalProtectionLabel}</span>
                      <p className="text-slate-300">{pt.environmentalProtection}</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                      <span className="font-bold text-rose-400 uppercase">{t.consultExtensionExpertLabel}</span>
                      <p className="text-slate-300">{pt.whenToConsultExpert}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: GROWTH INFORMATION & SMART CARE SCHEDULE */}
      {activeTab === 'schedule' && (
        <div className="print:hidden space-y-8 animate-fadeIn">
          
          {/* Interactive Weekly Care Schedule */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-xl font-extrabold text-white flex items-center space-x-2">
                  <Calendar className="w-6 h-6 text-emerald-400" />
                  <span>{t.weeklyCareSchedule}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">{t.weeklyCareSubtitle}</p>
              </div>
              <button
                onClick={() => onSaveToGarden(analysis)}
                className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center space-x-2 hover:bg-emerald-500/30 transition"
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>{t.trackInMyGarden}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scheduleDays.map(({ key, label }) => {
                const task = cs[key];
                const isChecked = !!checkedScheduleTasks[key];
                return (
                  <div
                    key={key}
                    onClick={() => toggleTask(key)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start space-x-3.5 ${
                      isChecked 
                        ? 'bg-emerald-950/30 border-emerald-500/40 text-slate-400' 
                        : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-white'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition ${
                      isChecked 
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950' 
                        : 'border-slate-700 bg-slate-900 text-transparent'
                    }`}>
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">{label}</span>
                      <p className={`text-sm ${isChecked ? 'line-through text-slate-400' : 'text-slate-200'}`}>
                        {task}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {cs.seasonalTips && (
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800/80 flex items-start space-x-3">
                <Info className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-teal-300 uppercase tracking-wider">{t.seasonalAdviceLabel}</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{cs.seasonalTips}</p>
                </div>
              </div>
            )}
          </div>

          {/* Plant Growth Stages & Timeline */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-xl font-extrabold text-white">{t.growthStagesTimelineTitle}</h3>
              <p className="text-xs text-slate-400 mt-1">{t.growthStagesTimelineSubtitle}</p>
            </div>

            {/* Growth Stages Timeline */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.lifecycleStagesLabel}</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {gi.growthStages.map((st, i) => (
                  <div key={i} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center relative">
                    <span className="text-[10px] font-bold text-emerald-400 block mb-1">{t.stagePrefix} 0{i + 1}</span>
                    <p className="text-xs font-bold text-white">{st}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs pt-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="font-bold text-slate-400 uppercase">{t.germinationInfoLabel}</span>
                <p className="text-slate-200 font-medium">{gi.germinationInfo}</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="font-bold text-slate-400 uppercase">{t.timeToMaturityLabel}</span>
                <p className="text-emerald-400 font-bold">{gi.approxGrowingTime}</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="font-bold text-slate-400 uppercase">{t.floweringSeasonLabel}</span>
                <p className="text-slate-200 font-medium">{gi.floweringSeason}</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                <span className="font-bold text-slate-400 uppercase">{t.fruitingHarvestLabel}</span>
                <p className="text-teal-400 font-bold">{gi.fruitingSeason}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {gi.suitablePlantingSeason && (
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="font-bold text-amber-400 uppercase">{t.suitablePlantingSeasonLabel}</span>
                  <p className="text-slate-200">{gi.suitablePlantingSeason}</p>
                </div>
              )}
              {gi.harvestingInfo && (
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="font-bold text-emerald-400 uppercase">{t.harvestingGuidanceLabel}</span>
                  <p className="text-slate-200">{gi.harvestingInfo}</p>
                </div>
              )}
              {gi.suitableConditions && (
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="font-bold text-cyan-400 uppercase">{t.suitableConditionsLabel}</span>
                  <p className="text-slate-200">{gi.suitableConditions}</p>
                </div>
              )}
            </div>

            {gi.verifiedVsEstimatedNote && (
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 text-xs flex items-start gap-2.5 text-slate-300">
                <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-cyan-400 me-1.5">{t.verifiedVsEstimatedLabel}:</span>
                  <span>{gi.verifiedVsEstimatedNote}</span>
                </div>
              </div>
            )}

            {gi.propagationMethods && gi.propagationMethods.length > 0 && (
              <div className="pt-2 space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{t.propagationMethodsLabel}</span>
                <div className="flex flex-wrap gap-2">
                  {gi.propagationMethods.map((m, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                      🌿 {m}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FULL PRINTABLE REPORT (Exports ALL sections when clicking Download PDF Report) */}
      <div className="hidden print:block space-y-6 text-slate-900">
        <div className="border-b-2 border-emerald-700 pb-3">
          <h2 className="text-xl font-extrabold">{t.pdfReportTitle}</h2>
          <p className="text-xs text-slate-600">
            {t.pdfLangLabel}: {selectedLang} • {t.pdfIdLabel}: {id.commonName} ({id.scientificName}) • {t.pdfFamilyLabel}: {id.family}
          </p>
        </div>

        <section className="space-y-2">
          <h3 className="text-base font-bold border-b border-slate-300 pb-1">{t.pdfSection1}</h3>
          <div className="grid grid-cols-4 gap-2 text-xs">
            <div className="p-2 border rounded"><strong>{t.overallHealth}:</strong> {hp.overallHealthScore}%</div>
            <div className="p-2 border rounded"><strong>{t.healthyTissue}:</strong> {hp.healthyConditionPercentage}%</div>
            <div className="p-2 border rounded"><strong>{t.unhealthyCondition}:</strong> {hp.unhealthyConditionPercentage}%</div>
            <div className="p-2 border rounded"><strong>{t.diseaseSeverity}:</strong> {hp.diseaseSeverityPercentage}%</div>
            <div className="p-2 border rounded"><strong>{t.visiblePhysicalDamage}:</strong> {hp.visibleDamagePercentage}%</div>
            <div className="p-2 border rounded"><strong>{t.leafHealth}:</strong> {hp.leafHealthPercentage}%</div>
            <div className="p-2 border rounded"><strong>{t.aiConfidence}:</strong> {hp.aiConfidencePercentage}%</div>
            <div className="p-2 border rounded"><strong>{t.imageQuality}:</strong> {hp.imageQualityScore}%</div>
          </div>
          <p className="text-xs"><strong>{t.diagnosticSummary}:</strong> {hp.assessmentSummary}</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold border-b border-slate-300 pb-1">{t.pdfSection2}</h3>
          <p className="text-xs"><strong>{t.nativeOrigin}:</strong> {id.origin} • <strong>{t.botanicalDescription}:</strong> {id.description}</p>
          <p className="text-xs">{pi.introduction.whatIsThisPlant} {pi.introduction.whatIsItUsedFor}</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div><strong>{t.leafShapeLabel}:</strong> {pi.characteristics.leafShape}; {pi.characteristics.leafColor}</div>
            <div><strong>{t.stemStructureLabel}:</strong> {pi.characteristics.stemCharacteristics}; {pi.characteristics.flowerCharacteristics}</div>
            <div><strong>{t.rootArchitectureLabel}:</strong> {pi.characteristics.rootInformation}; {pi.characteristics.growthPattern}</div>
            <div><strong>{t.approxGrowingReqsLabel}:</strong> {pi.characteristics.approximateRequirements}</div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold border-b border-slate-300 pb-1">{t.pdfSection3}</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div><strong>{t.wateringGuide}:</strong> {cg.watering.frequency} ({cg.watering.volume})</div>
            <div><strong>{t.sunlightGuide}:</strong> {cg.sunlight.type} • {cg.sunlight.hoursPerDay} ({cg.sunlight.placement})</div>
            <div><strong>{t.soilGuide}:</strong> {cg.soil.soilType} • {cg.soil.phRange} • {cg.soil.drainage}</div>
            <div><strong>{t.tempHumidity}:</strong> {cg.temperature.idealRange} • {t.humidityNeedsLabel}: {cg.temperature.humidityRequirements}</div>
            <div><strong>{t.fertilizerTypeLabel}:</strong> {cg.fertilizer.recommendedType} ({cg.fertilizer.frequency})</div>
            <div><strong>{t.pruningTrimmingLabel}:</strong> {cg.maintenance.pruningInstructions}</div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold border-b border-slate-300 pb-1">{t.pdfSection4}</h3>
          <p className="text-xs">
            <strong>{t.edibleLabel}:</strong> {ub.edibility?.isEdible ? `${t.edibleBadge} (${ub.edibility.edibleParts.join(', ')})` : t.nonEdibleToxicBadge} — {ub.edibility?.toxicityWarning}
          </p>
          <p className="text-xs">
            <strong>{t.nutritionalInfo} ({t.per100g}):</strong> {ni.isEdible ? `${t.calories} ${ni.calories}, ${t.protein} ${ni.protein}, ${t.carbs} ${ni.carbohydrates}, ${t.fiber} ${ni.dietaryFiber}, ${t.sugars} ${ni.naturalSugars}, ${t.fat} ${ni.fat}` : (ni.disclaimer || t.notApplicableNonEdible)}
          </p>
          <p className="text-xs"><strong>{t.practicalUsesLabel}:</strong> {[...ub.practicalUses, ...ub.agriculturalUses, ...ub.environmentalBenefits].slice(0, 5).join('؛ ')}</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold border-b border-slate-300 pb-1">{t.pdfSection5}</h3>
          <p className="text-xs"><strong>{t.pathologyAssessmentTitle}:</strong> {pi.possibleDiseaseInfo.diseaseName} ({t.severity}: {pi.possibleDiseaseInfo.severityEstimate})</p>
          <p className="text-xs"><strong>{t.visibleSymptoms}:</strong> {pi.possibleDiseaseInfo.visibleSymptoms.join('؛ ') || t.noneReported}</p>
          <p className="text-xs"><strong>{t.safeTreatmentOptionsLabel}:</strong> {[...pt.safeTreatmentOptions, ...pt.organicTreatmentSuggestions].join('؛ ')}</p>
          <p className="text-xs"><strong>{t.consultExtensionExpertLabel}:</strong> {pt.whenToConsultExpert}</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold border-b border-slate-300 pb-1">{t.pdfSection6}</h3>
          <p className="text-xs"><strong>{t.lifecycleStagesLabel}:</strong> {gi.growthStages.join(' → ')} | <strong>{t.timeToMaturityLabel}:</strong> {gi.approxGrowingTime}</p>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {scheduleDays.map(({ key, label }) => (
              <div key={key}><strong>{label}:</strong> {cs[key]}</div>
            ))}
          </div>
          <p className="text-xs"><strong>{t.seasonalAdviceLabel}:</strong> {cs.seasonalTips}</p>
        </section>
      </div>

      {/* Scientific Disclaimer Footer */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 text-xs text-slate-400 leading-relaxed text-center max-w-4xl mx-auto">
        <p>
          <b>{t.disclaimerTitle}:</b> {analysis.scientificDisclaimer || analysis.disclaimer || t.disclaimerText}
        </p>
      </div>

    </div>
  );
};
