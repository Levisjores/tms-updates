import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, AuthState } from '@/types';
import { authService } from '@/services';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('auth_token'));
  const loading = ref(false);
  const error = ref<string | null>(null);
  
  const isAuthenticated = computed(() => !!token.value && !!user.value);
  
  const hasRole = (role: string) => {
    return user.value?.role === role;
  };
  
  const hasAnyRole = (roles: string[]) => {
    return user.value ? roles.includes(user.value.role) : false;
  };
  
  const login = async (email: string, password: string) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await authService.login({ email, password });
      
      user.value = response.user;
      token.value = response.token;
      localStorage.setItem('auth_token', response.token);
      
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
      console.warn('Erreur lors de la déconnexion:', err);
    } finally {
      user.value = null;
      token.value = null;
      localStorage.removeItem('auth_token');
      error.value = null;
    }
  };
  
  const initAuth = async () => {
    const savedToken = localStorage.getItem('auth_token');
    if (savedToken) {
      token.value = savedToken;
      
      try {
        // Vérifier si le token est encore valide
        const isValid = await authService.verifyToken();
        if (isValid) {
          // Récupérer les informations de l'utilisateur
          user.value = await authService.getCurrentUser();
        } else {
          // Token invalide, nettoyer le localStorage
          localStorage.removeItem('auth_token');
          token.value = null;
        }
      } catch (err) {
        console.warn('Erreur lors de la vérification du token:', err);
        localStorage.removeItem('auth_token');
        token.value = null;
      }
    }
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
    initAuth,
    clearError
  };
});
