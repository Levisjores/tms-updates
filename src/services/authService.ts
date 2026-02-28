import { authApi } from './api';
import { cookieService } from './cookieService';
import type { User } from '@/types';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export const authService = {
  // Connexion utilisateur
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    try {
      const response = await authApi.post('/login', credentials);
      
      // Vérifier si la réponse contient l'utilisateur et le token
      if (response.data.user && response.data.token) {
        return response.data;
      }
      
      throw new Error('Format de réponse inattendu - token manquant');
    } catch (error: any) {
      
      if (error.response?.status === 403) {
        throw new Error('Identifiants invalides ou compte désactivé');
      } else if (error.response?.status === 422) {
        throw new Error('Données de connexion invalides');
      } else if (error.response?.status === 404) {
        throw new Error('Endpoint de connexion non trouvé');
      } else {
        throw new Error('Erreur de connexion au serveur');
      }
    }
  },

  // Récupérer les informations de l'utilisateur connecté
  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await authApi.get<User>('/user');
      return response.data;
    } catch (error: any) {
      
      if (error.response?.status === 401) {
        throw new Error('Token d\'authentification invalide');
      } else {
        throw new Error('Impossible de récupérer les informations utilisateur');
      }
    }
  },

  // Déconnexion (côté serveur si nécessaire)
  logout: async (): Promise<void> => {
    try {
      // Vérifier qu'on a un token avant de faire la requête
      const token = localStorage.getItem('auth_token') || cookieService.getAuthToken();
      if (token) {
        console.log('🚪 [AUTH] Déconnexion côté serveur...');
        await authApi.post('/logout');
        console.log('✅ [AUTH] Déconnexion serveur réussie');
      } else {
        console.log('ℹ️ [AUTH] Aucun token, déconnexion côté client uniquement');
      }
    } catch (error) {
      console.warn('⚠️ [AUTH] Erreur lors de la déconnexion serveur:', error);
      // Même en cas d'erreur, on continue la déconnexion côté client
    }
  },

  // Vérifier la validité du token
  verifyToken: async (): Promise<boolean> => {
    try {
      // Vérifier qu'on a un token avant de faire la requête
      const token = localStorage.getItem('auth_token') || cookieService.getAuthToken();
      if (!token) {
        console.warn('⚠️ [AUTH] Aucun token disponible pour la vérification');
        return false;
      }

      const response = await authApi.get('/verify-token');
      return response.data.valid === true;
    } catch (error: any) {
      console.error('❌ [AUTH] Erreur lors de la vérification du token:', error);
      return false;
    }
  }
};