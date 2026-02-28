import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth';
import { config } from '@/config';
import { cookieService } from './cookieService';

// Configuration de base de l'API
const API_BASE_URL = config.API_URL;

// Instance Axios principale
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: config.API_TIMEOUT,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Intercepteur pour les requêtes (ajout automatique du token depuis les cookies)
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Priorité : cookie > localStorage (pour compatibilité)
    const token = cookieService.getAuthToken() || localStorage.getItem('auth_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour les réponses (gestion des erreurs)
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    // Si token expiré ou invalide, nettoyer la session et rediriger vers login
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      // Nettoyer les cookies et le localStorage
      cookieService.clearSession();
      localStorage.removeItem('auth_token');
      authStore.logout();
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Types pour les réponses API
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

// Méthodes utilitaires
export const apiUtils = {
  // Gestion des erreurs
  handleError: (error: any) => {
    if (error.response) {
      const { status, data } = error.response;
      
      // Erreur de validation (422)
      if (status === 422) {
        const validationErrors = data?.errors || {};
        const errorMessages = Object.entries(validationErrors)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('; ');
        
        throw new Error(`Erreurs de validation: ${errorMessages}`);
      }
      
      // Autres erreurs serveur
      const message = data?.message || 'Une erreur est survenue';
      throw new Error(message);
    } else if (error.request) {
      // Erreur de réseau
      throw new Error('Erreur de connexion au serveur');
    } else {
      // Autre erreur
      throw new Error('Une erreur inattendue est survenue');
    }
  },

  // Gestion spécifique des erreurs de validation
  handleValidationError: (error: any) => {
    if (error.response?.status === 422) {
      return error.response.data?.errors || {};
    }
    return null;
  },

  // Formatage des données pour l'envoi
  formatFormData: (data: any) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    return formData;
  }
};

// Instance API pour l'authentification (avec intercepteurs pour le token)
export const authApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: config.API_TIMEOUT,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Intercepteur pour les requêtes d'authentification (ajout automatique du token)
authApi.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Priorité : cookie > localStorage (pour compatibilité)
    const token = cookieService.getAuthToken() || localStorage.getItem('auth_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour les réponses d'authentification
authApi.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    // Si token expiré ou invalide, nettoyer la session et rediriger vers login
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      // Nettoyer les cookies et le localStorage
      cookieService.clearSession();
      localStorage.removeItem('auth_token');
      authStore.logout();
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Export nommé pour l'instance principale
export { api };

// Export par défaut pour compatibilité
export default api;