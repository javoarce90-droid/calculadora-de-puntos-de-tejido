/**
 * Telemetry and Analytics module for Tejido del Alma.
 * Supports standard Google Analytics (GA4) if VITE_GA_MEASUREMENT_ID is provided.
 */

// Local persistence keys
const VISITS_KEY = 'teje_telemetry_visits';
const CALCS_KEY = 'teje_telemetry_calcs';
const CLICKS_KEY = 'teje_telemetry_clicks';

interface LocalTelemetry {
  visits: number;
  calculations: number;
  clicks: number;
  eventsLog: Array<{ timestamp: string; eventName: string; params?: any }>;
}

// Safely retrieve local telemetry stats
export function getLocalTelemetry(): LocalTelemetry {
  try {
    const visits = parseInt(localStorage.getItem(VISITS_KEY) || '0', 10);
    const calculations = parseInt(localStorage.getItem(CALCS_KEY) || '0', 10);
    const clicks = parseInt(localStorage.getItem(CLICKS_KEY) || '0', 10);
    const log = JSON.parse(localStorage.getItem('teje_telemetry_log') || '[]');
    return { visits, calculations, clicks, eventsLog: log };
  } catch (e) {
    return { visits: 0, calculations: 0, clicks: 0, eventsLog: [] };
  }
}

// Increment local telemetry visits
export function logNewVisit() {
  try {
    const current = parseInt(localStorage.getItem(VISITS_KEY) || '0', 10);
    localStorage.setItem(VISITS_KEY, (current + 1).toString());
    trackEvent('page_view_custom', { visitNum: current + 1 });
  } catch (e) {}
}

// Initialize GA4 lazily on client-side if configuration is input
export function initGoogleAnalytics() {
  const measurementId = (import.meta as any).env?.VITE_GA_MEASUREMENT_ID;
  if (!measurementId) {
    console.log('📊 Telemetría Local: GA4 no configurado (puedes definir VITE_GA_MEASUREMENT_ID en tu config para integrarlo real).');
    return;
  }

  // Double inclusion protection
  if (document.getElementById('google-analytics-script')) return;

  try {
    // 1. Inject the tracking script tag
    const script = document.createElement('script');
    script.id = 'google-analytics-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    // 2. Initialize the global dataLayer (snippet canónico de Google: se
    // empuja el objeto `arguments`, NO un array — gtag.js lo necesita así).
    (window as any).dataLayer = (window as any).dataLayer || [];
    function gtag() {
      (window as any).dataLayer.push(arguments);
    }
    (window as any).gtag = gtag;

    (gtag as any)('js', new Date());
    (gtag as any)('config', measurementId, {
      send_page_view: true,
      // debug_mode permite ver los hits al instante en GA → Admin → DebugView.
      debug_mode: true,
    });

    console.log(`📊 GA4 inicializado para el ID: ${measurementId}`);
  } catch (err) {
    console.error('Error inicializando Google Analytics:', err);
  }
}

/**
 * Log a tracking event both locally (for fast debugging) and to Google Analytics (if configured)
 */
export function trackEvent(eventName: string, params: Record<string, any> = {}) {
  // 1. Increment local event metric
  try {
    const currentClicks = parseInt(localStorage.getItem(CLICKS_KEY) || '0', 10);
    localStorage.setItem(CLICKS_KEY, (currentClicks + 1).toString());

    if (eventName === 'calcular_puntos' || eventName === 'proyecto_guardado') {
      const currentCalcs = parseInt(localStorage.getItem(CALCS_KEY) || '0', 10);
      localStorage.setItem(CALCS_KEY, (currentCalcs + 1).toString());
    }

    // Capture logs locally (maximum 25 items for memory safety)
    const log = JSON.parse(localStorage.getItem('teje_telemetry_log') || '[]');
    const newEntry = {
      timestamp: new Date().toLocaleTimeString(),
      eventName,
      params,
    };
    const updatedLog = [newEntry, ...log].slice(0, 25);
    localStorage.setItem('teje_telemetry_log', JSON.stringify(updatedLog));
  } catch (e) {}

  // 2. Forward to real GA4 if loaded
  try {
    if ((window as any).gtag) {
      (window as any).gtag('event', eventName, params);
    }
  } catch (e) {}
}
