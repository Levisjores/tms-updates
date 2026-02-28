// Préload exécuté avant les scripts du renderer.
// Il stubbe l'API `navigator.serviceWorker` pour empêcher l'enregistrement
// des service workers dans l'environnement Electron (file://), ce qui
// évite les erreurs de fetch liées à Workbox.
try {
  if (typeof navigator !== 'undefined') {
    // Fournir des méthodes no-op/retournant des valeurs sûres
    const sw = {
      register: () => Promise.reject(new Error('ServiceWorker disabled in Electron')),
      getRegistrations: () => Promise.resolve([]),
      getRegistration: () => Promise.resolve(undefined),
      controller: undefined,
      addEventListener: () => {},
      removeEventListener: () => {}
    };

    try {
      Object.defineProperty(navigator, 'serviceWorker', {
        value: sw,
        configurable: true,
        enumerable: true
      });
    } catch (e) {
      // Fallback: attempt to assign directly (may fail in some contexts)
      try {
        navigator.serviceWorker = sw;
      } catch (err) {
        // ignore
      }
    }
  }
} catch (e) {
  // nothing
}

// Défensive: si du code inline appelle `dragEvent` (ex: attribut HTML ondrop="dragEvent"),
// définir un fallback global no-op pour éviter les ReferenceError lors de l'exécution
try {
  if (typeof globalThis !== 'undefined' && typeof globalThis.dragEvent === 'undefined') {
    globalThis.dragEvent = function () {
      // no-op fallback pour handlers HTML inline incorrects
      return false;
    };
  }
} catch (e) {
  // ignore
}
