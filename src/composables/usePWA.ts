import { ref, onMounted } from 'vue';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Variable globale pour stocker le prompt avant que les composants soient montés
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;

// Récupérer le prompt si il a été capturé avant le montage
if (typeof window !== 'undefined' && (window as any).__pwaInstallPrompt) {
  globalDeferredPrompt = (window as any).__pwaInstallPrompt;
}

// Écouter l'événement beforeinstallprompt au niveau global (avant le montage des composants)
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    (window as any).__pwaInstallPrompt = e;
    console.log('📱 PWA: Installation disponible (capturé globalement)');
  }, { once: false });
}

export function usePWA() {
  const canInstall = ref(false);
  const isInstalled = ref(false);
  const updateAvailable = ref(false);
  const deferredPrompt = ref<BeforeInstallPromptEvent | null>(globalDeferredPrompt);

  // Initialiser canInstall si le prompt est déjà disponible
  if (globalDeferredPrompt) {
    canInstall.value = true;
  }

  // Détecter si l'app est déjà installée
  const checkIfInstalled = () => {
    // Vérifier si on est en mode standalone (installé)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    // Ou si on est dans une PWA iOS
    const isIOSPWA = (window.navigator as any).standalone === true;

    isInstalled.value = isStandalone || isIOSPWA;
  };

  // Écouter l'événement beforeinstallprompt
  const listenForInstallPrompt = () => {
    // Si le prompt global existe déjà, l'utiliser
    if (globalDeferredPrompt && !deferredPrompt.value) {
      deferredPrompt.value = globalDeferredPrompt;
      canInstall.value = true;
    }

    // Écouter l'événement beforeinstallprompt (ne se déclenche qu'une fois)
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      globalDeferredPrompt = e as BeforeInstallPromptEvent;
      deferredPrompt.value = e as BeforeInstallPromptEvent;
      canInstall.value = true;

      console.log('📱 PWA: Installation disponible via beforeinstallprompt');
    }, { once: false });

    // Détecter si l'app est déjà installée
    window.addEventListener('appinstalled', () => {
      console.log('✅ PWA: Application installée');
      isInstalled.value = true;
      canInstall.value = false;
      deferredPrompt.value = null;
      globalDeferredPrompt = null;
    });
  };

  // Installer l'application
  const installPWA = async () => {
    // Utiliser le prompt global si disponible
    const promptToUse = deferredPrompt.value || globalDeferredPrompt || (window as any).__pwaInstallPrompt;
    
    if (!promptToUse) {
      console.warn('⚠️ PWA: Aucun prompt d\'installation disponible');
      console.group('🔍 Diagnostic PWA');
      
      // Vérification 1: Service Worker
      const hasServiceWorker = 'serviceWorker' in navigator;
      console.log('1. Service Worker support:', hasServiceWorker ? '✅ Disponible' : '❌ Non disponible');
      
      if (hasServiceWorker) {
        try {
          const registrations = await navigator.serviceWorker.getRegistrations();
          console.log('   - Service Workers enregistrés:', registrations.length);
          if (registrations.length > 0) {
            registrations.forEach((reg, index) => {
              console.log(`   - SW #${index + 1}:`, {
                scope: reg.scope,
                active: reg.active ? 'Actif' : 'Non actif',
                waiting: reg.waiting ? 'En attente' : 'Aucun',
                installing: reg.installing ? 'Installation...' : 'Aucun'
              });
            });
          } else {
            console.log('   ⚠️ Aucun service worker enregistré');
          }
        } catch (e) {
          console.error('   ❌ Erreur lors de la vérification:', e);
        }
      }
      
      // Vérification 2: HTTPS / Localhost
      const isSecure = window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      console.log('2. Connexion sécurisée:', isSecure ? '✅ Oui' : '❌ Non (HTTPS requis)');
      console.log('   - Protocole:', window.location.protocol);
      console.log('   - Hostname:', window.location.hostname);
      
      // Vérification 3: Manifest
      try {
        const manifestLink = document.querySelector('link[rel="manifest"]');
        console.log('3. Manifest:', manifestLink ? '✅ Trouvé' : '❌ Non trouvé');
        if (manifestLink) {
          const manifestUrl = (manifestLink as HTMLLinkElement).href;
          console.log('   - URL:', manifestUrl);
          try {
            const response = await fetch(manifestUrl);
            if (response.ok) {
              const manifest = await response.json();
              console.log('   - Contenu:', {
                name: manifest.name,
                short_name: manifest.short_name,
                display: manifest.display,
                start_url: manifest.start_url,
                icons: manifest.icons?.length || 0
              });
            } else {
              console.log('   ⚠️ Manifest non accessible (HTTP', response.status + ')');
            }
          } catch (e) {
            console.log('   ⚠️ Erreur lors de la lecture du manifest:', e);
          }
        }
      } catch (e) {
        console.error('   ❌ Erreur lors de la vérification du manifest:', e);
      }
      
      // Vérification 4: Installation précédente
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIOSPWA = (window.navigator as any).standalone === true;
      console.log('4. État d\'installation:');
      console.log('   - Mode standalone:', isStandalone ? '✅ Oui (déjà installé)' : '❌ Non');
      console.log('   - iOS PWA:', isIOSPWA ? '✅ Oui (déjà installé)' : '❌ Non');
      console.log('   - isInstalled:', isInstalled.value ? '✅ Oui' : '❌ Non');
      
      // Vérification 5: Navigateur
      const userAgent = navigator.userAgent;
      const isChrome = /Chrome/.test(userAgent) && !/Edge|Edg/.test(userAgent);
      const isEdge = /Edge|Edg/.test(userAgent);
      const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
      const isFirefox = /Firefox/.test(userAgent);
      console.log('5. Navigateur:');
      console.log('   - User Agent:', userAgent);
      console.log('   - Chrome:', isChrome ? '✅ Oui (supporté)' : '❌ Non');
      console.log('   - Edge:', isEdge ? '✅ Oui (supporté)' : '❌ Non');
      console.log('   - Safari:', isSafari ? '⚠️ iOS uniquement' : '❌ Non');
      console.log('   - Firefox:', isFirefox ? '❌ Non supporté (desktop)' : '✅ Non');
      
      // Vérification 6: Événement beforeinstallprompt
      console.log('6. État du prompt:');
      console.log('   - deferredPrompt.value:', deferredPrompt.value ? '✅ Présent' : '❌ Absent');
      console.log('   - globalDeferredPrompt:', globalDeferredPrompt ? '✅ Présent' : '❌ Absent');
      console.log('   - window.__pwaInstallPrompt:', (window as any).__pwaInstallPrompt ? '✅ Présent' : '❌ Absent');
      console.log('   - canInstall.value:', canInstall.value ? '✅ true' : '❌ false');
      
      console.groupEnd();
      
      // Recommandations
      console.group('💡 Recommandations');
      if (!hasServiceWorker) {
        console.log('❌ Service Worker non supporté - Votre navigateur ne supporte pas les PWA');
      } else if (!isSecure) {
        console.log('❌ HTTPS requis - Les PWA nécessitent une connexion sécurisée (HTTPS)');
      } else if (isStandalone || isIOSPWA) {
        console.log('✅ L\'application est déjà installée');
      } else if (isFirefox) {
        console.log('⚠️ Firefox desktop ne supporte pas l\'installation PWA - Utilisez Chrome ou Edge');
      } else {
        console.log('⚠️ Le prompt beforeinstallprompt n\'a pas été déclenché');
        console.log('   Raisons possibles:');
        console.log('   - L\'application a déjà été rejetée récemment');
        console.log('   - Le manifest n\'est pas valide');
        console.log('   - Les icônes requises ne sont pas disponibles');
        console.log('   - Le service worker n\'est pas correctement enregistré');
        console.log('   💡 Essayez de:');
        console.log('      1. Réinstaller le service worker (DevTools > Application > Service Workers > Unregister)');
        console.log('      2. Effacer le cache du navigateur');
        console.log('      3. Réessayer dans une fenêtre de navigation privée');
        console.log('      4. Utiliser le menu du navigateur (⋮ → Installer TMS) ou l\'icône ⊕ dans la barre d\'adresse');
      }
      console.groupEnd();
      
      return false;
    }

    try {
      await promptToUse.prompt();
      const { outcome } = await promptToUse.userChoice;

      if (outcome === 'accepted') {
        console.log('✅ PWA: Installation acceptée par l\'utilisateur');
        isInstalled.value = true;
      } else {
        console.log('❌ PWA: Installation rejetée par l\'utilisateur');
      }

      canInstall.value = false;
      deferredPrompt.value = null;
      globalDeferredPrompt = null;
      (window as any).__pwaInstallPrompt = null;

      return outcome === 'accepted';
    } catch (error) {
      console.error('❌ PWA: Erreur lors de l\'installation:', error);
      return false;
    }
  };

  // Vérifier les mises à jour du Service Worker
  const checkForUpdates = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => {
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  updateAvailable.value = true;
                  console.log('🔄 PWA: Mise à jour disponible');
                }
              });
            }
          });
        });
      });
    }
  };

  // Forcer la mise à jour
  const updatePWA = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => {
          registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
        });
      });
      updateAvailable.value = false;
      window.location.reload();
    }
  };

  // Initialisation
  onMounted(() => {
    checkIfInstalled();
    listenForInstallPrompt();
    checkForUpdates();

    // Vérifier périodiquement si le prompt devient disponible
    // Le prompt beforeinstallprompt peut se déclencher avec un délai
    let checkCount = 0;
    const maxChecks = 10; // Vérifier pendant 10 secondes (10 fois × 1 seconde)
    
    const checkPromptInterval = setInterval(() => {
      checkCount++;
      const currentPrompt = deferredPrompt.value || globalDeferredPrompt || (window as any).__pwaInstallPrompt;
      
      if (currentPrompt && !canInstall.value) {
        console.log('📱 PWA: Prompt détecté après vérification périodique');
        canInstall.value = true;
        deferredPrompt.value = currentPrompt as BeforeInstallPromptEvent;
        clearInterval(checkPromptInterval);
      }
      
      if (checkCount >= maxChecks) {
        clearInterval(checkPromptInterval);
      }
    }, 1000);

    // Écouter les changements de mode d'affichage
    window.matchMedia('(display-mode: standalone)').addEventListener('change', (e) => {
      isInstalled.value = e.matches;
    });
  });

  return {
    canInstall,
    isInstalled,
    updateAvailable,
    installPWA,
    updatePWA,
    checkIfInstalled
  };
}
