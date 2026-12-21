import React, { useState, useEffect } from 'react';
import {
  Settings,
  Camera,
  Globe,
  ShieldCheck,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  RefreshCw,
} from 'lucide-react';
import { LANGUAGES, TranslationDictionary } from '../translations';
import { CameraFacingMode } from './CameraScanner';

export interface UserSettings {
  defaultFacingMode: CameraFacingMode;
  jpegQuality: number;
  autoSaveHistory: boolean;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  defaultFacingMode: 'environment',
  jpegQuality: 0.88,
  autoSaveHistory: true,
};

interface UserSettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  selectedLang: string;
  onChangeLang: (lang: string) => void;
  historyCount: number;
  gardenCount: number;
  apiConfigured: boolean;
  apiConnected?: boolean;
  apiVerifying?: boolean;
  apiError?: string | null;
  apiLatencyMs?: number;
  apiModel?: string;
  onVerifyApi?: () => void;
  apiStatusLabels?: {
    checking: string;
    recheck: string;
    verifiedConnected: string;
    serverConfigured: string;
    verify: string;
    configRequired: string;
  };
  onClearHistory: () => void;
  onClearGarden: () => void;
  onResetSettings: () => void;
  t: TranslationDictionary;
}

interface DiagnosticsState {
  isSecureContext: boolean;
  mediaDevicesSupported: boolean;
  permissionState: string;
  videoInputCount: number | null;
  checkedAt: string;
}

