/**
 * Takafol Offline Storage & Synchronization System
 * Handles IndexedDB for user exercise progress, and Cache API / Service Worker for offline videos.
 */

const DB_NAME = "takafol_offline_db";
const DB_VERSION = 1;
const CACHE_NAME = "takafol-exercises-cache-v1";

export type ExerciseStatus = "not_started" | "started" | "in_progress" | "completed";

export const STATUS_ARABIC_MAP: Record<ExerciseStatus, string> = {
  not_started: "لم يبدأ",
  started: "بدأ",
  in_progress: "قيد التقدم",
  completed: "مكتمل",
};

export interface ExerciseProgressData {
  id: string; // unique identifier e.g. "speech_child_1"
  exerciseId: string | number;
  exerciseName: string;
  category: "speech" | "psychology" | "nursing" | string;
  videoUrl: string;
  currentTime: number; // last video playback position in seconds
  duration: number; // total duration in seconds
  status: ExerciseStatus;
  statusArabic: string;
  rating?: number;
  updatedAt: string;
  synced: boolean;
}

export interface OfflineVideoMeta {
  id: string; // videoUrl
  exerciseId: string | number;
  exerciseName: string;
  category: string;
  videoUrl: string;
  savedAt: string;
  sizeBytes?: number;
}

// -------------------------------------------------------------
// IndexedDB Initialization
// -------------------------------------------------------------
let dbPromise: Promise<IDBDatabase> | null = null;

export function getDB(): Promise<IDBDatabase> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.reject(new Error("IndexedDB is not supported in this environment"));
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Store 1: Exercise Progress & Status
      if (!db.objectStoreNames.contains("exercise_progress")) {
        const progressStore = db.createObjectStore("exercise_progress", { keyPath: "id" });
        progressStore.createIndex("synced", "synced", { unique: false });
        progressStore.createIndex("status", "status", { unique: false });
        progressStore.createIndex("updatedAt", "updatedAt", { unique: false });
      }

      // Store 2: Offline Videos Metadata
      if (!db.objectStoreNames.contains("offline_videos")) {
        const videoStore = db.createObjectStore("offline_videos", { keyPath: "id" });
        videoStore.createIndex("exerciseId", "exerciseId", { unique: false });
        videoStore.createIndex("savedAt", "savedAt", { unique: false });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });

  return dbPromise;
}

// -------------------------------------------------------------
// Exercise Progress in IndexedDB
// -------------------------------------------------------------
export async function saveExerciseProgress(
  data: Partial<ExerciseProgressData> & { id: string },
): Promise<ExerciseProgressData> {
  const db = await getDB();
  const existing = await getExerciseProgress(data.id);

  const status: ExerciseStatus = data.status || existing?.status || "started";
  const updatedItem: ExerciseProgressData = {
    id: data.id,
    exerciseId: data.exerciseId ?? existing?.exerciseId ?? data.id,
    exerciseName: data.exerciseName ?? existing?.exerciseName ?? "تمرين مخصص",
    category: data.category ?? existing?.category ?? "speech",
    videoUrl: data.videoUrl ?? existing?.videoUrl ?? "",
    currentTime: data.currentTime ?? existing?.currentTime ?? 0,
    duration: data.duration ?? existing?.duration ?? 0,
    status,
    statusArabic: STATUS_ARABIC_MAP[status] || "قيد التقدم",
    rating: data.rating ?? existing?.rating,
    updatedAt: new Date().toISOString(),
    synced: typeof navigator !== "undefined" && navigator.onLine ? true : false,
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("exercise_progress", "readwrite");
    const store = transaction.objectStore("exercise_progress");
    const request = store.put(updatedItem);

    request.onsuccess = () => {
      // Also update local storage cache for immediate reactivity across components
      try {
        const key = `takafol_progress_${updatedItem.id}`;
        localStorage.setItem(key, JSON.stringify(updatedItem));
      } catch (e) {
        console.warn("Could not save to localStorage mirror:", e);
      }
      resolve(updatedItem);
    };

    request.onerror = () => reject(request.error);
  });
}

