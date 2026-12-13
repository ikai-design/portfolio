/**
 * Route View Transitions are on for Chromium and Firefox only. WebKit (Safari,
 * and every browser on iOS) misplaces the new page snapshot when returning to
 * Home, so it gets the CSS .pageEnter entrance instead.
 */
function detect(): boolean {
  if (typeof document === 'undefined' || !('startViewTransition' in document)) return false;
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isSafari = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);
  return !isIOS && !isSafari;
}

export const VIEW_TRANSITIONS = detect();
