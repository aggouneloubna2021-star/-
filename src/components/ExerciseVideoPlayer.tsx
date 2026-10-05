import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Download,
  CheckCircle,
  CloudCheck,
  RefreshCw,
  WifiOff,
  Play,
  Pause,
  RotateCcw,
  Check,
  HardDrive,
} from "lucide-react";
import {
  saveExerciseProgress,
  getExerciseProgress,
  isVideoSavedOffline,
  saveVideoForOffline,
  removeOfflineVideo,
  getCachedVideoBlobUrl,
  syncProgressWithServer,
  ExerciseStatus,
  STATUS_ARABIC_MAP,
} from "../lib/offline-storage";

interface ExerciseVideoPlayerProps {
  exerciseId: string | number;
  exerciseName: string;
  category: "speech" | "psychology" | "nursing" | string;
  videoUrl: string;
  title?: string;
  onFinish?: () => void;
  isFinished?: boolean;
}

export const ExerciseVideoPlayer: React.FC<ExerciseVideoPlayerProps> = ({
  exerciseId,
  exerciseName,
  category,
  videoUrl,
  title,
  onFinish,
  isFinished = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const compositeKey = `${category}_${exerciseId}`;

  // Offline & Caching States
  const [isSavedOffline, setIsSavedOffline] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [activeVideoSrc, setActiveVideoSrc] = useState<string>(videoUrl);

  // Playback & Progress States
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [exerciseStatus, setExerciseStatus] = useState<ExerciseStatus>("not_started");
  const [resumedFromTime, setResumedFromTime] = useState<number | null>(null);

  // Check offline status and load saved state from IndexedDB
  const checkSavedState = useCallback(async () => {
    const saved = await isVideoSavedOffline(videoUrl);
    setIsSavedOffline(saved);

    // If offline and saved, load blob URL to play completely offline without network
    if (saved && (!navigator.onLine || !activeVideoSrc)) {
      const blobUrl = await getCachedVideoBlobUrl(videoUrl);
      if (blobUrl) {
        setActiveVideoSrc(blobUrl);
      }
    }
  }, [videoUrl, activeVideoSrc]);

  // Load progress position from IndexedDB on mount
  useEffect(() => {
    let isMounted = true;

    async function loadProgress() {
      await checkSavedState();
      const progress = await getExerciseProgress(compositeKey);
      if (progress && isMounted) {
        setExerciseStatus(progress.status);
        if (
          progress.currentTime > 0 &&
          (!progress.duration || progress.currentTime < progress.duration - 2)
        ) {
          setCurrentTime(progress.currentTime);
          setResumedFromTime(progress.currentTime);
          if (videoRef.current) {
            videoRef.current.currentTime = progress.currentTime;
          }
        }
      }
    }

    loadProgress();
    return () => {
      isMounted = false;
    };
  }, [compositeKey, checkSavedState]);

  // Handle Online / Offline events and automatic synchronization
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      setIsSyncing(true);
      setSyncMessage("جارٍ مزامنة التقدم...");
      try {
        const { syncedCount } = await syncProgressWithServer();
        if (syncedCount > 0) {
          setSyncMessage("تمت مزامنة تقدم التمرين مع الحساب ✅");
        } else {
          setSyncMessage(null);
        }
      } catch (err) {
        console.error("Sync error:", err);
        setSyncMessage(null);
      } finally {
        setIsSyncing(false);
        setTimeout(() => setSyncMessage(null), 3500);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      checkSavedState();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [checkSavedState]);

  // Save for offline action
  const handleSaveOffline = async () => {
    if (isSavedOffline) {
      // Remove offline download
      setIsSaving(true);
      try {
        await removeOfflineVideo(videoUrl);
        setIsSavedOffline(false);
        setActiveVideoSrc(videoUrl);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSaving(false);
      }
      return;
    }

    setIsSaving(true);
    try {
      await saveVideoForOffline(videoUrl, {
        exerciseId,
        exerciseName,
        category,
      });
      setIsSavedOffline(true);
      // Verify cached blob
      const blobUrl = await getCachedVideoBlobUrl(videoUrl);
      if (blobUrl) {
        setActiveVideoSrc(blobUrl);
      }
    } catch (err) {
      console.error("Error saving for offline:", err);
    } finally {
      setIsSaving(false);
    }
  };

  // Video Time Update: automatically save progress in IndexedDB
  const lastSavedTimeRef = useRef<number>(0);
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const now = videoRef.current.currentTime;
    setCurrentTime(now);

    // Throttle IndexedDB saves to every 1.5 seconds
    if (Math.abs(now - lastSavedTimeRef.current) >= 1.5) {
      lastSavedTimeRef.current = now;
      const newStatus: ExerciseStatus =
        now > 1 && (!duration || now < duration - 2) ? "in_progress" : exerciseStatus;

      setExerciseStatus(newStatus);
      saveExerciseProgress({
        id: compositeKey,
        exerciseId,
        exerciseName,
        category,
        videoUrl,
        currentTime: now,
        duration: videoRef.current.duration || duration,
        status: newStatus,
      });
    }
  };

  // Handle Play start
  const handlePlay = () => {
    setIsPlaying(true);
    if (exerciseStatus === "not_started") {
      setExerciseStatus("started");
      saveExerciseProgress({
        id: compositeKey,
        exerciseId,
        exerciseName,
        category,
        videoUrl,
        currentTime: videoRef.current?.currentTime || 0,
        duration: videoRef.current?.duration || duration,
        status: "started",
      });
    }
  };

  // Handle Video Ended
  const handleEnded = () => {
    setIsPlaying(false);
    setExerciseStatus("completed");
    saveExerciseProgress({
      id: compositeKey,
      exerciseId,
      exerciseName,
      category,
      videoUrl,
      currentTime: duration,
      duration,
      status: "completed",
    });
    if (onFinish) {
      onFinish();
    }
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs)) return "00:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full space-y-3 font-sans" dir="rtl">
      {/* Top Status & Sync Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        {/* Left: Offline / Online badge */}
        <div className="flex items-center gap-2">
          {isSavedOffline ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 shadow-xs">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
              <span>متاح دون اتصال</span>
            </span>
          ) : !isOnline ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
              <WifiOff className="h-3.5 w-3.5 text-amber-600" />
              <span>وضع غير متصل</span>
            </span>
          ) : null}

          {/* Exercise Status Badge */}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
            <span className="text-[11px] text-slate-500">حالة التمرين:</span>
            <span
              className={
                isFinished || exerciseStatus === "completed"
                  ? "text-emerald-700 font-extrabold"
                  : exerciseStatus === "in_progress"
                    ? "text-sky-700 font-extrabold"
                    : "text-slate-800"
              }
            >
              {isFinished || exerciseStatus === "completed"
                ? "مكتمل ✅"
                : STATUS_ARABIC_MAP[exerciseStatus]}
            </span>
          </span>
        </div>

        {/* Right: Sync Status / Download Button */}
        <div className="flex items-center gap-2">
          {syncMessage ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold border border-sky-200 animate-pulse">
              <RefreshCw className="h-3 w-3 animate-spin text-sky-600" />
              <span>{syncMessage}</span>
            </span>
          ) : isSyncing ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold">
              <RefreshCw className="h-3 w-3 animate-spin text-sky-600" />
              <span>جارٍ مزامنة التقدم...</span>
            </span>
          ) : null}

          {/* Button: «حفظ للاستخدام دون اتصال» */}
          <button
            type="button"
            onClick={handleSaveOffline}
            disabled={isSaving}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer border ${
              isSavedOffline
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-xs"
            }`}
            title={isSavedOffline ? "محفوظ محلياً (انقر للإلغاء)" : "حفظ للاستخدام دون اتصال"}
          >
            {isSaving ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-500" />
                <span>جارٍ المعالجة...</span>
              </>
            ) : isSavedOffline ? (
              <>
                <HardDrive className="h-3.5 w-3.5 text-emerald-600" />
                <span>محفوظ للاستخدام دون اتصال</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>حفظ للاستخدام دون اتصال</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Video Container */}
      <div className="relative w-full aspect-video rounded-2xl bg-black border border-white/20 overflow-hidden shadow-md group">
        <video
          ref={videoRef}
          src={activeVideoSrc}
          className="w-full h-full object-contain"
          playsInline
          onPlay={handlePlay}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={() => {
            if (videoRef.current) {
              setDuration(videoRef.current.duration);
              if (resumedFromTime && resumedFromTime > 0) {
                videoRef.current.currentTime = resumedFromTime;
              }
            }
          }}
          onEnded={handleEnded}
        />

        {/* Resumed Position Notification Banner */}
        {resumedFromTime && resumedFromTime > 0 && currentTime <= resumedFromTime + 3 && (
          <div className="absolute top-3 right-3 left-3 flex items-center justify-between bg-black/75 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1.5 rounded-xl border border-white/10 animate-fade-in">
            <span className="flex items-center gap-1.5">
              <span>⏱️</span>
              <span>تم استئناف التمرين من آخر موضع توقف ({formatTime(resumedFromTime)})</span>
            </span>
            <button
              type="button"
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  setResumedFromTime(null);
                }
              }}
              className="text-yellow-300 hover:text-yellow-200 underline cursor-pointer text-[10px]"
            >
              البدء من الأول
            </button>
          </div>
        )}

        {/* Big Center Play Overlay Button if not playing */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-2xs transition-opacity">
            <button
              type="button"
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.play();
                }
              }}
              className="w-16 h-16 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-2xl transition-transform hover:scale-110 active:scale-95 cursor-pointer"
              title="تشغيل التمرين"
            >
              <Play className="h-7 w-7 fill-slate-900 ml-0.5" />
            </button>
          </div>
        )}

        {/* Bottom Control Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 flex items-center justify-between text-white text-xs opacity-90 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (videoRef.current) {
                  if (isPlaying) videoRef.current.pause();
                  else videoRef.current.play();
                }
              }}
              className="p-1 rounded-lg hover:bg-white/20 transition cursor-pointer text-white"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
            </button>

            <button
              type="button"
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.currentTime = 0;
                  videoRef.current.play();
                }
              }}
              className="p-1 rounded-lg hover:bg-white/20 transition cursor-pointer text-white/80 hover:text-white"
              title="إعادة التشغيل من البداية"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <span className="text-[11px] font-mono text-slate-300">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
            {isSavedOffline && (
              <span className="text-emerald-400 flex items-center gap-1">
                <span>●</span>
                <span>نسخة محلية</span>
              </span>
            )}
            <span>{title || exerciseName}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
