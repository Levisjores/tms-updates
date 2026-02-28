import { ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { cookieService } from '@/services/cookieService';

export function useAuthPersistence() {
  const authStore = useAuthStore();
  const isInitializing = ref(true);
  const sessionRestored = ref(false);

  // Fonction pour forcer la restauration de session
  const forceRestoreSession = async () => {
    try {
      // Nettoyer l'état actuel
      authStore.user = null;
      authStore.token = null;
      
      // Réinitialiser depuis les cookies/localStorage
      authStore.initAuthSync();
      
      // Si on a un token, vérifier sa validité
      if (authStore.token) {
        if (!authStore.user) {
          // Essayer de récupérer les données utilisateur
          await authStore.verifyTokenAsync();
        }
        
        // Forcer la sauvegarde pour s'assurer que tout est synchronisé
        if (authStore.token && authStore.user) {
          cookieService.setSession(authStore.token, authStore.user as any);
          localStorage.setItem('auth_token', authStore.token);
          localStorage.setItem('auth_user_data', JSON.stringify(authStore.user));
        }
      }
      
      sessionRestored.value = true;
      return authStore.isAuthenticated;
      
    } catch (error) {
      console.error('Erreur lors de la restauration forcée:', error);
      return false;
    }
  };

  // Fonction pour vérifier et maintenir la session
  const maintainSession = () => {
    if (authStore.isAuthenticated && authStore.token && authStore.user) {
      // S'assurer que les données sont bien sauvegardées
      try {
        cookieService.setSession(authStore.token, authStore.user as any);
        localStorage.setItem('auth_token', authStore.token);
        localStorage.setItem('auth_user_data', JSON.stringify(authStore.user));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde de session:', error);
      }
    }
  };

  // Fonction pour gérer l'actualisation de page
  const handlePageRefresh = () => {
    // Sauvegarder avant l'actualisation
    maintainSession();
    
    // Forcer la restauration après l'actualisation
    setTimeout(() => {
      forceRestoreSession();
    }, 100);
  };

  // Initialisation
  const initialize = async () => {
    if (isInitializing.value) {
      // Initialisation initiale
      authStore.initAuthSync();
      
      // Attendre un court instant
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Si on a un token mais pas d'utilisateur, récupérer les données
      if (authStore.token && !authStore.user) {
        try {
          await authStore.verifyTokenAsync();
        } catch (error) {
          console.error('Erreur lors de la vérification du token:', error);
        }
      }
      
      // Maintenir la session
      maintainSession();
      
      isInitializing.value = false;
      sessionRestored.value = true;
    }
  };

  // Écouter les événements de navigation
  const setupNavigationListeners = () => {
    // Écouter l'événement beforeunload pour sauvegarder avant la fermeture
    const handleBeforeUnload = () => {
      maintainSession();
    };
    
    // Écouter l'événement pageshow pour restaurer après l'actualisation
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        // Page restaurée depuis le cache
        setTimeout(() => {
          forceRestoreSession();
        }, 100);
      }
    };
    
    // Écouter l'événement focus pour vérifier la session quand on revient sur l'onglet
    const handleFocus = () => {
      if (!authStore.isAuthenticated && (authStore.token || localStorage.getItem('auth_token'))) {
        setTimeout(() => {
          forceRestoreSession();
        }, 100);
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('focus', handleFocus);
    
    // Nettoyage
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('focus', handleFocus);
    };
  };

  // Auto-initialisation
  onMounted(async () => {
    await initialize();
    
    // Configurer les listeners de navigation
    const cleanup = setupNavigationListeners();
    
    // Nettoyage au démontage
    return cleanup;
  });

  return {
    isInitializing,
    sessionRestored,
    forceRestoreSession,
    maintainSession,
    handlePageRefresh,
    initialize
  };
}






