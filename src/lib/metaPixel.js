/**
 * Meta (Facebook/Instagram) Pixel — browser-side ad conversion tracking.
 *
 * Does nothing at all unless VITE_META_PIXEL_ID is set, so local dev and
 * deploys without the ID never load Meta's script.
 *
 * Events sent:
 *  - PageView                  every route change (see MetaPixelPageViews)
 *  - ConsultationFormSubmitted custom; visitor submitted the booking form
 *  - Schedule                  visitor picked a slot in Calendly
 *  - Lead                      booking completed (thank-you page reached)
 *  - Purchase                  the paid 45-min plan was paid for
 *
 * Lead and Purchase are also sent from the server through the Conversions
 * API (netlify/functions/_lib/metaCapi.mjs) with the same event ID, so Meta
 * counts each booking once even when both copies arrive.
 */

const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID;

let initialized = false;

function init() {
  if (initialized) return true;
  if (!PIXEL_ID || typeof window === 'undefined') return false;

  // Meta's standard base code: queues calls on window.fbq until
  // fbevents.js has loaded, then replays them.
  /* eslint-disable */
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */

  window.fbq('init', PIXEL_ID);
  initialized = true;
  return true;
}

export function isMetaPixelEnabled() {
  return Boolean(PIXEL_ID);
}

/** A unique ID shared by the pixel event and its Conversions API copy. */
export function newMetaEventId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function trackPageView() {
  if (!init()) return;
  window.fbq('track', 'PageView');
}

/** Standard Meta event (Lead, Schedule, Purchase, ...). */
export function trackMetaEvent(eventName, params = {}, eventId) {
  if (!init()) return;
  window.fbq('track', eventName, params, eventId ? { eventID: eventId } : undefined);
}

/** Custom (non-standard) event, for audiences and funnel reports. */
export function trackMetaCustomEvent(eventName, params = {}) {
  if (!init()) return;
  window.fbq('trackCustom', eventName, params);
}
