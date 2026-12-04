import { track } from '@vercel/analytics';

export type ConsentLevel = 'all' | 'essential' | null;

const CONSENT_KEY = 'incubr_cookie_consent';

export function getConsent(): ConsentLevel {
  try {
    const val = localStorage.getItem(CONSENT_KEY);
    if (val === 'all' || val === 'essential') return val;
    return null;
  } catch {
    return null;
  }
}

export function saveConsent(level: Exclude<ConsentLevel, null>): void {
  try {
    localStorage.setItem(CONSENT_KEY, level);
  } catch {
    // Ignore storage restriction errors
  }
}

export function trackEvent(
  name: string,
  props?: Record<string, string | number | boolean>
): void {
  const consent = getConsent();
  if (consent === 'essential') return;
  try {
    track(name, props);
  } catch {
    // Graceful no-op in local/dev environments
  }
}
