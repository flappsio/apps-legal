declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

type EventParams = Record<string, string | number | boolean | undefined>;

/**
 * Privacy-safe GA4 event helper. Never pass PII (emails, user text, filenames).
 */
export function trackEvent(eventName: string, params: EventParams = {}): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  try {
    window.gtag("event", eventName, {
      page_path: window.location.pathname,
      ...params,
    });
  } catch {
    // Analytics must never break user interactions.
  }
}
