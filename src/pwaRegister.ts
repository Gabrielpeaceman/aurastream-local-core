// src/pwaRegister.ts

export function registerServiceWorker() {
  // Check if the current browser framework natively supports background worker layers
  if ('serviceWorker' in navigator && !import.meta.env.DEV) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' })
        .then((registration) => {
          console.log('[AuraStream PWA] Service Worker registered successfully with scope:', registration.scope);
        })
        .catch((error) => {
          console.error('[AuraStream PWA] Service Worker registration sequence failed:', error);
        });
    });
  }
}
