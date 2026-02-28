import api from './api';

export interface User {
  id: number;
  name: string;
  first_name?: string;
  email: string;
  phone?: string;
  city?: string;
  country?: string;
  role?: {
    id: number;
    name: string;
    description?: string;
  };
  created_at: string;
  updated_at: string;
  last_login_at?: string;
}

export interface UserUpdateData {
  name?: string;
  first_name?: string;
  email?: string;
  phone?: string;
  city?: string;
  country?: string;
  role_id?: number;
}

export interface UserCreateData {
  name: string;
  first_name?: string;
  email: string;
  password: string;
  phone?: string;
  city?: string;
  country?: string;
  role_id?: number;
}

class UserService {
  /**
   * Récupérer tous les utilisateurs
   */
  async getUsers(params?: {
    search?: string;
    page?: number;
    per_page?: number;
    sort?: string;
    order?: 'asc' | 'desc';
  }): Promise<{ data: User[]; meta: any }> {
    try {
      const response = await api.get('/users', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Récupérer un utilisateur par ID
   */
  async getUser(id: number): Promise<User> {
    try {
      const response = await api.get(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Créer un nouvel utilisateur
   */
  async createUser(data: UserCreateData): Promise<User> {
    try {
      const response = await api.post('/users', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mettre à jour un utilisateur
   */
  async updateUser(id: number, data: UserUpdateData): Promise<User> {
    try {
      const response = await api.put(`/users/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Supprimer un utilisateur
   */
  async deleteUser(id: number): Promise<void> {
    try {
      await api.delete(`/users/${id}`);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mettre à jour le profil de l'utilisateur connecté
   */
  async updateProfile(data: UserUpdateData): Promise<User> {
    try {
      const response = await api.put('/profile', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Changer le mot de passe de l'utilisateur connecté
   */
  async changePassword(data: {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
  }): Promise<void> {
    try {
      await api.put('/profile/password', data);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Récupérer le profil de l'utilisateur connecté
   */
  async getProfile(): Promise<User> {
    try {
      const response = await api.get('/profile');
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Réinitialiser le mot de passe d'un utilisateur (Admin)
   * Génère un nouveau mot de passe aléatoire
   */
  async resetUserPassword(userId: number): Promise<{ new_password: string }> {
    try {
      const response = await api.post(`/users/${userId}/password/reset`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Changer le mot de passe d'un utilisateur (Admin)
   * Définit un mot de passe personnalisé
   */
  async changeUserPassword(userId: number, newPassword: string): Promise<void> {
    try {
      await api.post(`/users/${userId}/password/change`, {
        new_password: newPassword
      });
    } catch (error) {
      throw error;
    }
  }
}

export const userService = new UserService();
export default userService;
