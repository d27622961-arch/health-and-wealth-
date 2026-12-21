/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Camera, Upload, Sparkles, History, AlertCircle, CheckCircle2,
  Apple, Globe, Trash2, Send, ArrowRight, X, Leaf, Sprout, Bug,
  CloudUpload, Image as ImageIcon, ChevronDown, Settings, RefreshCw
} from 'lucide-react';
import {
  LANGUAGES,
  TRANSLATIONS,
  LOCALIZED_SAMPLE_META,
  TranslationDictionary
} from './translations';
import {
  SAMPLE_ITEMS,
  SampleItem,
  CompletePlantAnalysis,
  FoodAnalysisResult,
  PlantAnalysisResult
} from './sampleItems';
import type { SavedPlantRecord, GardenCareEventType } from './components/MyGardenView';
import { CameraScanner } from './components/CameraScanner';
import type { UserSettings } from './components/UserSettingsView';

const DEFAULT_USER_SETTINGS: UserSettings = {
  defaultFacingMode: 'environment',
  jpegQuality: 0.88,
  autoSaveHistory: true,
};

const PlantDoctorDashboard = lazy(() =>
  import('./components/PlantDoctorDashboard').then(m => ({ default: m.PlantDoctorDashboard }))
);
const MyGardenView = lazy(() =>
  import('./components/MyGardenView').then(m => ({ default: m.MyGardenView }))
);
const PlantComparisonView = lazy(() =>
  import('./components/PlantComparisonView').then(m => ({ default: m.PlantComparisonView }))
);
const DiseaseLibraryView = lazy(() =>
  import('./components/DiseaseLibraryView').then(m => ({ default: m.DiseaseLibraryView }))
);
const UserSettingsView = lazy(() =>
  import('./components/UserSettingsView').then(m => ({ default: m.UserSettingsView }))
);

const LANG_STORAGE_KEY = 'plant_scanner_lang';
const SETTINGS_STORAGE_KEY = 'plant_scanner_settings';

const MAX_UPLOAD_DIMENSION = 1280;
const MAX_COMPRESSED_DATA_URL_LEN = 3_200_000; // Stays safely under Vercel's 4.5MB serverless request body limit

const API_STATUS_LABELS: Record<string, {
  checking: string;
  retryConnection: string;
  recheck: string;
  verify: string;
  verifyLiveAi: string;
  verifyingLiveAi: string;
  verifiedConnected: string;
  serverReady: string;
  serverConfigured: string;
  configRequired: string;
  serverKeyMissing: string;
  backendUnreachable: string;
  timedOut: string;
}> = {
  English: {
    checking: 'Checking...',
    retryConnection: 'Retry Connection',
    recheck: 'Re-check',
    verify: 'Verify',
    verifyLiveAi: 'Verify Live AI',
    verifyingLiveAi: 'Verifying live AI...',
    verifiedConnected: 'Verified Connected',
    serverReady: 'Server Ready',
    serverConfigured: 'Server Configured',
    configRequired: 'Server Configuration Required',
    serverKeyMissing: 'Server AI configuration is missing. Please configure GEMINI_API_KEY on the server.',
    backendUnreachable: 'Unable to reach the backend AI server. Please check deployment routing and retry.',
    timedOut: 'Connection check timed out. Please retry.',
  },
  Urdu: {
    checking: 'جانچ جاری ہے...',
    retryConnection: 'دوبارہ رابطہ کریں',
    recheck: 'دوبارہ جانچیں',
    verify: 'تصدیق کریں',
    verifyLiveAi: 'لائیو اے آئی کی تصدیق کریں',
    verifyingLiveAi: 'لائیو اے آئی کی تصدیق جاری ہے...',
    verifiedConnected: 'تصدیق شدہ اور منسلک',
    serverReady: 'سرور تیار ہے',
    serverConfigured: 'سرور ترتیب شدہ ہے',
    configRequired: 'سرور کنفیگریشن درکار ہے',
    serverKeyMissing: 'سرور پر مصنوعی ذہانت کی ترتیب موجود نہیں ہے۔ براہِ کرم سرور ماحول میں کلید شامل کریں۔',
    backendUnreachable: 'بیک اینڈ سرور سے رابطہ نہیں ہو سکا۔ براہِ کرم تعیناتی چیک کریں اور دوبارہ کوشش کریں۔',
    timedOut: 'رابطے کی جانچ کا وقت ختم ہو گیا۔ براہِ کرم دوبارہ کوشش کریں۔',
  },
  Sindhi: {
    checking: 'جاچ جاري آهي...',
    retryConnection: 'ٻيهر رابطو ڪريو',
    recheck: 'ٻيهر چڪاسيو',
    verify: 'تصديق ڪريو',
    verifyLiveAi: 'لائيو اي آءِ جي تصديق ڪريو',
    verifyingLiveAi: 'لائيو اي آءِ جي تصديق جاري آهي...',
    verifiedConnected: 'تصديق ٿيل ۽ ڳنڍيل',
    serverReady: 'سرور تيار آهي',
    serverConfigured: 'سرور ترتيب ڏنل آهي',
    configRequired: 'سرور سيٽنگ گهربل آهي',
    serverKeyMissing: 'سرور تي اي آءِ سيٽنگ موجود ناهي. مهرباني ڪري سرور ماحول ۾ چاٻي شامل ڪريو.',
    backendUnreachable: 'سرور سان رابطو نه ٿي سگهيو. مهرباني ڪري ٻيهر ڪوشش ڪريو.',
    timedOut: 'رابطي جي جانچ جو وقت ختم ٿي ويو. مهرباني ڪري ٻيهر ڪوشش ڪريو.',
  },
  Arabic: {
    checking: 'جارٍ الفحص...',
    retryConnection: 'إعادة المحاولة',
    recheck: 'إعادة الفحص',
    verify: 'تحقق',
    verifyLiveAi: 'التحقق من الذكاء الاصطناعي المباشر',
    verifyingLiveAi: 'جارٍ التحقق من الاتصال المباشر...',
    verifiedConnected: 'متصل ومؤكد',
    serverReady: 'الخادم جاهز',
    serverConfigured: 'تم إعداد الخادم',
    configRequired: 'مطلوب إعداد الخادم',
    serverKeyMissing: 'إعداد الذكاء الاصطناعي مفقود على الخادم. يرجى ضبط متغير البيئة GEMINI_API_KEY على الخادم.',
    backendUnreachable: 'تعذر الوصول إلى خادم الذكاء الاصطناعي. يرجى التحقق والمحاولة مجدداً.',
    timedOut: 'انتهت مهلة فحص الاتصال. يرجى المحاولة مرة أخرى.',
  },
  Hindi: {
    checking: 'जाँच हो रही है...',
    retryConnection: 'पुनः कनेक्ट करें',
    recheck: 'पुनः जाँचें',
    verify: 'सत्यापित करें',
    verifyLiveAi: 'लाइव एआई सत्यापित करें',
    verifyingLiveAi: 'लाइव एआई की जाँच हो रही है...',
    verifiedConnected: 'सत्यापित और कनेक्टेड',
    serverReady: 'सर्वर तैयार है',
    serverConfigured: 'सर्वर कॉन्फ़िगर है',
    configRequired: 'सर्वर कॉन्फ़िगरेशन आवश्यक',
    serverKeyMissing: 'सर्वर पर एआई कॉन्फ़िगरेशन अनुपस्थित है। कृपया सर्वर एनवायरनमेंट में GEMINI_API_KEY सेट करें।',
    backendUnreachable: 'बैकएंड सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।',
    timedOut: 'कनेक्शन जाँच का समय समाप्त हो गया। कृपया पुनः प्रयास करें।',
  },
};

async function compressDataUrlImage(
  dataUrl: string,
  mimeType: string
): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      if (!w || !h) {
        resolve({ dataUrl, mimeType });
        return;
      }
      const needsResize = w > MAX_UPLOAD_DIMENSION || h > MAX_UPLOAD_DIMENSION;
      if (!needsResize && dataUrl.length < 1_400_000) {
        resolve({ dataUrl, mimeType });
        return;
      }
      const outputMime = mimeType === 'image/webp' ? 'image/webp' : 'image/jpeg';
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ dataUrl, mimeType });
        return;
      }

      const attempts: Array<{ maxDim: number; quality: number }> = [
        { maxDim: MAX_UPLOAD_DIMENSION, quality: 0.84 },
        { maxDim: 1120, quality: 0.74 },
        { maxDim: 960, quality: 0.62 },
      ];
      let latest = dataUrl;
      for (const attempt of attempts) {
        const scale = Math.min(1, attempt.maxDim / Math.max(w, h));
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        latest = canvas.toDataURL(outputMime, attempt.quality);
        if (latest.length <= MAX_COMPRESSED_DATA_URL_LEN) {
          break;
        }
      }
      resolve({ dataUrl: latest, mimeType: outputMime });
    };
    img.onerror = () => resolve({ dataUrl, mimeType });
    img.src = dataUrl;
  });
}

