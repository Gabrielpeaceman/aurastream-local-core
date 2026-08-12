// src/pwaRegister.ts

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Points directly to the standalone worker asset in the public root folder
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('[AuraStream PWA] Service Worker registered with scope:', registration.scope);
        })
        .catch((error) => {
          console.error('[AuraStream PWA] Offline Service Worker failed to mount:', error);
        });
    });
  }
}
