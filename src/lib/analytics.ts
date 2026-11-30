import { BOOKING_URL } from "@/lib/constants";

type AnalyticsProps = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: Record<string, unknown>) => void;
    };
  }
}

export function track(event: string, data?: AnalyticsProps) {
  const payload = data
    ? Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined))
    : undefined;
  try {
    if (typeof window !== "undefined" && window.umami?.track) {
      window.umami.track(event, payload);
    }
  } catch (err) {
    console.error("analytics track failed", event, err);
  }
}

function loadUmamiScript() {
  const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined;
  if (!websiteId || typeof document === "undefined") return;
  if (document.querySelector('script[data-website-id]')) return;

  const script = document.createElement("script");
  script.defer = true;
  script.src = (import.meta.env.VITE_UMAMI_SRC as string) || "https://cloud.umami.is/script.js";
  script.setAttribute("data-website-id", websiteId);
  document.head.appendChild(script);
}

function bindBookingClicks() {
  if (typeof document === "undefined") return;
  if (window.__tycodesBookingAnalyticsBound) return;
  window.__tycodesBookingAnalyticsBound = true;

  document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    const el = target?.closest?.("[data-analytics-id]") as HTMLElement | null;
    if (!el) return;
    const id = el.getAttribute("data-analytics-id") || "";
    const href = (el as HTMLAnchorElement).getAttribute("href") || "";
    if (href === BOOKING_URL || href.includes("calendar.app.google")) {
      track("booking_link_click", { id });
    }
  });
}

declare global {
  interface Window {
    __tycodesBookingAnalyticsBound?: boolean;
  }
}

export function initAnalytics() {
  loadUmamiScript();
  bindBookingClicks();
}
