import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import './style.css';
import App from './App.vue';
import { useAuthStore } from './stores/auth';
import './utils/availableIcons';
import { registerSW } from 'virtual:pwa-register';

// Capturer le prompt d'installation PWA dès le chargement de la page (avant le montage de l'app)
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    // Stocker dans une variable globale accessible par usePWA
    (window as any).__pwaInstallPrompt = e;
    console.log('📱 PWA: Prompt d\'installation capturé au chargement');
  }, { once: false });
}

const app = createApp(App);

// Créer Pinia
const pinia = createPinia();
app.use(pinia);

// Fonction robuste pour initialiser l'authentification
const initializeAuth = () => {
  try {
    const authStore = useAuthStore();
    
    // Initialisation synchrone immédiate - pas d'attente artificielle
    authStore.initAuthSync();
    
    return authStore;
    
  } catch (error) {
    console.error('Erreur lors de l\'initialisation de l\'authentification:', error);
    return null;
  }
};

app.use(router);

// Initialiser l'authentification et monter l'app
const startApp = () => {
  // Initialiser l'authentification de manière synchrone (non-bloquante)
  const authStore = initializeAuth();

  // Monter l'app IMMÉDIATEMENT (pas d'attente)
  app.mount('#app');

  // Enregistrer le Service Worker pour le PWA en arrière-plan (sans bloquer)
  requestIdleCallback?.(() => {
    const updateSW = registerSW({
      immediate: true, // Enregistrer immédiatement
      onNeedRefresh() {
        console.log('🔄 Nouvelle version disponible !');
        // Ici vous pouvez afficher une notification à l'utilisateur
        if (confirm('Une nouvelle version est disponible. Actualiser maintenant ?')) {
          updateSW(true);
        }
      },
      onOfflineReady() {
        console.log('✅ Application prête pour le mode hors ligne');
      },
      onRegistered(registration) {
        console.log('✅ Service Worker enregistré:', registration);
        if (registration) {
          console.log('   - Scope:', registration.scope);
          console.log('   - Active:', registration.active?.scriptURL);
        }
      },
      onRegisterError(error) {
        console.error('❌ Erreur enregistrement Service Worker:', error);
        console.error('   Détails:', {
          message: error?.message,
          stack: error?.stack,
          name: error?.name
        });
      }
    });
  }) || setTimeout(() => {
    // Fallback si requestIdleCallback n'est pas supporté
    registerSW({
      immediate: true,
      onNeedRefresh() { },
      onOfflineReady() { },
      onRegistered() { },
      onRegisterError() { }
    });
  }, 2000);

  // Vérification asynchrone du token en arrière-plan (après le montage, sans bloquer)
  if (authStore && authStore.token) {
    queueMicrotask(() => {
      authStore.verifyTokenAsync().catch(error => {
        // Erreur silencieuse
      });
    });
  }
};

// Démarrer l'application
startApp();
