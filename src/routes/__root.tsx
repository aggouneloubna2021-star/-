import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { LOCAL_SPECIALISTS } from "./search";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "تكفل — منصة الرعاية المتكاملة" },
      {
        name: "description",
        content:
          "منصة تكفل تربط بين المختصين الأرطوفونيين والنفسانيين ومقدمي الرعاية والمرضى — حجز مواعيد، جلسات عن بعد، وخدمات منزلية.",
      },
      { property: "og:title", content: "تكفل — رعاية أسهل وأقرب" },
      {
        property: "og:description",
        content: "منصة رقمية للرعاية الأرطوفونية والنفسية والتمريض المنزلي.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "theme-color", content: "#0284C7" },
    ],
    links: [
      {
        rel: "manifest",
        href: "/manifest.json",
      },
      {
        rel: "apple-touch-icon",
        href: "/apple-touch-icon.png",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&family=Cairo:wght@400;600;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    // Register Service Worker for offline exercises & clean up any stale shell caches
    if (typeof window !== "undefined") {
      if ("caches" in window) {
        caches.delete("takafol-shell-cache-v1").catch(() => {});
      }

      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            // Check for updates to immediately apply fixed service worker
            reg.update().catch(() => {});
          })
          .catch((err) => {
            console.warn("[SW] Registration error:", err);
          });
      }
    }

    try {
      if (!localStorage.getItem("specialists")) {
        const specs = LOCAL_SPECIALISTS.map((s) => ({
          id: s.id,
          name: s.name,
        }));
        localStorage.setItem("specialists", JSON.stringify(specs));
      }

      // Clear old bookings/requests to reset test data as requested by the user
      if (!localStorage.getItem("has_reset_test_requests_v3")) {
        localStorage.removeItem("takafol_requests");
        localStorage.removeItem("allBookings");
        localStorage.removeItem("pendingBookings");
        localStorage.removeItem("activeNursingRequest");
        localStorage.removeItem("patientNotifications");
        localStorage.setItem("has_reset_test_requests_v3", "true");
      }
    } catch (e) {
      console.error("Failed to initialize or reset localStorage", e);
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
