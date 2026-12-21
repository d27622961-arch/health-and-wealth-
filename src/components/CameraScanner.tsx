import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  RefreshCw,
  Square,
  AlertCircle,
  Upload,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  VideoOff,
  Smartphone,
  Info,
} from 'lucide-react';
import { TranslationDictionary } from '../translations';

export type CameraFacingMode = 'environment' | 'user';

interface CameraScannerProps {
  defaultFacingMode?: CameraFacingMode;
  jpegQuality?: number;
  accent?: 'emerald' | 'teal';
  onCapture: (payload: {
    dataUrl: string;
    mimeType: string;
    fileName: string;
    fileSize: string;
    facingMode: CameraFacingMode;
  }) => void;
  onCancel: () => void;
  onUploadFile: (file: File) => void;
  t: TranslationDictionary;
}

type CameraStatus = 'initializing' | 'active' | 'error' | 'stopping';

interface CameraErrorInfo {
  code: string;
  title: string;
  message: string;
  tips: string[];
  canRetry: boolean;
}

function formatBytesToMB(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getCameraErrorDetails(err: unknown): CameraErrorInfo {
  const errorName =
    err && typeof err === 'object' && 'name' in err
      ? String((err as { name: unknown }).name)
      : '';
  const errorMessage =
    err && typeof err === 'object' && 'message' in err
      ? String((err as { message: unknown }).message)
      : '';

  if (errorName === 'InsecureContext') {
    return {
      code: 'INSECURE_CONTEXT',
      title: 'Secure HTTPS Connection Required',
      message:
        'Browsers block live camera access on insecure HTTP pages. Open this app over HTTPS or localhost to use the camera.',
      tips: [
        'Use the HTTPS URL provided for this app or run on http://localhost:3000.',
        'You can still upload a plant photo directly using Upload Image below.',
      ],
      canRetry: false,
    };
  }

  if (errorName === 'UnsupportedBrowser') {
    return {
      code: 'UNSUPPORTED_BROWSER',
      title: 'Camera API Not Supported',
      message:
        'Your current browser does not support navigator.mediaDevices.getUserMedia().',
      tips: [
        'Try opening the app in Android Chrome, iPhone Safari (iOS 14+), or Desktop Chrome.',
        'You can upload an image from your gallery or files instead.',
      ],
      canRetry: false,
    };
  }

  if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
    return {
      code: 'PERMISSION_DENIED',
      title: 'Camera Permission Denied',
      message:
        'Access to the camera was blocked by your browser or device settings.',
      tips: [
        'Desktop Chrome / Edge: Click the lock/camera icon in the address bar → Allow Camera → Reload.',
        'iPhone Safari: Settings → Safari → Camera → Allow (or tap "AA" in the address bar → Website Settings).',
        'Android Chrome: Tap the tune/lock icon beside the URL → Permissions → Camera → Allow.',
      ],
      canRetry: true,
    };
  }

  if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
    return {
      code: 'DEVICE_NOT_FOUND',
      title: 'No Camera Found',
      message:
        'No working camera device was detected on this phone, tablet, or computer.',
      tips: [
        'Connect a webcam or confirm your device camera is enabled in system settings.',
        'Use Upload Image to scan a saved plant photo instead.',
      ],
      canRetry: true,
    };
  }

  if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
    return {
      code: 'CAMERA_BUSY',
      title: 'Camera Is Currently In Use',
      message:
        'Another app, browser tab, or video call is holding exclusive access to your camera.',
      tips: [
        'Close other tabs or apps using the camera (Zoom, Teams, Camera app, WhatsApp).',
        'Wait a second and tap Retry Camera.',
      ],
      canRetry: true,
    };
  }

  if (errorName === 'OverconstrainedError' || errorName === 'ConstraintNotSatisfiedError') {
    return {
      code: 'OVERCONSTRAINED',
      title: 'Requested Camera Lens Unavailable',
      message:
        'The selected camera resolution or lens is not supported on this device.',
      tips: [
        'Tap Retry Camera to connect using automatic lens settings.',
        'You can also upload an image directly.',
      ],
      canRetry: true,
    };
  }

  if (errorName === 'SecurityError') {
    return {
      code: 'SECURITY_ERROR',
      title: 'Camera Blocked by Security Policy',
      message:
        'The browser or embedded preview frame prevented camera access due to permissions policy.',
      tips: [
        'Open the app directly in its own browser tab over HTTPS.',
        'Verify camera permission is allowed for this site.',
      ],
      canRetry: true,
    };
  }

  if (errorName === 'VideoPlaybackError') {
    return {
      code: 'PLAYBACK_FAILED',
      title: 'Unable to Start Video Preview',
      message:
        'The camera stream connected, but the browser could not render video frames.',
      tips: [
        'Tap Retry Camera to reinitialize the preview.',
        'If on iPhone Safari, turn off Low Power Mode and try again.',
      ],
      canRetry: true,
    };
  }

  return {
    code: 'CAMERA_ERROR',
    title: 'Camera Initialization Failed',
    message:
      errorMessage ||
      'Could not start your camera preview. Please check permissions or upload an image instead.',
    tips: [
      'Confirm no other app is using the camera.',
      'Ensure camera permissions are allowed for this website.',
    ],
    canRetry: true,
  };
}

