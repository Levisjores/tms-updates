import { ref, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { cookieService } from '@/services/cookieService';

export function useSessionPersistence() {
  const authStore = useAuthStore();
  const isInitialized = ref(false);
  const isRestoring = ref(false);

  // Fonction pour vérifier et restaurer la session
  const restoreSession = async () => {
    if (isRestoring.value) return;
    
    isRestoring.value = true;
    
    try {
      // Vérifier si on a déjà une session active
      if (authStore.isAuthenticated && authStore.user && authStore.token) {
        return true;
      }
      
      // Essayer de restaurer depuis les cookies/localStorage
      authStore.initAuthSync();
      
      if (authStore.token) {
        // Si on a un token mais pas d'utilisateur, récupérer les données utilisateur
        if (!authStore.user) {
          const success = await authStore.verifyTokenAsync();
          if (success) {
            return true;
          }
        } else {
          return true;
        }
      }
      
      return false;
      
    } catch (error) {
      return false;
    } finally {
      isRestoring.value = false;
    }
  };

  // Fonction pour sauvegarder la session
  const saveSession = () => {
    if (!authStore.isAuthenticated || !authStore.token || !authStore.user) {
      return;
    }
    
    try {
      // Sauvegarder dans les cookies ET localStorage
      cookieService.setSession(authStore.token, authStore.user as any);
      localStorage.setItem('auth_token', authStore.token);
      localStorage.setItem('auth_user_data', JSON.stringify(authStore.user));
      
    } catch (error) {
    }
  };

  // Fonction pour nettoyer la session
  const clearSession = () => {
    try {
      cookieService.clearSession();
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user_data');
    } catch (error) {
    }
  };

  // Fonction pour vérifier la validité de la session
  const validateSession = async () => {
    if (!authStore.token) return false;
    
    try {
      const isValid = await authStore.verifyTokenAsync();
      if (!isValid) {
        clearSession();
        return false;
      }
      return true;
    } catch (error) {
      return false;
    }
  };

  // Fonction pour forcer la synchronisation
  const forceSync = () => {
    if (authStore.isAuthenticated && authStore.token && authStore.user) {
      saveSession();
    }
  };

  // Écouter les changements de session pour auto-sauvegarder
  const setupAutoSave = () => {
    // Sauvegarder automatiquement quand la session change
    const unwatchUser = authStore.$subscribe((mutation, state) => {
      if (mutation.type === 'direct' && (mutation.storeId === 'auth')) {
        if (state.user && state.token) {
          saveSession();
        }
      }
    });
    
    return unwatchUser;
  };

  // Variables pour le nettoyage
  let unwatch: (() => void) | null = null;
  let saveInterval: NodeJS.Timeout | null = null;
  let handleBeforeUnload: (() => void) | null = null;

  // Configurer les listeners et nettoyage
  const setupListeners = () => {
    if (isInitialized.value) return;
    
    // Configurer l'auto-sauvegarde
    unwatch = setupAutoSave();
    
    // Sauvegarder avant la fermeture de la page
    handleBeforeUnload = () => {
      saveSession();
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // Sauvegarder périodiquement (toutes les 5 minutes)
    saveInterval = setInterval(() => {
      if (authStore.isAuthenticated) {
        saveSession();
      }
    }, 5 * 60 * 1000);
  };

  // Nettoyer les listeners
  const cleanup = () => {
    if (unwatch) {
      unwatch();
      unwatch = null;
    }
    
    if (handleBeforeUnload) {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      handleBeforeUnload = null;
    }
    
    if (saveInterval) {
      clearInterval(saveInterval);
      saveInterval = null;
    }
  };

  // Initialisation
  const initialize = async () => {
    if (isInitialized.value) return;
    
    try {
      // Restaurer la session
      const restored = await restoreSession();
      
      // Configurer les listeners
      setupListeners();
      
      isInitialized.value = true;
      
      return restored;
      
    } catch (error) {
      return false;
    }
  };

  // Auto-initialisation au montage
  onMounted(() => {
    initialize();
  });

  // Nettoyage au démontage
  onUnmounted(() => {
    cleanup();
  });

  return {
    isInitialized,
    isRestoring,
    restoreSession,
    saveSession,
    clearSession,
    validateSession,
    forceSync,
    initialize,
    cleanup
  };
}