export default function App() {
  const [selectedLang, setSelectedLang] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && TRANSLATIONS[saved]) return saved;
    } catch {
      // ignore storage errors
    }
    return 'English';
  });

  const [activeTab, setActiveTab] = useState<
    | 'home'
    | 'scanner'
    | 'plantScanner'
    | 'garden'
    | 'database'
    | 'diseases'
    | 'comparison'
    | 'knowledge'
    | 'assistant'
    | 'history'
    | 'settings'
    | 'admin'
  >('home');

  const [userSettings, setUserSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_USER_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_USER_SETTINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(userSettings));
    } catch {
      // ignore storage errors
    }
  }, [userSettings]);

  const t: TranslationDictionary = TRANSLATIONS[selectedLang] || TRANSLATIONS['English'];
  const statusLabels = API_STATUS_LABELS[selectedLang] || API_STATUS_LABELS['English'];
  const currentLangObj = LANGUAGES.find(l => l.code === selectedLang) || LANGUAGES[0];
  const isRtl = currentLangObj.rtl;

  // Sync HTML lang, dir, title, and persistence
  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLangObj.isoCode;
    document.title = `${t.appName} — ${t.tagline}`;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, selectedLang);
    } catch {
      // ignore storage errors
    }
  }, [selectedLang, isRtl, currentLangObj, t.appName, t.tagline]);

  // Splash / Intro Loading State
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState<number>(0);

  const loadingMessages = [
    t.splashInit,
    t.splashVision,
    t.splashDatabase,
    t.splashSensors,
    t.splashPreparing
  ];

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += 2;
      if (current <= 100) {
        setLoadProgress(current);
        if (current % 25 === 0 && current < 100) {
          setLoadingMessageIndex(prev => (prev + 1) % 5);
        }
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsLoading(false);
        }, 400);
      }
    }, 40);

    return () => clearInterval(interval);
  }, []);

  // Scanner state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<number>(0);
  const analysisSteps = [
    t.stepPreparing,
    t.stepConnecting,
    t.stepAnalyzing,
    t.stepSymptoms,
    t.stepResults
  ];

  useEffect(() => {
    let stepInterval: ReturnType<typeof setInterval> | undefined;
    if (isAnalyzing) {
      setAnalysisStep(0);
      stepInterval = setInterval(() => {
        setAnalysisStep(prev => (prev < 4 ? prev + 1 : prev));
      }, 1200);
    }
    return () => {
      if (stepInterval) clearInterval(stepInterval);
    };
  }, [isAnalyzing]);

  const [currentAnalysis, setCurrentAnalysis] = useState<FoodAnalysisResult | null>(null);
  const [currentPlantAnalysis, setCurrentPlantAnalysis] = useState<PlantAnalysisResult | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [imageFileName, setImageFileName] = useState<string>('');
  const [imageFileSize, setImageFileSize] = useState<string>('');
  const [captureSource, setCaptureSource] = useState<'camera' | 'upload' | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState<'food' | 'plant'>('food');
  const [apiStatus, setApiStatus] = useState<{
    checked: boolean;
    configured: boolean;
    connected: boolean;
    verifying: boolean;
    error: string | null;
    model?: string;
    latencyMs?: number;
  }>({
    checked: false,
    configured: true,
    connected: false,
    verifying: false,
    error: null,
  });
  const [expandedKnowledgeId, setExpandedKnowledgeId] = useState<number | null>(null);
  const isAnalyzingRef = useRef<boolean>(false);

  // Safely parse JSON from backend /api/* responses (handles proxy/static HTML error pages cleanly)
  const parseApiJson = async (res: Response): Promise<Record<string, any>> => {
    const contentType = res.headers.get('content-type') || '';
    const rawText = await res.text();
    if (!contentType.includes('application/json')) {
      if (!res.ok) {
        throw new Error(`${statusLabels.backendUnreachable} (HTTP ${res.status})`);
      }
      throw new Error(statusLabels.backendUnreachable);
    }
    try {
      return rawText ? JSON.parse(rawText) : {};
    } catch {
      throw new Error(statusLabels.backendUnreachable);
    }
  };

  const checkApiHealth = async (verify = false, retries = 1) => {
    setApiStatus(prev => ({
      ...prev,
      verifying: true,
      error: verify ? null : prev.error,
    }));

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), verify ? 18000 : 10000);

    try {
      const res = await fetch(`/api/health${verify ? '?verify=true' : ''}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      });
      const data = await parseApiJson(res);
      const configured = Boolean(data?.apiConfigured);
      const connected = Boolean(data?.aiConnected);
      const errorMsg = !configured
        ? (data?.code === 'API_KEY_MISSING' ? statusLabels.serverKeyMissing : (data?.error || statusLabels.serverKeyMissing))
        : typeof data?.error === 'string' && data.error.trim()
        ? data.error.trim()
        : verify && !connected
        ? t.apiNotConfiguredWarning
        : null;

      setApiStatus({
        checked: true,
        configured,
        connected,
        verifying: false,
        error: errorMsg,
        model: typeof data?.model === 'string' ? data.model : undefined,
        latencyMs: typeof data?.latencyMs === 'number' ? data.latencyMs : undefined,
      });
    } catch (err: unknown) {
      if (!verify && retries > 0) {
        window.clearTimeout(timer);
        window.setTimeout(() => {
          void checkApiHealth(false, retries - 1);
        }, 1500);
        return;
      }
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const message = isAbort
        ? statusLabels.timedOut
        : err instanceof Error
        ? err.message
        : statusLabels.backendUnreachable;
      setApiStatus(prev => ({
        ...prev,
        checked: true,
        configured: verify ? prev.configured : false,
        connected: false,
        verifying: false,
        error: message,
      }));
    } finally {
      window.clearTimeout(timer);
    }
  };

  // Dynamic Analysis Translation Cache & Active Report Tracking
  const translationCacheRef = useRef<Record<string, CompletePlantAnalysis>>({});
  const activeReportMetaRef = useRef<{
    cacheKey: string;
    mode: 'food' | 'plant';
    sourceLang: string;
    sourcePayload: CompletePlantAnalysis;
  } | null>(null);
  const selectedLangRef = useRef<string>(selectedLang);
  selectedLangRef.current = selectedLang;
  const [isTranslatingReport, setIsTranslatingReport] = useState<boolean>(false);
  const [comparisonVersion, setComparisonVersion] = useState<number>(0);

  const fetchTranslatedAnalysis = async (
    cacheKey: string,
    sourcePayload: CompletePlantAnalysis,
    targetLang: string
  ): Promise<CompletePlantAnalysis> => {
    const cacheId = `${cacheKey}__${targetLang}`;
    if (translationCacheRef.current[cacheId]) {
      return translationCacheRef.current[cacheId];
    }

    const res = await fetch('/api/translate-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        analysis: sourcePayload,
        language: targetLang
      })
    });
    const data = await parseApiJson(res);
    if (!res.ok) {
      throw new Error(data.error || 'Translation request failed');
    }
    if (sourcePayload.imageUrl && !data.imageUrl) {
      data.imageUrl = sourcePayload.imageUrl;
    }
    translationCacheRef.current[cacheId] = data as CompletePlantAnalysis;
    return data as CompletePlantAnalysis;
  };

  useEffect(() => {
    void checkApiHealth(false, 1);
  }, []);

  // Re-translate active report automatically whenever user switches language
  useEffect(() => {
    const meta = activeReportMetaRef.current;
    if (!meta) return;
    if (!currentAnalysis && !currentPlantAnalysis) return;

    const targetLang = selectedLang;
    const cached = translationCacheRef.current[`${meta.cacheKey}__${targetLang}`];

    if (cached) {
      if (meta.mode === 'food') {
        setCurrentAnalysis(cached as FoodAnalysisResult);
      } else {
        setCurrentPlantAnalysis(cached as PlantAnalysisResult);
      }
      setIsTranslatingReport(false);
      return;
    }

    if (targetLang === meta.sourceLang) {
      if (meta.mode === 'food') {
        setCurrentAnalysis(meta.sourcePayload as FoodAnalysisResult);
      } else {
        setCurrentPlantAnalysis(meta.sourcePayload as PlantAnalysisResult);
      }
      setIsTranslatingReport(false);
      return;
    }

    let cancelled = false;
    setIsTranslatingReport(true);
    fetchTranslatedAnalysis(meta.cacheKey, meta.sourcePayload, targetLang)
      .then((translated) => {
        if (cancelled || selectedLangRef.current !== targetLang) return;
        if (activeReportMetaRef.current?.cacheKey !== meta.cacheKey) return;
        if (meta.mode === 'food') {
          setCurrentAnalysis(translated as FoodAnalysisResult);
        } else {
          setCurrentPlantAnalysis(translated as PlantAnalysisResult);
        }
      })
      .catch((err) => {
        console.warn('Report translation error:', err);
      })
      .finally(() => {
        if (!cancelled) setIsTranslatingReport(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedLang]);

  // Pre-translate sample items when viewing Comparison tab in a non-English language
  useEffect(() => {
    if (activeTab !== 'comparison' || selectedLang === 'English') return;
    const targetLang = selectedLang;
    const uncachedSamples = SAMPLE_ITEMS.filter(
      s => !translationCacheRef.current[`sample_${s.id}__${targetLang}`]
    );
    if (uncachedSamples.length === 0) return;

    let cancelled = false;
    Promise.allSettled(
      uncachedSamples.map(s =>
        fetchTranslatedAnalysis(`sample_${s.id}`, s.analysis, targetLang)
      )
    ).then(() => {
      if (!cancelled && selectedLangRef.current === targetLang) {
        setComparisonVersion(v => v + 1);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedLang]);

  // Camera modal/panel toggle (CameraScanner handles all stream/track lifecycle internally)
  const [cameraActive, setCameraActive] = useState<boolean>(false);

  // Stop camera automatically whenever user navigates away from scanner tabs
  useEffect(() => {
    if (activeTab !== 'scanner' && activeTab !== 'plantScanner') {
      setCameraActive(false);
    }
  }, [activeTab]);

  // Chat Assistant state
  const [hasUserChatted, setHasUserChatted] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'model'; content: string }>>([
    { role: 'model', content: t.assistantGreeting }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Sync initial assistant greeting when language changes before user sends a chat message
  useEffect(() => {
    if (!hasUserChatted) {
      setChatMessages([{ role: 'model', content: t.assistantGreeting }]);
    }
  }, [selectedLang, t.assistantGreeting, hasUserChatted]);

  // History state
  const [scanHistory, setScanHistory] = useState<
    Array<{
      id: string;
      timestamp: string;
      name: string;
      sampleId?: string;
      lang?: string;
      type: 'food' | 'plant';
      imageUrl?: string;
      analysis: CompletePlantAnalysis;
    }>
  >(() => {
    try {
      const saved = localStorage.getItem('plant_scanner_ai_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('plant_scanner_ai_history', JSON.stringify(scanHistory));
    } catch (e) {
      console.error('Failed to save history', e);
    }
  }, [scanHistory]);

  // Saved Plants / My Garden state
  const [savedGarden, setSavedGarden] = useState<SavedPlantRecord[]>(() => {
    try {
      const saved = localStorage.getItem('plant_scanner_saved_garden');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem('plant_scanner_saved_garden', JSON.stringify(savedGarden));
    } catch (e) {
      console.error('Failed to save garden', e);
    }
  }, [savedGarden]);

  const handleSaveToGarden = (item: CompletePlantAnalysis) => {
    const commonName = item.identification?.commonName || item.plantIdentification?.plantName || t.plantScanner;
    const existingIndex = savedGarden.findIndex(
      p => (p.analysis.identification?.commonName || p.analysis.plantIdentification?.plantName) === commonName
    );

    if (existingIndex >= 0) {
      showToast(`"${commonName}" — ${t.alreadyInGardenToast}`);
      return;
    }

    const newRecord: SavedPlantRecord = {
      id: Date.now().toString(),
      savedAt: new Date().toLocaleDateString(currentLangObj.isoCode),
      analysis: item,
      userNotes: '',
      completedTasks: []
    };

    setSavedGarden(prev => [newRecord, ...prev]);
    showToast(`"${commonName}" — ${t.addedToGardenToast}`);
  };

  const handleRemoveFromGarden = (id: string) => {
    setSavedGarden(prev => prev.filter(p => p.id !== id));
    showToast(t.removedFromGardenToast);
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setSavedGarden(prev => prev.map(p => (p.id === id ? { ...p, userNotes: notes } : p)));
    showToast(t.noteSavedToast);
  };

  const handleToggleGardenTask = (id: string, taskKey: string) => {
    setSavedGarden(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const exists = p.completedTasks?.includes(taskKey);
        const updated = exists
          ? p.completedTasks.filter(k => k !== taskKey)
          : [...(p.completedTasks || []), taskKey];
        return { ...p, completedTasks: updated };
      })
    );
  };

  const handleWaterPlant = (id: string) => {
    setSavedGarden(prev =>
      prev.map(p => (p.id === id ? { ...p, lastWateredDate: new Date().toLocaleDateString(currentLangObj.isoCode) } : p))
    );
    showToast(t.wateredTodayToast);
  };

  const handleLogCareEvent = (id: string, eventType: GardenCareEventType) => {
    const today = new Date().toLocaleDateString(currentLangObj.isoCode);
    setSavedGarden(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        if (eventType === 'water') return { ...p, lastWateredDate: today };
        if (eventType === 'fertilize') return { ...p, lastFertilizedDate: today };
        if (eventType === 'prune') return { ...p, lastPrunedDate: today };
        return { ...p, lastPestCheckDate: today };
      })
    );
    if (eventType === 'water') showToast(t.wateredTodayToast);
    else if (eventType === 'fertilize') showToast(t.fertilizedTodayToast);
    else if (eventType === 'prune') showToast(t.prunedTodayToast);
    else showToast(t.pestCheckTodayToast);
  };

  const handleShareResults = (item: CompletePlantAnalysis) => {
    const commonName = item.identification?.commonName || item.plantIdentification?.plantName || t.plantScanner;
    const score = item.healthPercentages?.overallHealthScore ?? item.scores?.freshnessScore ?? 85;
    const condition = item.plantInformation?.possibleDiseaseInfo?.diseaseName || item.diseaseAnalysis?.diseaseName || t.overallHealthyBadge;

    if (navigator.share) {
      navigator
        .share({
          title: `${t.appName}: ${commonName}`,
          text: `${commonName} (${item.identification?.scientificName || ''}): ${score}% ${t.healthSuffix}. ${condition}.`,
          url: window.location.href
        })
        .catch(() => {});
    } else {
      const summary = `${t.appName}\n${commonName} (${item.identification?.scientificName || ''})\n${t.overallHealth}: ${score}%\n${t.pathologyStatus}: ${condition}\n${t.wateringGuide}: ${item.careGuide?.watering?.frequency || '—'}\n${t.sunlightGuide}: ${item.careGuide?.sunlight?.type || '—'}\n${window.location.href}`;
      navigator.clipboard.writeText(summary);
      showToast(t.linkCopied);
    }
  };

  const handleDownloadPdf = (_item: CompletePlantAnalysis) => {
    window.print();
  };

  // Aggregated list of items available for comparison (localized names + cached translated analyses)
  void comparisonVersion;
  const comparisonItems = [
    ...SAMPLE_ITEMS.map(s => {
      const locMeta = LOCALIZED_SAMPLE_META[selectedLang]?.[s.id];
      const cachedAnalysis = translationCacheRef.current[`sample_${s.id}__${selectedLang}`];
      return {
        id: s.id,
        name: locMeta?.name || s.name,
        analysis: cachedAnalysis || s.analysis
      };
    }),
    ...savedGarden.map(g => {
      const cachedAnalysis = translationCacheRef.current[`garden_${g.id}__${selectedLang}`];
      const activeAnalysis = cachedAnalysis || g.analysis;
      return {
        id: `garden_${g.id}`,
        name: `[${t.mySavedGarden}] ${activeAnalysis.identification?.commonName || t.plantScanner}`,
        analysis: activeAnalysis
      };
    }),
    ...scanHistory
      .filter(h => h.analysis)
      .map(h => {
        const cachedAnalysis = translationCacheRef.current[`history_${h.id}__${selectedLang}`];
        const activeAnalysis = cachedAnalysis || (h.analysis as CompletePlantAnalysis);
        const locSampleName = h.sampleId ? LOCALIZED_SAMPLE_META[selectedLang]?.[h.sampleId]?.name : undefined;
        return {
          id: `history_${h.id}`,
          name: `[${t.history}] ${locSampleName || activeAnalysis.identification?.commonName || h.name}`,
          analysis: activeAnalysis
        };
      })
  ].filter((item, index, self) => index === self.findIndex(i => i.id === item.id));

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatLoading]);

  // Camera Control Handlers (CameraScanner manages getUserMedia, metadata wait & track cleanup)
  const startCamera = (modeOverride?: 'food' | 'plant') => {
    setScanError(null);
    if (modeOverride) setScanMode(modeOverride);
    setCameraActive(true);
  };

  const stopCamera = () => {
    setCameraActive(false);
  };

  const handleCameraCapture = (payload: {
    dataUrl: string;
    mimeType: string;
    fileName: string;
    fileSize: string;
  }) => {
    setCameraActive(false);
    setScanError(null);
    setCurrentImage(payload.dataUrl);
    setImageMimeType(payload.mimeType);
    setImageFileName(payload.fileName);
    setImageFileSize(payload.fileSize);
    setCaptureSource('camera');
    showToast('Photo captured! Review it below, retake, or tap Scan Now.');
  };

  const handleRetakePhoto = () => {
    setScanError(null);
    setCurrentImage(null);
    setImageFileName('');
    setImageFileSize('');
    setCaptureSource(null);
    setCameraActive(true);
  };

  // File Validation & Compression
  const processSelectedFile = (file: File) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const lowerName = file.name.toLowerCase();
    const hasValidExt = /\.(jpe?g|png|webp)$/i.test(lowerName);
    if (!validTypes.includes(file.type) && !hasValidExt) {
      setScanError(t.unsupportedFormatError);
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setScanError(t.fileTooLargeError);
      return;
    }

    setCameraActive(false);
    setScanError(null);
    setImageFileName(file.name);
    setImageFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    setCaptureSource('upload');

    const reader = new FileReader();
    reader.onerror = () => {
      setScanError('Could not read the selected image file. Please try another image.');
    };
    reader.onload = async () => {
      const rawDataUrl = reader.result as string;
      const detectedMime =
        file.type === 'image/jpg' || !file.type ? 'image/jpeg' : file.type;
      const { dataUrl, mimeType } = await compressDataUrlImage(rawDataUrl, detectedMime);
      setCurrentImage(dataUrl);
      setImageMimeType(mimeType);
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, modeOverride?: 'food' | 'plant') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (modeOverride) setScanMode(modeOverride);
    processSelectedFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, modeOverride?: 'food' | 'plant') => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (modeOverride) setScanMode(modeOverride);
    processSelectedFile(file);
  };

  // Trigger Scan with In-Flight Mutex Protection
  const triggerScanNow = (modeOverride?: 'food' | 'plant') => {
    if (!currentImage || isAnalyzing || isAnalyzingRef.current) return;
    const effectiveMode = modeOverride || scanMode;
    if (effectiveMode === 'food') {
      analyzeFoodImage(currentImage, imageMimeType);
    } else {
      analyzePlantImage(currentImage, imageMimeType);
    }
  };

  // Open an analysis with automatic translation if current language differs
  const openReportWithTranslation = (
    cacheKey: string,
    mode: 'food' | 'plant',
    sourceLang: string,
    sourcePayload: CompletePlantAnalysis,
    imageUrl?: string | null
  ) => {
    const payloadWithImage: CompletePlantAnalysis = imageUrl
      ? { ...sourcePayload, imageUrl }
      : sourcePayload;

    translationCacheRef.current[`${cacheKey}__${sourceLang}`] = payloadWithImage;
    activeReportMetaRef.current = {
      cacheKey,
      mode,
      sourceLang,
      sourcePayload: payloadWithImage
    };

    const cachedTarget = translationCacheRef.current[`${cacheKey}__${selectedLang}`];
    const initialDisplay = cachedTarget || payloadWithImage;

    if (mode === 'food') {
      setScanMode('food');
      setCurrentAnalysis(initialDisplay as FoodAnalysisResult);
      setCurrentPlantAnalysis(null);
      setActiveTab('scanner');
    } else {
      setScanMode('plant');
      setCurrentPlantAnalysis(initialDisplay as PlantAnalysisResult);
      setCurrentAnalysis(null);
      setActiveTab('plantScanner');
    }

    if (!cachedTarget && selectedLang !== sourceLang) {
      const targetLang = selectedLang;
      setIsTranslatingReport(true);
      fetchTranslatedAnalysis(cacheKey, payloadWithImage, targetLang)
        .then(translated => {
          if (selectedLangRef.current !== targetLang) return;
          if (activeReportMetaRef.current?.cacheKey !== cacheKey) return;
          if (mode === 'food') {
            setCurrentAnalysis(translated as FoodAnalysisResult);
          } else {
            setCurrentPlantAnalysis(translated as PlantAnalysisResult);
          }
        })
        .catch(err => console.warn('Report translation error:', err))
        .finally(() => setIsTranslatingReport(false));
    } else {
      setIsTranslatingReport(false);
    }
  };

  // Analyze General Plant / Produce Image API
  const analyzeFoodImage = async (imageBase64: string, mimeType: string, hint?: string) => {
    if (isAnalyzingRef.current) return;
    if (!imageBase64 || imageBase64.length < 64) {
      setScanError('Please upload or capture a clear plant, fruit, or vegetable photo first.');
      return;
    }
    isAnalyzingRef.current = true;
    setIsAnalyzing(true);
    setScanError(null);
    setScanMode('food');
    const requestLang = selectedLang;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 95000);

    try {
      const res = await fetch('/api/analyze-plant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          language: requestLang,
          plantHint: hint,
          mode: 'general'
        }),
        signal: controller.signal,
      });

      const data = await parseApiJson(res);
      if (!res.ok) {
        if (res.status === 401 || res.status === 403 || data?.code === 'API_KEY_MISSING') {
          setApiStatus(prev => ({
            ...prev,
            checked: true,
            configured: res.status === 503 && data?.code === 'API_KEY_MISSING' ? false : prev.configured,
            connected: false,
            verifying: false,
            error: data?.error || t.apiNotConfiguredWarning,
          }));
        }
        throw new Error(data.error || t.serviceBusyError);
      }

      setApiStatus(prev => ({
        ...prev,
        checked: true,
        configured: true,
        connected: true,
        verifying: false,
        error: null,
      }));

      data.imageUrl = imageBase64;
      const scanId = `scan_${Date.now()}`;
      openReportWithTranslation(scanId, 'food', requestLang, data as CompletePlantAnalysis, imageBase64);

      const resolvedName =
        data.identification?.commonName ||
        data.identification?.foodName ||
        data.plantIdentification?.plantName ||
        t.plantScanner;
      const resolvedScore =
        data.healthPercentages?.overallHealthScore ??
        data.scores?.freshnessScore;
      const resolvedSummary = data.healthPercentages?.assessmentSummary || '';

      const newHistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleString(currentLangObj.isoCode),
        name: resolvedName,
        lang: requestLang,
        type: 'food' as const,
        imageUrl: imageBase64,
        analysis: data as CompletePlantAnalysis
      };
      if (userSettings.autoSaveHistory) {
        setScanHistory(prev => [newHistoryItem, ...prev]);
      }

      setHasUserChatted(true);
      setChatMessages(prev => [
        ...prev,
        {
          role: 'model',
          content:
            typeof resolvedScore === 'number'
              ? `${resolvedName} — ${t.overallHealth}: ${resolvedScore}%. ${resolvedSummary}`.trim()
              : `${resolvedName}. ${resolvedSummary}`.trim(),
        }
      ]);
    } catch (err: unknown) {
      console.error('Plant analysis error:', err);
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const message = isAbort
        ? 'The analysis request timed out. Please check your connection and retry.'
        : err instanceof Error
        ? err.message
        : '';
      setScanError(message || t.serviceBusyError);
    } finally {
      window.clearTimeout(timer);
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  };

  // Analyze Plant Disease Image API
  const analyzePlantImage = async (imageBase64: string, mimeType: string) => {
    if (isAnalyzingRef.current) return;
    if (!imageBase64 || imageBase64.length < 64) {
      setScanError('Please upload or capture a clear plant or leaf photo first.');
      return;
    }
    isAnalyzingRef.current = true;
    setIsAnalyzing(true);
    setScanError(null);
    setScanMode('plant');
    const requestLang = selectedLang;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 95000);

    try {
      const res = await fetch('/api/analyze-plant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          language: requestLang,
          mode: 'disease'
        }),
        signal: controller.signal,
      });

      const data = await parseApiJson(res);
      if (!res.ok) {
        if (res.status === 401 || res.status === 403 || data?.code === 'API_KEY_MISSING') {
          setApiStatus(prev => ({
            ...prev,
            checked: true,
            configured: res.status === 503 && data?.code === 'API_KEY_MISSING' ? false : prev.configured,
            connected: false,
            verifying: false,
            error: data?.error || t.apiNotConfiguredWarning,
          }));
        }
        throw new Error(data.error || t.serviceBusyError);
      }

      setApiStatus(prev => ({
        ...prev,
        checked: true,
        configured: true,
        connected: true,
        verifying: false,
        error: null,
      }));

      data.imageUrl = imageBase64;
      const scanId = `scan_${Date.now()}`;
      openReportWithTranslation(scanId, 'plant', requestLang, data as CompletePlantAnalysis, imageBase64);

      const resolvedPlantName =
        data.identification?.commonName ||
        data.plantIdentification?.plantName ||
        t.plantDiseaseScanner;
      const resolvedCondition =
        data.plantInformation?.possibleDiseaseInfo?.diseaseName ||
        data.diseaseAnalysis?.diseaseName ||
        t.overallHealthyBadge;
      const resolvedConfidence =
        data.healthPercentages?.aiConfidencePercentage ??
        data.diseaseAnalysis?.confidencePercentage;

      const newHistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleString(currentLangObj.isoCode),
        name: resolvedPlantName,
        lang: requestLang,
        type: 'plant' as const,
        imageUrl: imageBase64,
        analysis: data as CompletePlantAnalysis
      };
      if (userSettings.autoSaveHistory) {
        setScanHistory(prev => [newHistoryItem, ...prev]);
      }

      setHasUserChatted(true);
      setChatMessages(prev => [
        ...prev,
        {
          role: 'model',
          content:
            typeof resolvedConfidence === 'number'
              ? `${resolvedPlantName} — ${resolvedCondition} (${t.aiConfidence}: ${resolvedConfidence}%).`
              : `${resolvedPlantName} — ${resolvedCondition}.`,
        }
      ]);
    } catch (err: unknown) {
      console.error('Plant disease analysis error:', err);
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const message = isAbort
        ? 'The analysis request timed out. Please check your connection and retry.'
        : err instanceof Error
        ? err.message
        : '';
      setScanError(message || t.serviceBusyError);
    } finally {
      window.clearTimeout(timer);
      isAnalyzingRef.current = false;
      setIsAnalyzing(false);
    }
  };

  // Select Sample Item
  const selectSample = (sample: SampleItem) => {
    setCurrentImage(sample.imageUrl);
    setImageFileName(`${sample.id}_sample.jpg`);
    setImageFileSize('1.8 MB');
    setScanError(null);

    openReportWithTranslation(
      `sample_${sample.id}`,
      sample.type,
      'English',
      sample.analysis,
      sample.imageUrl
    );

    const locMeta = LOCALIZED_SAMPLE_META[selectedLang]?.[sample.id];
    const newHistoryItem = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString(currentLangObj.isoCode),
      name: locMeta?.name || sample.name,
      sampleId: sample.id,
      lang: 'English',
      type: sample.type,
      imageUrl: sample.imageUrl,
      analysis: sample.analysis
    };
    setScanHistory(prev => [newHistoryItem, ...prev]);
  };

  // Chat message send
  const sendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setHasUserChatted(true);
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, { role: 'user', content: userMsg }],
          foodContext: currentAnalysis,
          plantContext: currentPlantAnalysis,
          language: selectedLang
        })
      });

      const data = await parseApiJson(res);
      if (!res.ok) throw new Error(data.error || t.failedToGetReply);

      setChatMessages(prev => [...prev, { role: 'model', content: data.reply }]);
    } catch (err) {
      console.error('Chat error:', err);
      setChatMessages(prev => [...prev, { role: 'model', content: t.chatErrorReply }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white relative overflow-x-hidden">

      {/* Full-Screen Splash & Loading Screen */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6 transition-opacity duration-700 animate-fadeIn overflow-hidden">
          <div className="absolute w-[500px] h-[500px] bg-emerald-500/15 rounded-full blur-[120px] pointer-events-none animate-pulse" />
          <div className="absolute w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center max-w-md w-full space-y-8 text-center">
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500 rounded-3xl blur-xl opacity-50 animate-pulse" />
              <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-2xl shadow-emerald-500/50 border border-emerald-400/30 transform hover:scale-105 transition">
                <Sprout className="w-14 h-14 text-slate-950 animate-bounce" />
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                {t.appName}
              </span>
              <p className="text-sm font-semibold text-emerald-400/90 tracking-wide uppercase">
                {t.tagline}
              </p>
            </div>

            <div className="w-full space-y-4 bg-slate-900/80 border border-emerald-900/40 p-6 rounded-3xl backdrop-blur-xl shadow-2xl">
              <div className="flex justify-between items-center text-sm gap-2">
                <span className="text-slate-300 font-medium animate-pulse">{loadingMessages[loadingMessageIndex]}</span>
                <span className="text-emerald-400 font-extrabold text-lg shrink-0">{loadProgress}%</span>
              </div>

              <div className="w-full bg-slate-950 rounded-full h-3 p-0.5 border border-slate-800 relative overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 h-full rounded-full transition-all duration-75 shadow-lg shadow-emerald-500/50 relative"
                  style={{ width: `${loadProgress}%` }}
                >
                  <div className="absolute end-0 top-0 bottom-0 w-3 bg-white rounded-full animate-ping opacity-75" />
                </div>
              </div>

              <p className="text-xs text-slate-400 font-medium">
                {t.splashFooter}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900/85 backdrop-blur-md border-b border-emerald-900/30 shadow-2xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2 min-w-0">

          {/* Logo */}
          <div className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer min-w-0 shrink" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-600/30 shrink-0">
              <Sprout className="w-6 h-6 sm:w-7 sm:h-7 text-slate-950" />
            </div>
            <div className="min-w-0">
              <span className="block text-base sm:text-xl lg:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent truncate">
                {t.appName}
              </span>
              <p className="text-[10px] sm:text-xs text-emerald-400/80 font-medium truncate">{t.tagline}</p>
            </div>
          </div>

          {/* Nav Links (Desktop) */}
          <nav className="hidden xl:flex items-center space-x-1 bg-slate-950/60 p-1.5 rounded-2xl border border-slate-800 overflow-x-auto max-w-[65%] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button onClick={() => setActiveTab('home')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'home' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.home}</button>
            <button onClick={() => { setScanMode('food'); setActiveTab('scanner'); }} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'scanner' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.plantScanner}</button>
            <button onClick={() => { setScanMode('plant'); setActiveTab('plantScanner'); }} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'plantScanner' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.plantDiseaseScanner}</button>
            <button onClick={() => setActiveTab('garden')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'garden' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.mySavedGarden}{savedGarden.length > 0 ? ` (${savedGarden.length})` : ''}</button>
            <button onClick={() => setActiveTab('database')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'database' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.nutritionDb}</button>
            <button onClick={() => setActiveTab('diseases')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'diseases' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.diseasesNavLabel}</button>
            <button onClick={() => setActiveTab('comparison')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'comparison' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.comparison}</button>
            <button onClick={() => setActiveTab('knowledge')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'knowledge' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.knowledgeHub}</button>
            <button onClick={() => setActiveTab('assistant')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'assistant' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.aiAssistant}</button>
            <button onClick={() => setActiveTab('history')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'history' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.history}</button>
            <button onClick={() => setActiveTab('admin')} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === 'admin' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>{t.dashboardNavLabel}</button>
            <button onClick={() => setActiveTab('settings')} aria-label={t.settingsNavLabel} className={`px-2.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all inline-flex items-center gap-1 ${activeTab === 'settings' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}>
              <Settings className="w-3.5 h-3.5" />
            </button>
          </nav>

          {/* Language Selector */}
          <div className="flex items-center shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-950/80 border border-emerald-500/30 px-2.5 sm:px-3 py-2 rounded-xl shadow-inner max-w-[140px] sm:max-w-none">
              <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
              <select
                aria-label={t.selectLanguage}
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-medium text-slate-200 focus:outline-none cursor-pointer w-full min-w-0 truncate"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.native} ({lang.name})
                  </option>
                ))}
              </select>
            </div>
          </div>

        </div>
      </header>

      {/* Secondary Mobile Nav */}
      <div className="xl:hidden flex items-center bg-slate-900 border-b border-slate-800 px-2 py-3 overflow-x-auto text-xs space-x-1">
        <button onClick={() => setActiveTab('home')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'home' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.home}</button>
        <button onClick={() => { setScanMode('food'); setActiveTab('scanner'); }} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'scanner' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.plantScanner}</button>
        <button onClick={() => { setScanMode('plant'); setActiveTab('plantScanner'); }} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'plantScanner' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.plantDiseaseScanner}</button>
        <button onClick={() => setActiveTab('garden')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'garden' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.mySavedGarden}{savedGarden.length > 0 ? ` (${savedGarden.length})` : ''}</button>
        <button onClick={() => setActiveTab('database')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'database' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.nutritionDb}</button>
        <button onClick={() => setActiveTab('diseases')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'diseases' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.diseasesNavLabel}</button>
        <button onClick={() => setActiveTab('comparison')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'comparison' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.comparison}</button>
        <button onClick={() => setActiveTab('knowledge')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'knowledge' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.knowledgeHub}</button>
        <button onClick={() => setActiveTab('assistant')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'assistant' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.aiAssistant}</button>
        <button onClick={() => setActiveTab('history')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'history' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.history}</button>
        <button onClick={() => setActiveTab('admin')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'admin' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.dashboardNavLabel}</button>
        <button onClick={() => setActiveTab('settings')} className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${activeTab === 'settings' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-300'}`}>{t.settingsNavLabel}</button>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full">

        {/* HOME PAGE */}
        {activeTab === 'home' && (
          <div className="space-y-0 animate-fadeIn">
            <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
              <video
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1920&q=80"
                className="absolute inset-0 w-full h-full object-cover filter brightness-90 contrast-105"
              >
                <source src="/assets/aistudio/Plant_growth_and_agriculture_tec__26053387_48c4e827.mp4" type="video/mp4" />
                {t.videoUnsupported}
              </video>

              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-emerald-950/70 to-slate-950/90 pointer-events-none" />

              <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-8">
                <div className="inline-flex items-center space-x-2 bg-emerald-500/20 border border-emerald-500/40 px-5 py-2.5 rounded-full text-emerald-300 text-sm font-bold backdrop-blur-md shadow-lg shadow-emerald-500/20">
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>{t.heroBadge}</span>
                </div>

                <h1 className="text-4xl sm:text-7xl font-extrabold tracking-tight text-white leading-tight">
                  {t.heroTitleLine1} <br />
                  <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                    {t.heroTitleHighlight}
                  </span>
                </h1>

                <p className="text-slate-200 text-lg sm:text-2xl font-normal max-w-3xl mx-auto leading-relaxed">
                  {t.heroSubtitle}
                </p>

                <div className="flex flex-wrap justify-center gap-6 pt-6">
                  <button
                    onClick={() => setActiveTab('scanner')}
                    className="px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-base shadow-xl shadow-emerald-500/40 flex items-center space-x-3 transition transform hover:-translate-y-1"
                  >
                    <Apple className="w-6 h-6" />
                    <span>{t.heroCtaScanner}</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('knowledge')}
                    className="px-8 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-white font-extrabold text-base border border-emerald-500/40 shadow-xl backdrop-blur-md flex items-center space-x-3 transition transform hover:-translate-y-1"
                  >
                    <Leaf className="w-6 h-6 text-emerald-400" />
                    <span>{t.heroCtaExplore}</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* PLANT SCANNER TAB – PREMIUM DRAG & DROP UPLOAD DESIGN */}
        {activeTab === 'scanner' && (
          <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

            {/* Analyzing State with Professional Step-by-Step Status */}
            {isAnalyzing && (
              <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-12 text-center shadow-2xl relative overflow-hidden backdrop-blur-xl">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent animate-pulse" />
                <div className="relative z-10 flex flex-col items-center space-y-6">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center animate-spin">
                    <Sparkles className="w-10 h-10 text-emerald-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">{analysisSteps[analysisStep]}</h2>
                    <p className="text-slate-400 text-sm max-w-md mx-auto">{t.analyzingDesc}</p>
                  </div>
                  {currentImage && (
                    <div className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-emerald-500/50 shadow-lg">
                      <img src={currentImage} alt={t.analyzing} className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Plant Doctor Dashboard (If results ready) */}
            {!isAnalyzing && currentAnalysis && (
              <Suspense fallback={<div className="p-12 text-center text-slate-400 text-sm">{t.analyzing}</div>}>
                <PlantDoctorDashboard
                  analysis={currentAnalysis}
                  currentImage={currentImage}
                  onScanAnother={() => {
                    activeReportMetaRef.current = null;
                    setCurrentAnalysis(null);
                    setCurrentImage(null);
                  }}
                  onSaveToGarden={handleSaveToGarden}
                  onShare={handleShareResults}
                  onDownloadPdf={handleDownloadPdf}
                  isSaved={savedGarden.some(
                    p =>
                      (p.analysis.identification?.commonName || p.analysis.plantIdentification?.plantName) ===
                      (currentAnalysis.identification?.commonName || currentAnalysis.plantIdentification?.plantName)
                  )}
                  isTranslating={isTranslatingReport}
                  t={t}
                  selectedLang={selectedLang}
                />
              </Suspense>
            )}

            {/* Premium Drag & Drop Upload Interface */}
            {!isAnalyzing && !currentAnalysis && (
              <div className="space-y-8 animate-fadeIn">

                <div className="text-center space-y-3">
                  <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-4 py-1.5 rounded-full text-emerald-400 text-xs font-bold tracking-wider uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.aiVisionBadge}</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white">{t.scannerHeading}</h2>
                  <p className="text-slate-400 text-sm max-w-xl mx-auto">
                    {t.scannerSubheading}
                  </p>
                </div>

                {cameraActive ? (
                  <div className="max-w-2xl mx-auto">
                    <CameraScanner
                      defaultFacingMode={userSettings.defaultFacingMode}
                      jpegQuality={userSettings.jpegQuality}
                      accent="emerald"
                      onCapture={handleCameraCapture}
                      onCancel={stopCamera}
                      onUploadFile={processSelectedFile}
                      t={t}
                    />
                  </div>
                ) : (
                  <div className="max-w-2xl mx-auto space-y-6">

                    {currentImage ? (
                      <div className="bg-slate-900/90 border border-emerald-500/50 rounded-3xl p-6 shadow-2xl space-y-6 backdrop-blur-xl animate-fadeIn">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                          <div className="flex items-center space-x-3 min-w-0">
                            <ImageIcon className="w-5 h-5 text-emerald-400 shrink-0" />
                            <div className="min-w-0">
                              <h4 className="font-bold text-white text-sm truncate">{imageFileName || 'plant_image.jpg'}</h4>
                              <span className="text-xs text-slate-400">
                                {imageFileSize || '—'} • {captureSource === 'camera' ? t.capturedPhotoLabel : t.uploadedImageLabel} • {t.readyForScan}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label={t.changeImage}
                            onClick={() => { setCurrentImage(null); setImageFileName(''); setImageFileSize(''); setCaptureSource(null); }}
                            className="text-slate-400 hover:text-rose-400 transition p-2 rounded-xl bg-slate-950 border border-slate-800 shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-950 border border-slate-800 shadow-inner flex items-center justify-center">
                          <img src={currentImage} alt={t.uploadImage} className="w-full h-full object-contain bg-slate-950" />
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                          <button
                            type="button"
                            onClick={handleRetakePhoto}
                            className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-bold border border-emerald-500/30 transition flex items-center space-x-1.5"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>{captureSource === 'camera' ? t.retakePhotoLabel : t.useCameraLabel}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => { setCurrentImage(null); setImageFileName(''); setImageFileSize(''); setCaptureSource(null); }}
                            className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
                          >
                            {t.changeImage}
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerScanNow('food')}
                            disabled={apiStatus.checked && !apiStatus.configured && !apiStatus.verifying}
                            className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:opacity-50 text-slate-950 text-xs font-extrabold shadow-lg shadow-emerald-500/30 transition flex items-center space-x-2"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>{t.scanNow}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
                        onDragLeave={() => setIsDraggingOver(false)}
                        onDrop={handleDrop}
                        className={`relative rounded-3xl p-10 sm:p-14 text-center transition-all duration-300 cursor-pointer overflow-hidden border-2 border-dashed ${
                          isDraggingOver
                            ? 'bg-emerald-950/30 border-emerald-400 scale-[1.01] shadow-2xl shadow-emerald-500/20'
                            : 'bg-gradient-to-b from-slate-900/90 via-slate-900/80 to-slate-950/90 border-emerald-500/30 hover:border-emerald-400/60 shadow-xl'
                        }`}
                        onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.accept = 'image/jpeg,image/jpg,image/png,image/webp';
                          input.onchange = (ev: Event) => {
                            const target = ev.target as HTMLInputElement;
                            if (target.files?.[0]) processSelectedFile(target.files[0]);
                          };
                          input.click();
                        }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-transparent pointer-events-none" />

                        <div className="relative z-10 flex flex-col items-center space-y-6">
                          <div className="relative">
                            <div className="absolute inset-0 bg-emerald-500 rounded-full blur-lg opacity-40 animate-pulse" />
                            <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-600/30 to-teal-500/20 border border-emerald-500/40 flex items-center justify-center shadow-lg transform hover:scale-110 transition duration-500">
                              <CloudUpload className="w-10 h-10 text-emerald-400 animate-bounce" />
                              <div className="absolute -bottom-1 -end-1 bg-emerald-500 text-slate-950 p-1.5 rounded-full shadow-md">
                                <Leaf className="w-4 h-4" />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                              {isDraggingOver ? t.dropHereActive : t.dropPromptTitle}
                            </h3>
                            <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
                              {t.scannerSubheading}
                            </p>
                          </div>

                          <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
                            <button
                              type="button"
                              className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/30 transition flex items-center space-x-2"
                            >
                              <Upload className="w-4 h-4" />
                              <span>{t.browseFiles}</span>
                            </button>
                            <span className="text-xs text-slate-400 font-medium bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800">
                              {t.fileRequirements}
                            </span>
                          </div>

                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                      <button
                        type="button"
                        onClick={() => startCamera('food')}
                        className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-emerald-500/20 flex items-center space-x-2 transition transform hover:-translate-y-0.5"
                      >
                        <Camera className="w-4 h-4" />
                        <span>{t.liveCamera}</span>
                      </button>

                      <label className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-sm border border-slate-800 shadow-xl flex items-center space-x-2 cursor-pointer transition transform hover:-translate-y-0.5">
                        <Upload className="w-4 h-4 text-emerald-400" />
                        <span>{t.uploadImage}</span>
                        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={(e) => handleFileUpload(e, 'food')} className="hidden" />
                      </label>
                    </div>

                    {apiStatus.checked && (!apiStatus.configured || apiStatus.error) && (
                      <div className="bg-amber-950/50 border border-amber-500/40 text-amber-200 p-4 rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                          <span>{apiStatus.error || t.apiNotConfiguredWarning}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void checkApiHealth(true)}
                          disabled={apiStatus.verifying}
                          className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-50 text-amber-100 font-bold border border-amber-400/40 transition inline-flex items-center justify-center gap-1.5 shrink-0"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${apiStatus.verifying ? 'animate-spin' : ''}`} />
                          <span>{apiStatus.verifying ? statusLabels.checking : statusLabels.retryConnection}</span>
                        </button>
                      </div>
                    )}

                    {scanError && (
                      <div className="bg-rose-950/50 border border-rose-500/40 text-rose-200 p-5 rounded-2xl text-xs flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                          <span>{scanError}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {currentImage && (
                            <button
                              type="button"
                              onClick={() => triggerScanNow('food')}
                              className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-extrabold text-xs transition"
                            >
                              {t.retryScan}
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label="Dismiss error"
                            onClick={() => setScanError(null)}
                            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-rose-300 border border-rose-500/30 transition"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                )}

              </div>
            )}

          </div>
        )}

        {/* PLANT DISEASE SCANNER TAB */}
        {activeTab === 'plantScanner' && (
          <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {isAnalyzing && (
              <div className="bg-slate-900 border border-teal-500/30 rounded-3xl p-12 text-center shadow-2xl space-y-6">
                <div className="w-20 h-20 rounded-full bg-teal-500/20 border-2 border-teal-400 flex items-center justify-center mx-auto animate-spin">
                  <Bug className="w-10 h-10 text-teal-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">{analysisSteps[analysisStep]}</h2>
                  <p className="text-slate-400 text-sm max-w-md mx-auto">{t.analyzingDesc}</p>
                </div>
              </div>
            )}

            {!isAnalyzing && currentPlantAnalysis && (
              <Suspense fallback={<div className="p-12 text-center text-slate-400 text-sm">{t.analyzing}</div>}>
                <PlantDoctorDashboard
                  analysis={currentPlantAnalysis}
                  currentImage={currentImage}
                  onScanAnother={() => {
                    activeReportMetaRef.current = null;
                    setCurrentPlantAnalysis(null);
                    setCurrentImage(null);
                  }}
                  onSaveToGarden={handleSaveToGarden}
                  onShare={handleShareResults}
                  onDownloadPdf={handleDownloadPdf}
                  isSaved={savedGarden.some(
                    p =>
                      (p.analysis.identification?.commonName || p.analysis.plantIdentification?.plantName) ===
                      (currentPlantAnalysis.identification?.commonName || currentPlantAnalysis.plantIdentification?.plantName)
                  )}
                  isTranslating={isTranslatingReport}
                  t={t}
                  selectedLang={selectedLang}
                />
              </Suspense>
            )}

            {!isAnalyzing && !currentPlantAnalysis && (
              <div className="max-w-3xl mx-auto space-y-6">
                {cameraActive ? (
                  <CameraScanner
                    defaultFacingMode={userSettings.defaultFacingMode}
                    jpegQuality={userSettings.jpegQuality}
                    accent="teal"
                    onCapture={handleCameraCapture}
                    onCancel={stopCamera}
                    onUploadFile={processSelectedFile}
                    t={t}
                  />
                ) : currentImage ? (
                  <div className="bg-slate-900/90 border border-teal-500/50 rounded-3xl p-6 shadow-2xl space-y-6 backdrop-blur-xl animate-fadeIn">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                      <div className="flex items-center space-x-3 min-w-0">
                        <ImageIcon className="w-5 h-5 text-teal-400 shrink-0" />
                        <div className="min-w-0">
                          <h4 className="font-bold text-white text-sm truncate">{imageFileName || 'leaf_specimen.jpg'}</h4>
                          <span className="text-xs text-slate-400">
                            {imageFileSize || '—'} • {captureSource === 'camera' ? t.capturedPhotoLabel : t.uploadedImageLabel} • {t.readyForDiseaseScan}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={t.changeImage}
                        onClick={() => { setCurrentImage(null); setImageFileName(''); setImageFileSize(''); setCaptureSource(null); }}
                        className="text-slate-400 hover:text-rose-400 transition p-2 rounded-xl bg-slate-950 border border-slate-800 shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-950 border border-slate-800 flex items-center justify-center">
                      <img src={currentImage} alt={t.uploadImage} className="w-full h-full object-contain bg-slate-950" />
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={handleRetakePhoto}
                        className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-bold border border-teal-500/30 transition flex items-center space-x-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{captureSource === 'camera' ? t.retakePhotoLabel : t.useCameraLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { setCurrentImage(null); setImageFileName(''); setImageFileSize(''); setCaptureSource(null); }}
                        className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
                      >
                        {t.changeImage}
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerScanNow('plant')}
                        disabled={apiStatus.checked && !apiStatus.configured && !apiStatus.verifying}
                        className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 disabled:opacity-50 text-slate-950 text-xs font-extrabold shadow-lg shadow-teal-500/30 transition flex items-center space-x-2"
                      >
                        <Bug className="w-4 h-4" />
                        <span>{t.diagnosePlant}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
                    onDragLeave={() => setIsDraggingOver(false)}
                    onDrop={(e) => handleDrop(e, 'plant')}
                    className={`bg-slate-900 border-2 border-dashed rounded-3xl p-12 text-center space-y-6 transition-all ${
                      isDraggingOver ? 'border-teal-400 bg-teal-950/20' : 'border-slate-800 hover:border-teal-500/50'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center mx-auto">
                      <Leaf className="w-8 h-8 text-teal-400" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-white">{t.plantDiseaseScanner}</h2>
                    <p className="text-slate-400 text-sm max-w-md mx-auto">
                      {t.diseaseScannerDesc}
                    </p>

                    <div className="flex flex-wrap justify-center gap-4">
                      <button type="button" onClick={() => startCamera('plant')} className="px-8 py-4 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-base flex items-center space-x-2 transition">
                        <Camera className="w-5 h-5" />
                        <span>{t.liveCamera}</span>
                      </button>
                      <label className="px-8 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-base border border-slate-700 cursor-pointer flex items-center space-x-2 transition">
                        <Upload className="w-5 h-5 text-teal-400" />
                        <span>{t.uploadImage}</span>
                        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={(e) => handleFileUpload(e, 'plant')} className="hidden" />
                      </label>
                    </div>
                  </div>
                )}

                {apiStatus.checked && (!apiStatus.configured || apiStatus.error) && (
                  <div className="bg-amber-950/50 border border-amber-500/40 text-amber-200 p-4 rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                      <span>{apiStatus.error || t.apiNotConfiguredWarning}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void checkApiHealth(true)}
                      disabled={apiStatus.verifying}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-50 text-amber-100 font-bold border border-amber-400/40 transition inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${apiStatus.verifying ? 'animate-spin' : ''}`} />
                      <span>{apiStatus.verifying ? statusLabels.checking : statusLabels.retryConnection}</span>
                    </button>
                  </div>
                )}

                {scanError && (
                  <div className="bg-rose-950/50 border border-rose-500/40 text-rose-200 p-5 rounded-2xl text-xs flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      <span>{scanError}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {currentImage && (
                        <button
                          type="button"
                          onClick={() => triggerScanNow('plant')}
                          className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-extrabold text-xs transition"
                        >
                          {t.retryScan}
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Dismiss error"
                        onClick={() => setScanError(null)}
                        className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-rose-300 border border-rose-500/30 transition"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* MY GARDEN & PLANT CARE RECORDS TAB */}
        {activeTab === 'garden' && (
          <Suspense fallback={<div className="p-12 text-center text-slate-400 text-sm">{t.analyzing}</div>}>
            <MyGardenView
              savedPlants={savedGarden}
              onOpenAnalysis={(analysis) => {
                const found = savedGarden.find(p => p.analysis === analysis);
                const cacheKey = found ? `garden_${found.id}` : `garden_${Date.now()}`;
                openReportWithTranslation(cacheKey, 'food', 'English', analysis, analysis.imageUrl);
              }}
              onRemovePlant={handleRemoveFromGarden}
              onUpdateNotes={handleUpdateNotes}
              onToggleTask={handleToggleGardenTask}
              onWaterPlant={handleWaterPlant}
              onLogCareEvent={handleLogCareEvent}
              onScanNewPlant={() => {
                activeReportMetaRef.current = null;
                setCurrentAnalysis(null);
                setCurrentPlantAnalysis(null);
                setActiveTab('scanner');
              }}
              t={t}
            />
          </Suspense>
        )}

        {/* NUTRITION GUIDE / DATABASE TAB */}
        {activeTab === 'database' && (
          <div className="space-y-6 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div>
              <h2 className="text-2xl font-bold text-white">{t.nutritionDb}</h2>
              <p className="text-sm text-slate-400">{t.nutritionDbSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SAMPLE_ITEMS.map((sample) => {
                const fa = sample.analysis;
                const locMeta = LOCALIZED_SAMPLE_META[selectedLang]?.[sample.id];
                const name = locMeta?.name || fa.identification?.commonName || fa.identification?.foodName || sample.name;
                const category = locMeta?.category || fa.identification?.category || sample.category;
                const isVerifiedEdible =
                  fa.usesAndBenefits?.edibility?.isEdible &&
                  fa.nutritionalInformation?.nutritionStatus !== 'not_applicable' &&
                  fa.nutritionalInformation?.nutritionStatus !== 'not_verified';
                const calories = isVerifiedEdible
                  ? (fa.nutritionalInformation?.calories || fa.nutritionPer100g?.calories || t.notAvailableShort)
                  : t.notApplicableNonEdible;
                const health = fa.healthPercentages?.overallHealthScore ?? fa.scores?.freshnessScore ?? 90;
                return (
                  <div key={sample.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                    <div className="flex items-center space-x-4">
                      <img src={sample.imageUrl} alt={name} loading="lazy" className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-bold text-white truncate">{name}</h4>
                        <span className="text-xs text-emerald-400 italic block truncate">{fa.identification?.scientificName}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950 p-3 rounded-2xl border border-slate-800">
                      <div><span className="text-slate-400">{t.healthLabel}</span> <span className="font-bold text-emerald-400">{health}%</span></div>
                      <div><span className="text-slate-400">{t.categoryLabel}</span> <span className="font-bold text-white truncate block">{category}</span></div>
                      <div><span className="text-slate-400">{t.edibleLabel}</span> <span className="font-bold text-white">{fa.usesAndBenefits?.edibility?.isEdible ? t.yesLabel : t.noLabel}</span></div>
                      <div><span className="text-slate-400">{t.caloriesLabel}</span> <span className="font-bold text-white truncate block">{calories}</span></div>
                    </div>
                    <button onClick={() => selectSample(sample)} className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold border border-slate-700 transition">
                      {t.viewFullDoctorReport}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PLANT COMPARISON TAB */}
        {activeTab === 'comparison' && (
          <Suspense fallback={<div className="p-12 text-center text-slate-400 text-sm">{t.analyzing}</div>}>
            <PlantComparisonView
              availableItems={comparisonItems}
              t={t}
            />
          </Suspense>
        )}

        {/* KNOWLEDGE HUB TAB */}
        {activeTab === 'knowledge' && (
          <div className="space-y-6 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div>
              <h2 className="text-2xl font-bold text-white">{t.knowledgeHub}</h2>
              <p className="text-sm text-slate-400">{t.knowledgeHubSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { id: 1, title: t.knowledgeCard1Title, desc: t.knowledgeCard1Desc, full: t.knowledgeCard1Full },
                { id: 2, title: t.knowledgeCard2Title, desc: t.knowledgeCard2Desc, full: t.knowledgeCard2Full },
                { id: 3, title: t.knowledgeCard3Title, desc: t.knowledgeCard3Desc, full: t.knowledgeCard3Full },
              ].map(card => {
                const isOpen = expandedKnowledgeId === card.id;
                return (
                  <div key={card.id} className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-3xl p-6 space-y-4 transition flex flex-col justify-between">
                    <div className="space-y-3">
                      <h3 className="font-bold text-white text-lg">{card.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                      {isOpen && (
                        <div className="pt-3 border-t border-slate-800 text-xs text-slate-200 leading-relaxed bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/80 animate-fadeIn">
                          {card.full}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setExpandedKnowledgeId(isOpen ? null : card.id)}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-bold border border-slate-700 transition inline-flex items-center space-x-1.5"
                      >
                        <span>{isOpen ? t.collapseSection : t.expandSection}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setChatInput(`${card.title}: ${card.desc}`);
                          setActiveTab('assistant');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold border border-emerald-500/30 transition inline-flex items-center space-x-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t.askAiAboutThisTopic}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* AI ASSISTANT TAB */}
        {activeTab === 'assistant' && (
          <div className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col h-[75vh] overflow-hidden my-8">
            <div className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">{t.assistantTitle}</h3>
                  <p className="text-xs text-emerald-400">{t.assistantReadyPrefix} {currentLangObj.native} ({currentLangObj.name})</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${
                    msg.role === 'user' ? 'bg-emerald-500 text-slate-950 font-medium' : 'bg-slate-950 border border-slate-800 text-slate-200'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-400 flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
                    <span>{t.aiThinking}</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={sendChatMessage} className="p-4 bg-slate-950 border-t border-slate-800 flex items-center space-x-3">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={t.typeMessage}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
              <button type="submit" aria-label={t.aiAssistant} disabled={isChatLoading || !chatInput.trim()} className="bg-emerald-500 text-slate-950 px-6 py-3 rounded-2xl font-bold text-sm">
                <Send className="w-4 h-4 rtl:rotate-180" />
              </button>
            </form>
          </div>
        )}

        {/* SCAN HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="space-y-6 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">{t.history}</h2>
                <p className="text-sm text-slate-400">{t.historySubtitle}</p>
              </div>
              {scanHistory.length > 0 && (
                <button onClick={() => setScanHistory([])} className="px-4 py-2 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/35 text-xs font-semibold flex items-center space-x-2">
                  <Trash2 className="w-4 h-4" />
                  <span>{t.clearHistory}</span>
                </button>
              )}
            </div>

            {scanHistory.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
                <History className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-slate-400">{t.noHistory}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {scanHistory.map((item) => {
                  const healthScore = item.analysis?.healthPercentages?.overallHealthScore ?? item.analysis?.scores?.freshnessScore;
                  const locSampleName = item.sampleId ? LOCALIZED_SAMPLE_META[selectedLang]?.[item.sampleId]?.name : undefined;
                  const displayName = locSampleName || item.name;
                  return (
                    <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center space-x-4 min-w-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={displayName} loading="lazy" className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shrink-0" />
                          ) : (
                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                              <Sprout className="w-7 h-7 text-emerald-400" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-white truncate">{displayName}</h4>
                            <span className="text-xs text-slate-400 block truncate">
                              {item.timestamp} • <span className="text-emerald-400">{item.type === 'plant' ? t.typePlant : t.typeFood}</span>
                            </span>
                            {typeof healthScore === 'number' && (
                              <span className="text-[11px] font-bold text-teal-300">{t.healthLabel} {healthScore}%</span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          title={t.deleteScanTitle}
                          aria-label={t.deleteScanTitle}
                          onClick={() => {
                            setScanHistory(prev => prev.filter(h => h.id !== item.id));
                            showToast(`${t.deleteScanTitle}: ${displayName}`);
                          }}
                          className="p-2 rounded-xl bg-slate-950 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-500/35 transition shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {item.analysis && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setCurrentImage(item.imageUrl || null);
                              const cacheKey = item.sampleId ? `sample_${item.sampleId}` : `history_${item.id}`;
                              openReportWithTranslation(
                                cacheKey,
                                item.type,
                                item.lang || 'English',
                                item.analysis,
                                item.imageUrl
                              );
                            }}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold border border-slate-700 transition flex items-center justify-center space-x-1.5"
                          >
                            <span className="truncate">{t.viewFullDoctorReport}</span>
                            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('comparison')}
                            className="py-2.5 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-cyan-300 text-xs font-bold border border-slate-700 transition shrink-0"
                          >
                            {t.compareBtnLabel}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* DISEASE INFORMATION LIBRARY TAB */}
        {activeTab === 'diseases' && (
          <Suspense fallback={<div className="p-12 text-center text-slate-400 text-sm">{t.analyzing}</div>}>
            <DiseaseLibraryView
              onAskAi={(question) => {
                setChatInput(question);
                setActiveTab('assistant');
              }}
              t={t}
            />
          </Suspense>
        )}

        {/* USER SETTINGS TAB */}
        {activeTab === 'settings' && (
          <Suspense fallback={<div className="p-12 text-center text-slate-400 text-sm">{t.analyzing}</div>}>
            <UserSettingsView
              settings={userSettings}
              onUpdateSettings={(next) => {
                setUserSettings(next);
                showToast('Settings saved.');
              }}
              selectedLang={selectedLang}
              onChangeLang={setSelectedLang}
              historyCount={scanHistory.length}
              gardenCount={savedGarden.length}
              apiConfigured={apiStatus.configured}
              apiConnected={apiStatus.connected}
              apiVerifying={apiStatus.verifying}
              apiError={apiStatus.error}
              apiLatencyMs={apiStatus.latencyMs}
              apiModel={apiStatus.model}
              onVerifyApi={() => void checkApiHealth(true)}
              apiStatusLabels={{
                checking: statusLabels.checking,
                recheck: statusLabels.recheck,
                verifiedConnected: statusLabels.verifiedConnected,
                serverConfigured: statusLabels.serverConfigured,
                verify: statusLabels.verify,
                configRequired: statusLabels.configRequired,
              }}
              onClearHistory={() => {
                setScanHistory([]);
                showToast('Scan history cleared.');
              }}
              onClearGarden={() => {
                setSavedGarden([]);
                showToast('Saved garden cleared.');
              }}
              onResetSettings={() => {
                setUserSettings(DEFAULT_USER_SETTINGS);
                showToast('Default settings restored.');
              }}
              t={t}
            />
          </Suspense>
        )}

        {/* DASHBOARD TAB */}
        {activeTab === 'admin' && (
          <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Plant Scanner Dashboard</h2>
                <p className="text-sm text-slate-400">Overview of your plant scans, saved collection, AI backend status, and quick tools.</p>
              </div>
              <button
                type="button"
                onClick={() => { setScanMode('food'); setActiveTab('scanner'); }}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition"
              >
                <Camera className="w-4 h-4" />
                <span>Start New Scan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-2 shadow-xl">
                <span className="text-xs text-slate-400 uppercase font-bold block">{t.totalScans}</span>
                <span className="text-3xl font-extrabold text-emerald-400">{scanHistory.length}</span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-2 shadow-xl">
                <span className="text-xs text-slate-400 uppercase font-bold block">{t.mySavedGarden}</span>
                <span className="text-3xl font-extrabold text-teal-400">{savedGarden.length}</span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-2 shadow-xl">
                <span className="text-xs text-slate-400 uppercase font-bold block">Plant Library Items</span>
                <span className="text-3xl font-extrabold text-cyan-400">{SAMPLE_ITEMS.length}</span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-3 shadow-xl">
                <span className="text-xs text-slate-400 uppercase font-bold block">{t.systemStatusLabel}</span>
                {apiStatus.verifying ? (
                  <span className="text-sm font-bold text-cyan-300 flex items-center space-x-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{statusLabels.verifyingLiveAi}</span>
                  </span>
                ) : apiStatus.connected ? (
                  <div className="space-y-1">
                    <span className="text-base font-bold text-emerald-400 flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                      <span>{statusLabels.verifiedConnected}</span>
                    </span>
                    {typeof apiStatus.latencyMs === 'number' && (
                      <span className="text-[11px] text-slate-400 block">
                        {apiStatus.model ? `${apiStatus.model} • ` : ''}{apiStatus.latencyMs} ms
                      </span>
                    )}
                  </div>
                ) : apiStatus.configured && !apiStatus.error ? (
                  <span className="text-base font-bold text-teal-300 flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full bg-teal-400" />
                    <span>{statusLabels.serverReady}</span>
                  </span>
                ) : (
                  <span className="text-xs font-bold text-amber-400 flex items-start space-x-2">
                    <span className="w-2.5 h-2.5 mt-1 rounded-full bg-amber-400 shrink-0" />
                    <span>{apiStatus.error || t.apiNotConfiguredWarning}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void checkApiHealth(true)}
                  disabled={apiStatus.verifying}
                  className="mt-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-[11px] font-bold text-slate-200 border border-slate-700 transition inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3 h-3 text-emerald-400 ${apiStatus.verifying ? 'animate-spin' : ''}`} />
                  <span>{statusLabels.verifyLiveAi}</span>
                </button>
              </div>
            </div>

            {/* Quick Navigation Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <button
                type="button"
                onClick={() => { setScanMode('food'); setActiveTab('scanner'); startCamera('food'); }}
                className="text-start bg-slate-900/90 hover:bg-slate-900 border border-emerald-500/30 hover:border-emerald-400 rounded-3xl p-6 space-y-3 transition shadow-xl"
              >
                <Camera className="w-7 h-7 text-emerald-400" />
                <h3 className="font-extrabold text-white text-base">Live Camera Scanner</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Open your rear or front camera to scan leaves, crops, flowers, and fruits directly.</p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('diseases')}
                className="text-start bg-slate-900/90 hover:bg-slate-900 border border-rose-500/30 hover:border-rose-400 rounded-3xl p-6 space-y-3 transition shadow-xl"
              >
                <Bug className="w-7 h-7 text-rose-400" />
                <h3 className="font-extrabold text-white text-base">Disease Information</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Search fungal, bacterial, viral, pest, and nutrient deficiency treatment guides.</p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('database')}
                className="text-start bg-slate-900/90 hover:bg-slate-900 border border-teal-500/30 hover:border-teal-400 rounded-3xl p-6 space-y-3 transition shadow-xl"
              >
                <Leaf className="w-7 h-7 text-teal-400" />
                <h3 className="font-extrabold text-white text-base">Plant Library</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Inspect verified sample botanical reports, care requirements, and nutrition profiles.</p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="text-start bg-slate-900/90 hover:bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 rounded-3xl p-6 space-y-3 transition shadow-xl"
              >
                <Settings className="w-7 h-7 text-cyan-400" />
                <h3 className="font-extrabold text-white text-base">User Settings</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Configure default camera lens, compression quality, and run browser diagnostics.</p>
              </button>
            </div>
          </div>
        )}

      </main>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 end-6 z-50 bg-emerald-500 text-slate-950 font-extrabold px-5 py-3 rounded-2xl shadow-2xl shadow-emerald-500/40 flex items-center space-x-2 animate-bounce border border-emerald-400">
          <CheckCircle2 className="w-5 h-5 text-slate-950 shrink-0" />
          <span className="text-xs sm:text-sm">{toastMsg}</span>
        </div>
      )}

      {/* Print Styles for Download PDF Report */}
      <style>{`
        @media print {
          header, nav, footer, button, .print-hide, video, .xl\\:hidden {
            display: none !important;
          }
          body, main {
            background: #ffffff !important;
            color: #0f172a !important;
          }
          .bg-slate-900, .bg-slate-950, .bg-slate-900\\/90, .bg-slate-950\\/70, .bg-slate-950\\/80 {
            background: #ffffff !important;
            border-color: #cbd5e1 !important;
            color: #0f172a !important;
          }
          .text-white, .text-slate-200, .text-slate-300 {
            color: #0f172a !important;
          }
          .text-slate-400 {
            color: #475569 !important;
          }
          .text-emerald-400, .text-teal-400, .text-cyan-400 {
            color: #047857 !important;
          }
          .border-slate-800, .border-slate-700 {
            border-color: #e2e8f0 !important;
          }
        }
      `}</style>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 px-4 text-center text-xs text-slate-500 mt-12">
        <p>{t.footerText}</p>
      </footer>
    </div>
  );
}
