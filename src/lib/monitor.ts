const DEFAULT_MONITOR_URL =
  'https://ais-pre-f2nkxh4jwzzwsvw3iinwko-159566478505.europe-west3.run.app';
const SERVICE_ID = 'drivedeck';
const SESSION_STORAGE_KEY = 'drivedeck_monitor_hit_sent';

function getMonitorBaseUrl(): string {
  try {
    const envUrl = (import.meta as any).env?.VITE_MONITOR_URL;
    const raw =
      typeof envUrl === 'string' && envUrl.trim().length > 0
        ? envUrl.trim()
        : DEFAULT_MONITOR_URL;
    return raw.replace(/\/api\/(hit|report)\/?$/, '').replace(/\/+$/, '');
  } catch {
    return DEFAULT_MONITOR_URL;
  }
}

export function sendMonitorHit(): void {
  try {
    if (typeof window === 'undefined') return;

    try {
      if (window.sessionStorage.getItem(SESSION_STORAGE_KEY)) {
        return;
      }
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, '1');
    } catch {
      // sessionStorage may be unavailable in restricted contexts; proceed silently
    }

    const endpoint = `${getMonitorBaseUrl()}/api/hit`;
    const payload = JSON.stringify({ id: SERVICE_ID, event: 'hit' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      const queued = navigator.sendBeacon(endpoint, payload);
      if (queued) return;
    }

    if (typeof fetch === 'function') {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Telemetry errors must never surface or block the UI
  }
}
