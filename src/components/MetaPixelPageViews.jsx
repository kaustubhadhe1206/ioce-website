import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../lib/metaPixel.js';

/**
 * This is a single-page app, so the browser only "loads a page" once.
 * Report a PageView to the Meta Pixel on every route change instead.
 * Keyed on pathname only, so in-page anchors (#book-consultation) and
 * history-state changes don't count as new pages. The ref also absorbs
 * React Strict Mode's double effect run in development.
 */
export default function MetaPixelPageViews() {
  const { pathname } = useLocation();
  const lastTrackedRef = useRef(null);

  useEffect(() => {
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;
    trackPageView();
  }, [pathname]);

  return null;
}
