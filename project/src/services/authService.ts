import api, { ApiResponse } from './api';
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
      const response = await api.post<LoginResponse>('/login', credentials);
      return response.data;
    } catch (error) {
      throw new Error('Identifiants invalides');
    }
  },

  // Récupérer les informations de l'utilisateur connecté
  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await api.get<User>('/user');
      return response.data;
    } catch (error) {
      throw new Error('Impossible de récupérer les informations utilisateur');
    }
  },

  // Déconnexion (côté serveur si nécessaire)
  logout: async (): Promise<void> => {
    try {
      // Si le backend a un endpoint de déconnexion
      // await api.post('/logout');
    } catch (error) {
      // Même en cas d'erreur, on continue la déconnexion côté client
      console.warn('Erreur lors de la déconnexion:', error);
    }
  },

  // Vérifier la validité du token
  verifyToken: async (): Promise<boolean> => {
    try {
      await api.get('/user');
      return true;
    } catch (error) {
      return false;
    }
  }
};
