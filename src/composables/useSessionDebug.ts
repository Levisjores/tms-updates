import { ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { cookieService } from '@/services/cookieService';

export function useSessionDebug() {
  const authStore = useAuthStore();
  const debugInfo = ref({
    hasToken: false,
    hasUser: false,
    tokenSource: '',
    cookiesAvailable: false,
    localStorageAvailable: false,
    sessionValid: false
  });

  // Fonction pour obtenir les informations de debug
  const getDebugInfo = () => {
    const token = authStore.token;
    const user = authStore.user;
    const cookieToken = cookieService.getAuthToken();
    const localToken = localStorage.getItem('auth_token');
    
    debugInfo.value = {
      hasToken: !!token,
      hasUser: !!user,
      tokenSource: cookieToken ? 'cookies' : localToken ? 'localStorage' : 'none',
      cookiesAvailable: !!cookieToken,
      localStorageAvailable: !!localToken,
      sessionValid: authStore.isAuthenticated
    };
    
    return debugInfo.value;
  };

  // Fonction pour forcer la synchronisation
  const forceSync = () => {
    
    // Nettoyer l'état actuel
    authStore.user = null;
    authStore.token = null;
    
    // Réinitialiser depuis les cookies/localStorage
    authStore.initAuthSync();
    
    // Mettre à jour les infos de debug
    getDebugInfo();
    
    return debugInfo.value;
  };

  // Fonction pour nettoyer complètement la session
  const clearAll = () => {
    
    // Nettoyer le store
    authStore.user = null;
    authStore.token = null;
    
    // Nettoyer les cookies
    cookieService.clearSession();
    
    // Nettoyer localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user_data');
    
    // Mettre à jour les infos de debug
    getDebugInfo();
    
    return debugInfo.value;
  };

  // Fonction pour tester la vérification du token
  const testTokenVerification = async () => {
    try {
      const isValid = await authStore.verifyTokenAsync();
      getDebugInfo();
      return isValid;
    } catch (error) {
      return false;
    }
  };

  // Fonction pour afficher toutes les informations de debug
  const showFullDebug = () => {
    return {
      store: authStore,
      cookies: cookieService,
      localStorage: {
        authToken: localStorage.getItem('auth_token'),
        userData: localStorage.getItem('auth_user_data')
      },
      debug: debugInfo.value
    };
  };

  // Auto-initialisation
  onMounted(() => {
    // Obtenir les infos de debug au montage
    getDebugInfo();
    
    // Exposer les fonctions de debug globalement pour les tests
    (window as any).debugSession = {
      getDebugInfo,
      forceSync,
      clearAll,
      testTokenVerification,
      showFullDebug
    };
  });

  return {
    debugInfo,
    getDebugInfo,
    forceSync,
    clearAll,
    testTokenVerification,
    showFullDebug
  };
}


















