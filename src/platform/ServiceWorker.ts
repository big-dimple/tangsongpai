/** Register the lightweight asset Service Worker in real browser environments. */
export function registerAssetServiceWorker(): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (!('serviceWorker' in navigator)) return;
  if (import.meta.env.MODE === 'e2e' || import.meta.env.MODE === 'test') return;
  try {
    const query = new URLSearchParams(window.location.search);
    if (query.has('nosw') || query.get('harness') === '1') return;
    if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return;
    }
    const base = import.meta.env.BASE_URL || './';
    const swUrl = new URL('sw.js', new URL(base, window.location.href)).href;
    const start = () => {
      void navigator.serviceWorker.register(swUrl).catch(() => {
        /* SW registration is an enhancement and must never block gameplay. */
      });
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, {once: true});
  } catch {
    /* Ignore invalid URL or restricted origin errors. */
  }
}
