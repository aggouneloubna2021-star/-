// Takafol Service Worker for Offline Exercises & Activities
const CACHE_NAME = "takafol-exercises-cache-v1";

// Install: immediately activate without pre-caching application code
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

// Activate: clean up any stale shell caches or previous broken caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        return Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
          }),
        );
      })
      .then(() => self.clients.claim()),
  );
});

// Fetch: STRICTLY specialized handling for exercise videos ONLY
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Never intercept non-GET requests
  if (event.request.method !== "GET") return;

  // Never intercept internal Vite / TanStack / Dev modules / Scripts / HTML
  if (
    url.pathname.startsWith("/@") ||
    url.pathname.includes("virtual:") ||
    url.pathname.includes("node_modules") ||
    url.pathname.startsWith("/src/") ||
    url.pathname.includes(".ts") ||
    url.pathname.includes(".tsx") ||
    url.search.includes("v=") ||
    url.pathname.includes("/video-call") ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  // ONLY handle offline exercise videos (/videos/*.mp4 or media requests)
  const isVideo =
    url.pathname.includes("/videos/") ||
    event.request.destination === "video" ||
    url.pathname.endsWith(".mp4");

  if (isVideo) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        // Check cache first
        const cachedResponse = await cache.match(event.request, { ignoreSearch: true });
        if (cachedResponse) {
          return cachedResponse;
        }

        // If not in cache, try network
        try {
          return await fetch(event.request);
        } catch (err) {
          // If offline and request failed, try fuzzy match in cache
          const matchAny = await cache.match(url.pathname, { ignoreSearch: true });
          if (matchAny) return matchAny;
          throw err;
        }
      }),
    );
    return;
  }

  // For all other requests, do NOT intercept — let the browser load them directly!
  return;
});

// Message listener for explicit caching/eviction of exercise videos
self.addEventListener("message", (event) => {
  if (!event.data) return;

  if (event.data.type === "CACHE_VIDEO_URL") {
    const videoUrl = event.data.url;
    caches.open(CACHE_NAME).then((cache) => {
      fetch(videoUrl)
        .then((res) => {
          if (res.ok) {
            cache.put(videoUrl, res);
            if (event.source) {
              event.source.postMessage({ type: "VIDEO_CACHED_SUCCESS", url: videoUrl });
            }
          }
        })
        .catch((err) => {
          if (event.source) {
            event.source.postMessage({
              type: "VIDEO_CACHED_ERROR",
              url: videoUrl,
              error: String(err),
            });
          }
        });
    });
  }

  if (event.data.type === "REMOVE_VIDEO_URL") {
    const videoUrl = event.data.url;
    caches.open(CACHE_NAME).then((cache) => {
      cache.delete(videoUrl);
      if (event.source) {
        event.source.postMessage({ type: "VIDEO_REMOVED_SUCCESS", url: videoUrl });
      }
    });
  }
});
