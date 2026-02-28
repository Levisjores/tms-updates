import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, AuthState } from '@/types';
import { authService } from '@/services';
import { cookieService } from '@/services/cookieService';

export const useAuthStore = defineStore('auth', () => {
  // Initialiser depuis les cookies uniquement (plus simple, plus rapide)
  const initializeFromStorage = () => {
    const { token: cookieToken, userData } = cookieService.getSession();
    
    return {
      token: cookieToken,
      user: userData
    };
  };

  const { token: initialToken, user: initialUser } = initializeFromStorage();
  
  const user = ref<User | null>(initialUser as any);
  const token = ref<string | null>(initialToken);
  const loading = ref(false);
  const error = ref<string | null>(null);
  
  const isAuthenticated = computed(() => !!token.value && !!user.value);
  
  const hasRole = (role: string) => {
    return user.value?.role === role;
  };
  
  const hasAnyRole = (roles: string[]) => {
    if (!user.value || !user.value.role) return false;
    const userRole = typeof user.value.role === 'object' ? user.value.role.name : user.value.role;
    return roles.includes(userRole);
  };
  
  const login = async (email: string, password: string) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await authService.login({ email, password });
      
      // Stocker dans le store
      user.value = response.user;
      token.value = response.token;
      
      // Stocker UNIQUEMENT dans les cookies (performance améliorée)
      try {
        cookieService.setSession(response.token, response.user as any);
      } catch (cookieError) {
        console.error('Erreur stockage cookie:', cookieError);
      }
      
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur de connexion';
      throw err;
    } finally {
      loading.value = false;
    }
  };
  
  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      // Erreur silencieuse
    } finally {
      // Nettoyer le store
      user.value = null;
      token.value = null;
      error.value = null;
      
      // Nettoyer UNIQUEMENT les cookies
      try {
        cookieService.clearSession();
      } catch (cookieError) {
        console.error('Erreur nettoyage cookie:', cookieError);
      }
    }
  };

  // Mettre à jour les données utilisateur
  const setUser = (userData: any) => {
    user.value = userData;
    
    // Synchroniser avec les cookies uniquement
    try {
      cookieService.setUserData(userData as any);
    } catch (error) {
      console.error('Erreur mise à jour cookie:', error);
    }
  };

  // Recharger les données utilisateur depuis l'API
  const refreshUser = async () => {
    if (!isAuthenticated.value) return;
    
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      // En cas d'erreur, déconnecter l'utilisateur
      await logout();
    }
  };
  
  // Initialisation SYNCHRONE - restaure immédiatement et rapidement la session depuis les cookies
  const initAuthSync = () => {
    try {
      const session = cookieService.getSession();
      if (session.token) {
        token.value = session.token;
        user.value = session.userData;
      }
    } catch (error) {
      console.error('Erreur initialisation auth:', error);
      // Continuer même en cas d'erreur
    }
  };


  // Vérification ASYNCHRONE du token - à appeler après l'initialisation synchrone
  const verifyTokenAsync = async () => {
    if (!token.value) {
      return false;
    }
    
    try {
      const isValid = await authService.verifyToken();
      if (!isValid) {
        await logout();
        return false;
      }
      
      // Si on n'a pas les données utilisateur, les récupérer
      if (!user.value) {
        try {
          const currentUser = await authService.getCurrentUser();
          user.value = currentUser;
          
          // Stocker les données utilisateur dans les cookies uniquement
          cookieService.setUserData(currentUser as any);
        } catch (err) {
          await logout();
          return false;
        }
      }
      
      return true;
    } catch (err) {
      await logout();
      return false;
    }
  };

  const initAuth = async () => {
    // Cette méthode est conservée pour compatibilité mais utilise maintenant initAuthSync + verifyTokenAsync
    initAuthSync();
    return await verifyTokenAsync();
  };
  
  const clearError = () => {
    error.value = null;
  };
  
  return {
    // State
    user,
    token,
    loading,
    error,
    
    // Getters
    isAuthenticated,
    
    // Actions
    hasRole,
    hasAnyRole,
    login,
    logout,
    setUser,
    refreshUser,
    initAuth,
    initAuthSync,
    verifyTokenAsync,
    clearError
  };
});