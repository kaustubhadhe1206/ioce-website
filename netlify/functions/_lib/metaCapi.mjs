import crypto from 'node:crypto';
import { getMetaConfig } from './config.mjs';

/**
 * Meta Conversions API (CAPI): sends completed bookings to Meta from the
 * server. It covers visitors whose browser or iPhone blocks the pixel.
 * Each event carries the same event_id as the browser pixel's copy
 * (src/lib/metaPixel.js), so Meta merges the two and counts the booking once.
 *
 * Personal details are SHA-256 hashed before they leave the server, as Meta
 * requires. Meta uses them only to match the booking to an ad viewer.
 */

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

function hashed(value) {
  const normalized = (value || '').toString().trim().toLowerCase();
  return normalized ? [sha256(normalized)] : undefined;
}

// Meta wants phone numbers as digits with the country code. The form
// doesn't ask for a country code, and most visitors are in India, so a bare
// 10-digit number gets +91 unless another country was entered.
function normalizePhone(mobile, country) {
  let digits = (mobile || '').replace(/\D/g, '').replace(/^0+/, '');
  const isIndia = !country || /^(india|in|bharat)$/i.test(country.trim());
  if (digits.length === 10 && isIndia) digits = `91${digits}`;
  return digits || undefined;
}

function countryCode(country) {
  if (!country || /^(india|in|bharat)$/i.test(country.trim())) return 'in';
  const trimmed = country.trim().toLowerCase();
  return /^[a-z]{2}$/.test(trimmed) ? trimmed : undefined;
}

function readCookie(cookieHeader, name) {
  const match = (cookieHeader || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

function buildUserData(lead = {}, headers = {}) {
  const [firstName, ...rest] = (lead.fullName || '').trim().split(/\s+/);
  const phone = normalizePhone(lead.mobile, lead.country);
  const cookie = headers.cookie;

  const userData = {
    em: hashed(lead.email),
    ph: phone ? [sha256(phone)] : undefined,
    fn: hashed(firstName),
    ln: hashed(rest.join(' ')),
    ct: hashed((lead.city || '').replace(/\s+/g, '')),
    country: hashed(countryCode(lead.country)),
    // Not hashed, per Meta's spec.
    client_ip_address:
      headers['x-nf-client-connection-ip'] || (headers['x-forwarded-for'] || '').split(',')[0].trim() || undefined,
    client_user_agent: headers['user-agent'],
    // Cookies the pixel sets in the browser: _fbp identifies the browser,
    // _fbc the ad click (fbclid). Same-origin fetches send them along.
    fbp: readCookie(cookie, '_fbp'),
    fbc: readCookie(cookie, '_fbc'),
  };

  return Object.fromEntries(Object.entries(userData).filter(([, v]) => v !== undefined && v !== ''));
}

/**
 * @param {object} opts
 * @param {Array<{name: string, id: string, customData?: object}>} opts.events
 * @param {object} opts.lead     the booking form values
 * @param {object} opts.request  the Netlify function `event` (for IP, user agent, cookies)
 */
export async function sendMetaConversions({ events, lead, request }) {
  const { configured, pixelId, accessToken, testEventCode, apiVersion } = getMetaConfig();
  if (!configured) return { sent: false, reason: 'not_configured' };

  const baseId = events.find((e) => e.id)?.id;
  if (!baseId) return { sent: false, reason: 'missing_event_id' };

  const headers = request?.headers || {};
  const userData = buildUserData(lead, headers);
  const eventSourceUrl = headers.referer || process.env.URL;
  const eventTime = Math.floor(Date.now() / 1000);

  const body = {
    data: events.map(({ name, id, customData }) => ({
      event_name: name,
      event_time: eventTime,
      event_id: id,
      action_source: 'website',
      event_source_url: eventSourceUrl,
      user_data: userData,
      custom_data: customData,
    })),
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  const res = await fetch(
    `https://graph.facebook.com/${apiVersion}/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );

  const result = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('Meta CAPI error:', result?.error?.message || res.status);
    return { sent: false, reason: result?.error?.message || `http_${res.status}` };
  }
  return { sent: true, eventsReceived: result.events_received };
}
