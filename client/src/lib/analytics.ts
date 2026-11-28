export type AnalyticsConsent = "granted" | "denied";

type TrackValue = string | number | boolean;
type ClarityFunction = ((...args: unknown[]) => void) & { q?: unknown[][] };

const CONSENT_STORAGE_KEY = "nafas-analytics-consent";
const CONSENT_EVENT = "nafas-analytics-consent-changed";
const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? "").trim();
const CLARITY_PROJECT_ID = (import.meta.env.VITE_CLARITY_PROJECT_ID ?? "").trim();

declare global {
  interface Window {
    __NAFAS_ANALYTICS__?: {
      googleAnalytics?: string;
      clarity?: string;
    };
    dataLayer?: unknown[][];
    gtag?: (...args: unknown[]) => void;
    clarity?: ClarityFunction;
  }
}

let analyticsInitialized = false;
const runtimeAnalyticsConfig = typeof window !== "undefined" ? window.__NAFAS_ANALYTICS__ : undefined;
const resolvedGoogleAnalyticsId = (GA_MEASUREMENT_ID || runtimeAnalyticsConfig?.googleAnalytics || "").trim();
const resolvedClarityProjectId = (CLARITY_PROJECT_ID || runtimeAnalyticsConfig?.clarity || "").trim();

export const analyticsConfig = {
  googleAnalytics: resolvedGoogleAnalyticsId,
  clarity: resolvedClarityProjectId,
};

export function hasAnalyticsConfig() {
  return Boolean(resolvedGoogleAnalyticsId || resolvedClarityProjectId);
}

export function getAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === "undefined") return null;

  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function addScript(id: string, src: string) {
  if (document.getElementById(id)) return;

  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function initGoogleAnalytics() {
  if (!resolvedGoogleAnalyticsId) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", resolvedGoogleAnalyticsId, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  addScript("nafas-ga4-script", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(resolvedGoogleAnalyticsId)}`);
}

function initMicrosoftClarity() {
  if (!resolvedClarityProjectId) return;

  const clarity: ClarityFunction = ((...args: unknown[]) => {
    clarity.q = clarity.q || [];
    clarity.q.push(args);
  }) as ClarityFunction;

  window.clarity = window.clarity || clarity;
  addScript("nafas-clarity-script", `https://www.clarity.ms/tag/${encodeURIComponent(resolvedClarityProjectId)}`);
}

export function initAnalytics() {
  if (analyticsInitialized || !hasAnalyticsConfig() || getAnalyticsConsent() !== "granted") {
    return analyticsInitialized;
  }

  initGoogleAnalytics();
  initMicrosoftClarity();
  analyticsInitialized = true;
  trackPageView();
  return true;
}

export function setAnalyticsConsent(consent: AnalyticsConsent) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, consent);
  } catch {
    // Continue without persistence when storage is blocked by the browser.
  }

  if (consent === "granted") initAnalytics();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
}

export function trackPageView(path = window.location.pathname) {
  if (!analyticsInitialized || typeof window.gtag !== "function") return;

  window.gtag("event", "page_view", {
    page_path: path,
    page_title: document.title,
  });
}

export function trackEvent(eventName: string, parameters: Record<string, TrackValue> = {}) {
  if (!analyticsInitialized || typeof window.gtag !== "function") return;

  window.gtag("event", eventName, parameters);
}

export function trackClarityEvent(eventName: string) {
  if (!analyticsInitialized || typeof window.clarity !== "function") return;

  window.clarity("event", eventName);
}

export function trackInteraction(eventName: string, parameters: Record<string, TrackValue> = {}) {
  trackEvent(eventName, parameters);
  trackClarityEvent(eventName);
}
