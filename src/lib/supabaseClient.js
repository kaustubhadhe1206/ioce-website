import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Public folder the videos are served from, e.g. a Cloudflare R2 bucket's
// public URL (https://pub-xxxx.r2.dev). When set it takes priority over
// Supabase Storage, which was dropped after its free egress quota ran out.
const videoBaseUrl = (import.meta.env.VITE_VIDEO_BASE_URL || '').replace(/\/+$/, '');

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null;

const BUCKET = 'videos';

/**
 * Resolves a video filename (see lib/videoAssets.js) to a URL.
 * Uses VITE_VIDEO_BASE_URL when set, otherwise the Supabase `videos`
 * bucket. Returns null (rendered as a poster-only section) when neither
 * is configured.
 */
export function getVideoUrl(filename) {
  if (videoBaseUrl) return `${videoBaseUrl}/${encodeURIComponent(filename)}`;
  if (!isSupabaseConfigured) return null;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename);
  return data?.publicUrl ?? null;
}