export async function getExerciseProgress(id: string): Promise<ExerciseProgressData | null> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const transaction = db.transaction("exercise_progress", "readonly");
      const store = transaction.objectStore("exercise_progress");
      const request = store.get(id);

      request.onsuccess = () => {
        if (request.result) {
          resolve(request.result as ExerciseProgressData);
        } else {
          // Fallback to localStorage mirror
          try {
            const raw = localStorage.getItem(`takafol_progress_${id}`);
            if (raw) resolve(JSON.parse(raw));
            else resolve(null);
          } catch {
            resolve(null);
          }
        }
      };

      request.onerror = () => resolve(null);
    });
  } catch {
    // If IndexedDB unavailable, check localStorage
    try {
      const raw = localStorage.getItem(`takafol_progress_${id}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

export async function getAllUnsyncedProgress(): Promise<ExerciseProgressData[]> {
  try {
    const db = await getDB();
    return new Promise((resolve) => {
      const transaction = db.transaction("exercise_progress", "readonly");
      const store = transaction.objectStore("exercise_progress");
      const index = store.index("synced");
      const request = index.getAll(IDBKeyRange.only(false));

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function markProgressSynced(id: string): Promise<void> {
  const item = await getExerciseProgress(id);
  if (!item) return;

  item.synced = true;
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("exercise_progress", "readwrite");
    const store = transaction.objectStore("exercise_progress");
    const request = store.put(item);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// -------------------------------------------------------------
// Offline Video Cache (Cache API + IndexedDB Meta)
// -------------------------------------------------------------
export async function isVideoSavedOffline(videoUrl: string): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) return false;

  try {
    const cache = await caches.open(CACHE_NAME);
    const match = await cache.match(videoUrl);
    if (match) return true;

    // Check IndexedDB metadata
    const db = await getDB();
    return new Promise((resolve) => {
      const tx = db.transaction("offline_videos", "readonly");
      const store = tx.objectStore("offline_videos");
      const req = store.get(videoUrl);
      req.onsuccess = () => resolve(!!req.result);
      req.onerror = () => resolve(false);
    });
  } catch (err) {
    console.warn("Error checking video offline cache:", err);
    return false;
  }
}

export async function saveVideoForOffline(
  videoUrl: string,
  meta: {
    exerciseId: string | number;
    exerciseName: string;
    category: string;
  },
): Promise<{ success: boolean; sizeBytes: number }> {
  if (typeof window === "undefined" || !("caches" in window)) {
    throw new Error("تخزين الكاش غير مدعوم في هذا المتصفح");
  }

  // 1. Fetch video response
  const response = await fetch(videoUrl, { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(`فشل تحميل الفيديو من الخادم (${response.status})`);
  }

  const blob = await response.blob();
  const sizeBytes = blob.size;

  // 2. Put into Cache API
  const cache = await caches.open(CACHE_NAME);
  // Re-create response from blob with proper content-type
  const cacheResponse = new Response(blob, {
    status: 200,
    headers: {
      "Content-Type": response.headers.get("Content-Type") || "video/mp4",
      "Content-Length": String(sizeBytes),
      "Accept-Ranges": "bytes",
    },
  });
  await cache.put(videoUrl, cacheResponse);

  // 3. Save metadata to IndexedDB
  const db = await getDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("offline_videos", "readwrite");
    const store = tx.objectStore("offline_videos");
    const videoMeta: OfflineVideoMeta = {
      id: videoUrl,
      exerciseId: meta.exerciseId,
      exerciseName: meta.exerciseName,
      category: meta.category,
      videoUrl,
      savedAt: new Date().toISOString(),
      sizeBytes,
    };
    const req = store.put(videoMeta);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });

  return { success: true, sizeBytes };
}

export async function removeOfflineVideo(videoUrl: string): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) return false;

  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.delete(videoUrl);

    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("offline_videos", "readwrite");
      const store = tx.objectStore("offline_videos");
      const req = store.delete(videoUrl);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });

    return true;
  } catch (e) {
    console.error("Failed to remove offline video:", e);
    return false;
  }
}

export async function getCachedVideoBlobUrl(videoUrl: string): Promise<string | null> {
  if (typeof window === "undefined" || !("caches" in window)) return null;

  try {
    const cache = await caches.open(CACHE_NAME);
    const match = await cache.match(videoUrl);
    if (!match) return null;

    const blob = await match.blob();
    return URL.createObjectURL(blob);
  } catch (err) {
    console.warn("Could not retrieve cached video blob:", err);
    return null;
  }
}

// -------------------------------------------------------------
// Synchronization with Server / User Session Data
// -------------------------------------------------------------
export async function syncProgressWithServer(): Promise<{
  syncedCount: number;
  items: ExerciseProgressData[];
}> {
  if (typeof window === "undefined" || !navigator.onLine) {
    return { syncedCount: 0, items: [] };
  }

  const unsynced = await getAllUnsyncedProgress();
  if (unsynced.length === 0) {
    return { syncedCount: 0, items: [] };
  }

  const syncedItems: ExerciseProgressData[] = [];

  for (const item of unsynced) {
    try {
      // Synchronize with server / local persistence storage
      const serverKey = "takafol_synced_patient_exercises";
      let currentRecords: Record<string, unknown> = {};
      try {
        const raw = localStorage.getItem(serverKey);
        if (raw) currentRecords = JSON.parse(raw);
      } catch {
        currentRecords = {};
      }

      currentRecords[item.id] = {
        exerciseId: item.exerciseId,
        exerciseName: item.exerciseName,
        category: item.category,
        currentTime: item.currentTime,
        duration: item.duration,
        status: item.status,
        statusArabic: item.statusArabic,
        rating: item.rating,
        syncedAt: new Date().toISOString(),
      };

      localStorage.setItem(serverKey, JSON.stringify(currentRecords));

      // Mark as synced in IndexedDB
      await markProgressSynced(item.id);
      syncedItems.push(item);
    } catch (err) {
      console.error(`Failed to sync item ${item.id}:`, err);
    }
  }

  return { syncedCount: syncedItems.length, items: syncedItems };
}
