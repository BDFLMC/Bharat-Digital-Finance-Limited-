import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, CheckCircle2, AlertCircle, Upload, X } from 'lucide-react';

interface LivePhotoCaptureProps {
  onPhotoCaptured: (photoDataUrl: string) => void;
  initialPhotoUrl?: string;
}

export const LivePhotoCapture: React.FC<LivePhotoCaptureProps> = ({
  onPhotoCaptured,
  initialPhotoUrl,
}) => {
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(initialPhotoUrl || null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setIsCameraActive(true);
      } else {
        setCameraError('Camera API is not supported in this browser. Please upload a photo instead.');
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setCameraError('Camera access denied or device not found. You can upload an image or use sample photo.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    setIsCapturing(true);
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 480;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedPhoto(dataUrl);
      onPhotoCaptured(dataUrl);
      stopCamera();
    }
    setIsCapturing(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setCapturedPhoto(result);
        onPhotoCaptured(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const useSamplePhoto = () => {
    const samples = [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    ];
    const picked = samples[Math.floor(Math.random() * samples.length)];
    setCapturedPhoto(picked);
    onPhotoCaptured(picked);
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    startCamera();
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div id="live-photo-capture-container" className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          Customer Live Photo <span className="text-rose-500">*</span>
        </label>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">KYC Mandate</span>
      </div>

      <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center dark:border-slate-700 dark:bg-slate-900/50">
        {capturedPhoto ? (
          <div className="relative flex flex-col items-center">
            <div className="relative h-44 w-44 overflow-hidden rounded-xl border-2 border-amber-500/80 shadow-md">
              <img
                src={capturedPhoto}
                alt="Captured Customer"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-2 right-2 rounded-full bg-emerald-500 p-1 text-white shadow">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                id="btn-retake-photo"
                onClick={retakePhoto}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Retake Photo
              </button>
            </div>
          </div>
        ) : isCameraActive ? (
          <div className="relative flex flex-col items-center w-full max-w-xs">
            <div className="relative h-52 w-52 overflow-hidden rounded-xl bg-black shadow-inner">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-4 rounded-full border-2 border-dashed border-amber-400/80" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                id="btn-capture-camera"
                onClick={capturePhoto}
                disabled={isCapturing}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-amber-700"
              >
                <Camera className="h-4 w-4" /> Capture Photo
              </button>
              <button
                type="button"
                id="btn-cancel-camera"
                onClick={stopCamera}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center py-3">
            <div className="mb-2 rounded-full bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <Camera className="h-6 w-6" />
            </div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Capture live borrower photograph
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Ensure borrower's face is clearly visible without sunglasses or cap
            </p>

            {cameraError && (
              <div className="mt-2 flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{cameraError}</span>
              </div>
            )}

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                id="btn-start-camera"
                onClick={startCamera}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-3 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-blue-950 dark:bg-blue-800 dark:hover:bg-blue-700"
              >
                <Camera className="h-3.5 w-3.5 text-amber-400" /> Start Live Camera
              </button>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Upload className="h-3.5 w-3.5 text-slate-500" /> Upload File
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>

              <button
                type="button"
                id="btn-sample-photo"
                onClick={useSamplePhoto}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 text-xs font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
              >
                Use Sample
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