export const UserSettingsView: React.FC<UserSettingsViewProps> = ({
  settings,
  onUpdateSettings,
  selectedLang,
  onChangeLang,
  historyCount,
  gardenCount,
  apiConfigured,
  apiConnected = false,
  apiVerifying = false,
  apiError = null,
  apiLatencyMs,
  apiModel,
  onVerifyApi,
  apiStatusLabels,
  onClearHistory,
  onClearGarden,
  onResetSettings,
  t,
}) => {
  const [confirmAction, setConfirmAction] = useState<'history' | 'garden' | 'reset' | null>(null);
  const [diagnostics, setDiagnostics] = useState<DiagnosticsState>({
    isSecureContext: false,
    mediaDevicesSupported: false,
    permissionState: 'checking',
    videoInputCount: null,
    checkedAt: '',
  });

  const runDiagnostics = async () => {
    const isLocalhost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === '[::1]');
    const isSecure = typeof window !== 'undefined' && (window.isSecureContext || isLocalhost);
    const hasMedia =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices) &&
      typeof navigator.mediaDevices.getUserMedia === 'function';

    let permState = 'prompt / unknown';
    try {
      if (navigator.permissions && navigator.permissions.query) {
        const res = await navigator.permissions.query({
          name: 'camera' as PermissionName,
        });
        permState = res.state;
      }
    } catch {
      permState = 'not reportable by browser (Safari)';
    }

    let videoCount: number | null = null;
    try {
      if (hasMedia && navigator.mediaDevices.enumerateDevices) {
        const list = await navigator.mediaDevices.enumerateDevices();
        videoCount = list.filter((d) => d.kind === 'videoinput').length;
      }
    } catch {
      videoCount = null;
    }

    setDiagnostics({
      isSecureContext: isSecure,
      mediaDevicesSupported: hasMedia,
      permissionState: permState,
      videoInputCount: videoCount,
      checkedAt: new Date().toLocaleTimeString(),
    });
  };

  useEffect(() => {
    runDiagnostics();
  }, []);

  const handleConfirm = () => {
    if (confirmAction === 'history') onClearHistory();
    else if (confirmAction === 'garden') onClearGarden();
    else if (confirmAction === 'reset') onResetSettings();
    setConfirmAction(null);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-full text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <Settings className="w-3.5 h-3.5" />
          <span>Preferences & Diagnostics</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">User Settings</h2>
        <p className="text-sm text-slate-400">
          Customize your camera lens, image quality, language, and scan history storage. All settings persist locally on this device.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Language & Storage Preferences */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Globe className="w-5 h-5 text-emerald-400" />
            <span>General & Language</span>
          </h3>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 block">{t.selectLanguage}</label>
            <select
              value={selectedLang}
              onChange={(e) => onChangeLang(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                  {lang.native} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div>
              <span className="text-sm font-bold text-white block">Auto-Save Scan History</span>
              <span className="text-xs text-slate-400">
                Automatically record every completed AI plant diagnosis in local storage.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoSaveHistory}
              onClick={() =>
                onUpdateSettings({ ...settings, autoSaveHistory: !settings.autoSaveHistory })
              }
              className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
                settings.autoSaveHistory ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-slate-950 shadow transition-transform ${
                  settings.autoSaveHistory ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Camera & Image Settings */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Camera className="w-5 h-5 text-teal-400" />
            <span>Camera & Capture Quality</span>
          </h3>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 block">Default Camera Lens</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, defaultFacingMode: 'environment' })
                }
                className={`px-4 py-3 rounded-2xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
                  settings.defaultFacingMode === 'environment'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Rear (Mobile Default)</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, defaultFacingMode: 'user' })}
                className={`px-4 py-3 rounded-2xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
                  settings.defaultFacingMode === 'user'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>Front / Webcam</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-300">Captured Image Compression Quality</span>
              <span className="text-emerald-400">{Math.round(settings.jpegQuality * 100)}%</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Compact (72%)', value: 0.72 },
                { label: 'Balanced (84%)', value: 0.84 },
                { label: 'High (92%)', value: 0.92 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, jpegQuality: opt.value })}
                  className={`px-3 py-2.5 rounded-xl text-[11px] font-bold border transition ${
                    Math.abs(settings.jpegQuality - opt.value) < 0.05
                      ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Browser Camera & AI Connection Diagnostics */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <span>Camera & Browser Compatibility Diagnostics</span>
          </h3>
          <button
            type="button"
            onClick={() => {
              void runDiagnostics();
              onVerifyApi?.();
            }}
            disabled={apiVerifying}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-xs font-bold text-slate-200 border border-slate-700 transition inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${apiVerifying ? 'animate-spin' : ''}`} />
            <span>{apiVerifying ? (apiStatusLabels?.checking || 'Checking...') : (apiStatusLabels?.recheck || 'Re-check')}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
            <span className="text-slate-400 font-bold uppercase block">HTTPS / Localhost</span>
            <div className="flex items-center gap-1.5 font-bold">
              {diagnostics.isSecureContext ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">Secure Context Ready</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  <span className="text-rose-300">Insecure HTTP</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
            <span className="text-slate-400 font-bold uppercase block">Camera API Support</span>
            <div className="flex items-center gap-1.5 font-bold">
              {diagnostics.mediaDevicesSupported ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">getUserMedia Supported</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  <span className="text-rose-300">Unsupported</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
            <span className="text-slate-400 font-bold uppercase block">Camera Permission</span>
            <span className="font-bold text-cyan-300 capitalize">{diagnostics.permissionState}</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1.5">
            <span className="text-slate-400 font-bold uppercase block">AI Vision Backend</span>
            <div className="flex flex-col gap-1 font-bold">
              {apiVerifying ? (
                <div className="flex items-center gap-1.5 text-cyan-300">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{apiStatusLabels?.checking || 'Checking...'}</span>
                </div>
              ) : apiConnected ? (
                <>
                  <div className="flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{apiStatusLabels?.verifiedConnected || 'Connected & Verified'}</span>
                  </div>
                  {(apiModel || typeof apiLatencyMs === 'number') && (
                    <span className="text-[11px] font-medium text-slate-400">
                      {apiModel ? `${apiModel}` : ''}{apiModel && typeof apiLatencyMs === 'number' ? ' • ' : ''}{typeof apiLatencyMs === 'number' ? `${apiLatencyMs} ms` : ''}
                    </span>
                  )}
                </>
              ) : apiConfigured && !apiError ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-teal-300">{apiStatusLabels?.serverConfigured || 'Server Configured'}</span>
                  {onVerifyApi && (
                    <button
                      type="button"
                      onClick={onVerifyApi}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 underline"
                    >
                      {apiStatusLabels?.verify || 'Verify'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-start gap-1.5 text-amber-300">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{apiError || apiStatusLabels?.configRequired || 'Server Configuration Required'}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 space-y-1.5">
          <p className="font-bold text-emerald-400">
            Browser Permission Requirements (Android Chrome, iPhone Safari, Desktop Chrome)
          </p>
          <p className="leading-relaxed">
            Live camera scanning requires HTTPS (or localhost) and user camera permission. On iPhone Safari, ensure Safari has Camera access enabled under <strong>Settings → Safari → Camera</strong>. On Android Chrome, tap the lock icon beside the address bar to manage site permissions. Detected video inputs:{' '}
            <strong className="text-white">
              {diagnostics.videoInputCount === null ? 'Unknown until allowed' : diagnostics.videoInputCount}
            </strong>
            .
          </p>
        </div>
      </div>

      {/* Local Data Management */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Trash2 className="w-5 h-5 text-rose-400" />
          <span>Local Storage Management</span>
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('history')}
            disabled={historyCount === 0}
            className="px-4 py-2.5 rounded-2xl bg-slate-950 hover:bg-rose-950/40 disabled:opacity-40 border border-slate-800 hover:border-rose-500/40 text-xs font-bold text-rose-300 transition"
          >
            Clear Scan History ({historyCount})
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction('garden')}
            disabled={gardenCount === 0}
            className="px-4 py-2.5 rounded-2xl bg-slate-950 hover:bg-rose-950/40 disabled:opacity-40 border border-slate-800 hover:border-rose-500/40 text-xs font-bold text-rose-300 transition"
          >
            Clear Saved Garden ({gardenCount})
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition"
          >
            Reset Default Settings
          </button>
        </div>

        {confirmAction && (
          <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 animate-fadeIn">
            <span className="text-xs font-semibold text-rose-200">
              {confirmAction === 'history'
                ? 'Permanently remove all saved scan history from this browser?'
                : confirmAction === 'garden'
                ? 'Permanently remove all plants saved in My Garden?'
                : 'Reset camera lens, compression quality, and auto-save preferences to defaults?'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-xs font-extrabold text-slate-950"
              >
                Confirm
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