export const CameraScanner: React.FC<CameraScannerProps> = ({
  defaultFacingMode = 'environment',
  jpegQuality = 0.88,
  accent = 'emerald',
  onCapture,
  onCancel,
  onUploadFile,
  t,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [status, setStatus] = useState<CameraStatus>('initializing');
  const [facingMode, setFacingMode] = useState<CameraFacingMode>(defaultFacingMode);
  const [activeLensLabel, setActiveLensLabel] = useState<CameraFacingMode>(defaultFacingMode);
  const [hasMultipleCameras, setHasMultipleCameras] = useState<boolean>(false);
  const [resolutionText, setResolutionText] = useState<string>('');
  const [errorInfo, setErrorInfo] = useState<CameraErrorInfo | null>(null);
  const [flashActive, setFlashActive] = useState<boolean>(false);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);

  // Stop all tracks safely and detach srcObject
  const stopActiveStream = useCallback(() => {
    const activeStream = streamRef.current;
    if (activeStream) {
      activeStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore track stop errors
        }
      });
      streamRef.current = null;
    }

    const videoEl = videoRef.current;
    if (videoEl) {
      try {
        videoEl.pause();
      } catch {
        // ignore pause errors
      }
      if (videoEl.srcObject) {
        videoEl.srcObject = null;
      }
    }
  }, []);

  // Wait for video metadata + actual frames + video.play()
  const attachStreamAndPlay = useCallback(
    async (stream: MediaStream, requestId: number): Promise<void> => {
      const videoEl = videoRef.current;
      if (!videoEl || !isMountedRef.current || requestId !== requestIdRef.current) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }

      // iOS Safari & Android Chrome critical attributes
      videoEl.setAttribute('playsinline', 'true');
      videoEl.setAttribute('webkit-playsinline', 'true');
      videoEl.setAttribute('autoplay', 'true');
      videoEl.setAttribute('muted', 'true');
      videoEl.playsInline = true;
      videoEl.muted = true;
      videoEl.autoplay = true;
      videoEl.srcObject = stream;

      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const finish = (err?: Error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          videoEl.removeEventListener('loadedmetadata', onReady);
          videoEl.removeEventListener('canplay', onReady);
          videoEl.removeEventListener('error', onError);
          if (err) reject(err);
          else resolve();
        };

        const onReady = () => {
          if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
            finish();
          }
        };

        const onError = () => {
          const e = new Error('Video element encountered a playback error.');
          e.name = 'VideoPlaybackError';
          finish(e);
        };

        const timeoutId = window.setTimeout(() => {
          if (videoEl.readyState >= 1) {
            finish();
          } else {
            const e = new Error('Timed out waiting for camera video metadata.');
            e.name = 'VideoPlaybackError';
            finish(e);
          }
        }, 7000);

        if (videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
          finish();
          return;
        }

        videoEl.addEventListener('loadedmetadata', onReady);
        videoEl.addEventListener('canplay', onReady);
        videoEl.addEventListener('error', onError);
      });

      if (!isMountedRef.current || requestId !== requestIdRef.current) {
        return;
      }

      try {
        await videoEl.play();
      } catch (playErr) {
        // Retry once after ensuring muted is set
        videoEl.muted = true;
        try {
          await videoEl.play();
        } catch {
          const wrapped = new Error(
            playErr instanceof Error ? playErr.message : 'Unable to play video stream.'
          );
          wrapped.name = 'VideoPlaybackError';
          throw wrapped;
        }
      }

      if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
        setResolutionText(`${videoEl.videoWidth}×${videoEl.videoHeight}`);
      }
    },
    []
  );

  // Request camera stream with progressive constraint fallback
  const requestCameraStream = useCallback(
    async (requestedFacing: CameraFacingMode): Promise<MediaStream> => {
      const candidates: MediaStreamConstraints[] = [
        {
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        },
        {
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        },
        {
          video: { facingMode: { ideal: requestedFacing } },
          audio: false,
        },
        {
          video: true,
          audio: false,
        },
      ];

      let lastErr: unknown = null;
      for (const constraints of candidates) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia(constraints);
          return stream;
        } catch (err) {
          lastErr = err;
          const name =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name: unknown }).name)
              : '';
          // Stop retrying immediately for hard permission/security/missing-device errors
          if (
            name === 'NotAllowedError' ||
            name === 'PermissionDeniedError' ||
            name === 'NotFoundError' ||
            name === 'DevicesNotFoundError' ||
            name === 'NotReadableError' ||
            name === 'TrackStartError' ||
            name === 'SecurityError'
          ) {
            throw err;
          }
        }
      }
      throw lastErr || new Error('Failed to obtain camera stream.');
    },
    []
  );

  // Main start / switch camera routine
  const startCamera = useCallback(
    async (targetFacing: CameraFacingMode) => {
      const currentRequestId = ++requestIdRef.current;

      // Always stop existing tracks before starting a new one (prevents duplicates / black screens)
      stopActiveStream();
      setErrorInfo(null);
      setResolutionText('');
      setStatus('initializing');
      setFacingMode(targetFacing);

      // 1. Check secure context (HTTPS or localhost)
      const isLocalhost =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' ||
          window.location.hostname === '127.0.0.1' ||
          window.location.hostname === '[::1]');

      if (typeof window !== 'undefined' && !window.isSecureContext && !isLocalhost) {
        const e = new Error('Insecure context');
        e.name = 'InsecureContext';
        setErrorInfo(getCameraErrorDetails(e));
        setStatus('error');
        return;
      }

      // 2. Check browser Camera API support
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        const e = new Error('Camera API unsupported');
        e.name = 'UnsupportedBrowser';
        setErrorInfo(getCameraErrorDetails(e));
        setStatus('error');
        return;
      }

      try {
        const stream = await requestCameraStream(targetFacing);

        // If user closed camera or switched again while awaiting getUserMedia, clean up immediately
        if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }

        streamRef.current = stream;

        // Detect actual facing mode reported by hardware track
        const videoTrack = stream.getVideoTracks()[0];
        const settings = videoTrack?.getSettings ? videoTrack.getSettings() : {};
        if (settings.facingMode === 'user' || settings.facingMode === 'environment') {
          setActiveLensLabel(settings.facingMode);
        } else {
          setActiveLensLabel(targetFacing);
        }

        // Handle unexpected track ending (e.g., user revokes permission or unplugs webcam)
        if (videoTrack) {
          videoTrack.onended = () => {
            if (isMountedRef.current && streamRef.current === stream) {
              stopActiveStream();
              setErrorInfo({
                code: 'TRACK_ENDED',
                title: 'Camera Stream Disconnected',
                message: 'The camera feed stopped unexpectedly. Please tap Retry Camera to reconnect.',
                tips: ['Check if your camera was unplugged or paused by another app.'],
                canRetry: true,
              });
              setStatus('error');
            }
          };
        }

        await attachStreamAndPlay(stream, currentRequestId);

        if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
          return;
        }

        // Enumerate devices AFTER permission granted so labels/counts are accurate
        try {
          if (navigator.mediaDevices.enumerateDevices) {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoInputs = devices.filter((d) => d.kind === 'videoinput');
            setHasMultipleCameras(videoInputs.length > 1);
          }
        } catch {
          // ignore enumeration error
        }

        setStatus('active');
      } catch (err) {
        if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
          return;
        }
        stopActiveStream();
        setErrorInfo(getCameraErrorDetails(err));
        setStatus('error');
      }
    },
    [attachStreamAndPlay, requestCameraStream, stopActiveStream]
  );

  // Initialize camera on mount & clean up on unmount
  useEffect(() => {
    isMountedRef.current = true;
    startCamera(defaultFacingMode);

    return () => {
      isMountedRef.current = false;
      requestIdRef.current += 1;
      stopActiveStream();
    };
    // Intentionally run once on mount with initial defaultFacingMode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync resolution if video resizes (e.g. mobile rotation)
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const handleResize = () => {
      if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
        setResolutionText(`${videoEl.videoWidth}×${videoEl.videoHeight}`);
      }
    };
    videoEl.addEventListener('resize', handleResize);
    return () => videoEl.removeEventListener('resize', handleResize);
  }, []);

  const handleStopCamera = () => {
    requestIdRef.current += 1;
    setStatus('stopping');
    stopActiveStream();
    onCancel();
  };

  const handleSwitchCamera = () => {
    const nextFacing: CameraFacingMode =
      activeLensLabel === 'environment' ? 'user' : 'environment';
    startCamera(nextFacing);
  };

  const handleCapturePhoto = () => {
    const videoEl = videoRef.current;
    if (!videoEl || status !== 'active' || isCapturing) return;

    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    if (!vw || !vh) {
      setErrorInfo({
        code: 'NO_VIDEO_FRAME',
        title: 'Camera Frame Not Ready',
        message: 'The camera is still warming up. Please wait a moment and tap Capture Photo again.',
        tips: ['Make sure the live preview image is visible before capturing.'],
        canRetry: true,
      });
      setStatus('error');
      return;
    }

    setIsCapturing(true);
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 180);

    try {
      const MAX_DIM = 1600;
      const scale = Math.min(1, MAX_DIM / Math.max(vw, vh));
      const targetW = Math.max(1, Math.round(vw * scale));
      const targetH = Math.max(1, Math.round(vh * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Unable to create image canvas.');

      // Un-mirror front-camera captures so text/labels read naturally
      if (activeLensLabel === 'user') {
        ctx.translate(targetW, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(videoEl, 0, 0, targetW, targetH);
      const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);

      // Estimate real byte size from base64 payload
      const base64Part = dataUrl.split(',')[1] || '';
      const approxBytes = Math.round((base64Part.length * 3) / 4);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

      // Cleanly stop camera tracks before returning captured image for preview
      requestIdRef.current += 1;
      stopActiveStream();

      onCapture({
        dataUrl,
        mimeType: 'image/jpeg',
        fileName: `plant_capture_${timestamp}.jpg`,
        fileSize: formatBytesToMB(approxBytes),
        facingMode: activeLensLabel,
      });
    } catch (err) {
      setErrorInfo(getCameraErrorDetails(err));
      setStatus('error');
    } finally {
      setIsCapturing(false);
    }
  };

  const handleFallbackFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    requestIdRef.current += 1;
    stopActiveStream();
    onUploadFile(file);
    e.target.value = '';
  };

  const isTeal = accent === 'teal';
  const borderClass = isTeal ? 'border-teal-500/40' : 'border-emerald-500/40';
  const primaryBtnClass = isTeal
    ? 'bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 shadow-teal-500/30'
    : 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 shadow-emerald-500/30';
  const accentTextClass = isTeal ? 'text-teal-400' : 'text-emerald-400';

  return (
    <div
      className={`bg-slate-900/90 backdrop-blur-xl border ${borderClass} rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5 animate-fadeIn`}
    >
      {/* Hidden file input for instant fallback upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFallbackFileChange}
        className="hidden"
      />

      {/* Camera Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2.5">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              status === 'active'
                ? 'bg-emerald-400 animate-pulse shadow-md shadow-emerald-400/60'
                : status === 'initializing'
                ? 'bg-amber-400 animate-ping'
                : 'bg-rose-400'
            }`}
          />
          <span className="text-xs sm:text-sm font-bold text-white">
            {status === 'active'
              ? activeLensLabel === 'environment'
                ? 'Live Camera • Rear Lens'
                : 'Live Camera • Front Lens'
              : status === 'initializing'
              ? 'Connecting to Camera...'
              : 'Camera Unavailable'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold">
          {resolutionText && status === 'active' && (
            <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300">
              {resolutionText}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 flex items-center gap-1">
            <Smartphone className="w-3 h-3" />
            <span>{activeLensLabel === 'environment' ? 'Rear' : 'Front'}</span>
          </span>
        </div>
      </div>

      {/* Video Stage — ALWAYS mounted so videoRef.current is NEVER null */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-[4/3] sm:aspect-video shadow-inner flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            status === 'active' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          } ${activeLensLabel === 'user' ? 'scale-x-[-1]' : ''}`}
        />

        {/* Shutter Flash Effect */}
        {flashActive && (
          <div className="absolute inset-0 bg-white/80 pointer-events-none z-30 transition-opacity" />
        )}

        {/* Active Viewfinder Frame Overlay */}
        {status === 'active' && (
          <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center p-6 sm:p-10">
            <div className="relative w-full h-full max-w-md max-h-72">
              <div className="absolute top-0 start-0 w-7 h-7 border-t-4 border-s-4 border-emerald-400 rounded-tl-xl shadow-lg" />
              <div className="absolute top-0 end-0 w-7 h-7 border-t-4 border-e-4 border-emerald-400 rounded-tr-xl shadow-lg" />
              <div className="absolute bottom-0 start-0 w-7 h-7 border-b-4 border-s-4 border-emerald-400 rounded-bl-xl shadow-lg" />
              <div className="absolute bottom-0 end-0 w-7 h-7 border-b-4 border-e-4 border-emerald-400 rounded-br-xl shadow-lg" />
              <div className="absolute bottom-3 inset-x-0 flex justify-center">
                <span className="text-[11px] font-bold text-white bg-slate-950/75 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/30">
                  Center leaf, flower, fruit, or crop clearly inside frame
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Initializing Spinner Overlay */}
        {status === 'initializing' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
              <Loader2 className={`w-8 h-8 ${accentTextClass} animate-spin`} />
            </div>
            <div className="space-y-1">
              <p className="text-sm sm:text-base font-bold text-white">Starting Live Camera...</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Please tap <strong className="text-emerald-300">Allow</strong> when your browser asks for camera permission.
              </p>
            </div>
          </div>
        )}

        {/* Explicit Error Overlay (Never leaves a silent black screen) */}
        {status === 'error' && errorInfo && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-5 sm:p-8 text-center bg-slate-950/95 overflow-y-auto">
            <div className="max-w-md w-full space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center mx-auto">
                {errorInfo.code === 'PERMISSION_DENIED' || errorInfo.code === 'INSECURE_CONTEXT' ? (
                  <ShieldAlert className="w-7 h-7 text-rose-400" />
                ) : (
                  <VideoOff className="w-7 h-7 text-rose-400" />
                )}
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-extrabold text-white">
                  {errorInfo.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {errorInfo.message}
                </p>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 text-start space-y-1.5">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" />
                  How to fix
                </span>
                <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside leading-relaxed">
                  {errorInfo.tips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {errorInfo.canRetry && (
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    className={`px-5 py-2.5 rounded-2xl ${primaryBtnClass} text-slate-950 text-xs font-extrabold shadow-lg transition flex items-center gap-2`}
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Retry Camera</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition flex items-center gap-2"
                >
                  <Upload className="w-4 h-4 text-emerald-400" />
                  <span>{t.uploadImage}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Camera Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleCapturePhoto}
          disabled={status !== 'active' || isCapturing}
          className={`px-6 py-3 rounded-2xl ${primaryBtnClass} disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-sm shadow-xl transition transform hover:-translate-y-0.5 flex items-center gap-2`}
        >
          <Camera className="w-4 h-4" />
          <span>{t.capturePhoto}</span>
        </button>

        <button
          type="button"
          onClick={handleSwitchCamera}
          disabled={status === 'initializing' || status === 'stopping'}
          className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-100 font-bold text-sm border border-slate-700 transition flex items-center gap-2"
          title={
            hasMultipleCameras
              ? 'Switch between front and rear camera'
              : 'Toggle camera facing mode'
          }
        >
          <RefreshCw className={`w-4 h-4 ${accentTextClass}`} />
          <span>{t.switchCamera}</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-sm border border-slate-700 transition flex items-center gap-2"
        >
          <Upload className="w-4 h-4 text-cyan-400" />
          <span>{t.uploadImage}</span>
        </button>

        <button
          type="button"
          onClick={handleStopCamera}
          className="px-5 py-3 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-sm border border-rose-500/40 transition flex items-center gap-2"
        >
          <Square className="w-3.5 h-3.5 fill-current" />
          <span>{t.stopCamera}</span>
        </button>
      </div>

      {/* Helpful Browser Tip */}
      <div className="flex items-start gap-2.5 bg-slate-950/70 border border-slate-800/80 rounded-2xl px-4 py-3 text-[11px] sm:text-xs text-slate-400">
        {status === 'active' ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        )}
        <span>
          {status === 'active'
            ? 'Camera stream active. Keep your plant well-lit and steady in natural daylight for the most accurate AI diagnosis.'
            : 'Camera requires HTTPS (or localhost) and browser permission on Android Chrome, iPhone Safari, and Desktop Chrome.'}
        </span>
      </div>
    </div>
  );
};
