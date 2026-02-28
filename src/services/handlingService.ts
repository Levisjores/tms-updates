import api from './api';
import type { Handling, HandlingCreateData, HandlingUpdateData } from '@/types';

export interface HandlingFilters {
  search?: string;
  status?: string;
  type?: string;
  page?: number;
  per_page?: number;
}

class HandlingService {
  /**
   * Récupérer toutes les manutentions (tous voyages confondus)
   * Note: Pour l'instant, cette méthode utilise les manutentions en attente
   * TODO: Implémenter une vraie route API pour toutes les manutentions
   */
  async getAllHandling(filters: HandlingFilters = {}): Promise<{ data: Handling[]; meta: any }> {
    try {
      console.log('📦 [HANDLING] Récupération de toutes les manutentions:', filters);

      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.type) params.append('type', filters.type);
      if (filters.date) params.append('date', filters.date);
      if (filters.status) params.append('status', filters.status);
      if (filters.travel_id) params.append('travel_id', filters.travel_id.toString());
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.per_page) params.append('per_page', filters.per_page.toString());

      const url = `/pending/handling${params.toString() ? '?' + params.toString() : ''}`;
      const response = await api.get(url);

      console.log('✅ [HANDLING] Toutes les manutentions récupérées:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ [HANDLING] Erreur lors de la récupération de toutes les manutentions:', error);
      throw error;
    }
  }

  /**
   * Récupérer la liste des manutentions pour un voyage
   */
  async getTravelHandling(travelId: number, filters: HandlingFilters = {}): Promise<{ data: Handling[]; meta: any }> {
    try {
      console.log('📦 [HANDLING] Récupération des manutentions:', { travelId, filters });
      
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.status) params.append('status', filters.status);
      if (filters.type) params.append('type', filters.type);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.per_page) params.append('per_page', filters.per_page.toString());

      const response = await api.get(`/travels/${travelId}/handling?${params.toString()}`);
      
      console.log('✅ [HANDLING] Manutentions récupérées:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ [HANDLING] Erreur lors de la récupération:', error);
      throw error;
    }
  }

  /**
   * Récupérer une manutention spécifique
   */
  async getHandling(travelId: number, handlingId: number): Promise<Handling> {
    try {
      const response = await api.get(`/travels/${travelId}/handling/${handlingId}`);
      return response.data;
    } catch (error) {
      console.error('❌ [HANDLING] Erreur lors de la récupération de la manutention:', error);
      throw error;
    }
  }

  /**
   * Créer une nouvelle manutention
   */
  async createHandling(travelId: number, data: HandlingCreateData): Promise<Handling> {
    try {
      console.log('📦 [HANDLING] Création de la manutention:', { travelId, data });
      
      const response = await api.post(`/travels/${travelId}/handling`, data);
      
      console.log('✅ [HANDLING] Manutention créée:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [HANDLING] Erreur lors de la création:', error);
      
      // Gérer les erreurs de validation spécifiquement
      if (error.response?.status === 422) {
        const validationErrors = error.response.data?.errors || {};
        const errorMessages = Object.entries(validationErrors)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('; ');
        
        throw new Error(`Erreurs de validation: ${errorMessages}`);
      }
      
      throw error;
    }
  }

  /**
   * Mettre à jour une manutention
   */
  async updateHandling(travelId: number, data: HandlingUpdateData): Promise<Handling> {
    try {
      const { id, ...updateData } = data;
      console.log('📦 [HANDLING] Mise à jour de la manutention:', { travelId, id });
      console.log('📦 [HANDLING] Données envoyées:', updateData);
      console.log('📦 [HANDLING] URL appelée:', `/travels/${travelId}/handling/${id}`);

      const response = await api.put(`/travels/${travelId}/handling/${id}`, updateData);

      console.log('✅ [HANDLING] Manutention mise à jour:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [HANDLING] Erreur lors de la mise à jour:', error);
      
      // Gérer les erreurs de validation spécifiquement
      if (error.response?.status === 422) {
        const validationErrors = error.response.data?.errors || {};
        const errorMessages = Object.entries(validationErrors)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('; ');
        
        throw new Error(`Erreurs de validation: ${errorMessages}`);
      }
      
      throw error;
    }
  }

  /**
   * Supprimer une manutention
   */
  async deleteHandling(travelId: number, handlingId: number): Promise<void> {
    try {
      console.log('🗑️ [HANDLING] Suppression de la manutention:', { travelId, handlingId });
      
      await api.delete(`/travels/${travelId}/handling/${handlingId}`);
      
      console.log('✅ [HANDLING] Manutention supprimée');
    } catch (error) {
      console.error('❌ [HANDLING] Erreur lors de la suppression:', error);
      throw error;
    }
  }

  /**
   * Supprimer plusieurs manutentions
   */
  async deleteHandlingItems(travelId: number, handlingIds: number[]): Promise<void> {
    try {
      console.log('🗑️ [HANDLING] Suppression multiple des manutentions:', { travelId, handlingIds });
      
      await api.post(`/travels/${travelId}/handling/bulk-delete`, {
        ids: handlingIds
      });
      
      console.log('✅ [HANDLING] Manutentions supprimées');
    } catch (error) {
      console.error('❌ [HANDLING] Erreur lors de la suppression multiple:', error);
      throw error;
    }
  }

  /**
   * Rechercher des manutentions
   */
  async searchHandling(travelId: number, query: string): Promise<Handling[]> {
    try {
      const response = await api.get(`/travels/${travelId}/handling?search=${encodeURIComponent(query)}`);
      return response.data.data || [];
    } catch (error) {
      console.error('❌ [HANDLING] Erreur lors de la recherche:', error);
      throw error;
    }
  }

  /**
   * Obtenir les statistiques des manutentions
   */
  async getHandlingStats(travelId: number): Promise<any> {
    try {
      const response = await api.get(`/travels/${travelId}/handling/stats`);
      return response.data;
    } catch (error) {
      console.error('❌ [HANDLING] Erreur lors de la récupération des stats:', error);
      throw error;
    }
  }

  /**
   * Mettre à jour le statut d'une manutention
   */
  async updateHandlingStatus(travelId: number, handlingId: number, status: string): Promise<Handling> {
    try {
      console.log('📦 [HANDLING] Mise à jour du statut:', { travelId, handlingId, status });
      
      const response = await api.patch(`/travels/${travelId}/handling/${handlingId}/status`, { status });
      
      console.log('✅ [HANDLING] Statut mis à jour:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ [HANDLING] Erreur lors de la mise à jour du statut:', error);
      throw error;
    }
  }

  /**
   * Créer une manutention sans voyage assigné
   */
  async createHandlingWithoutTravel(data: HandlingCreateData): Promise<Handling> {
    try {
      console.log('📦 [HANDLING] Création manutention sans voyage');
      console.log('📦 [HANDLING] Données envoyées:', data);

      const response = await api.post('/handling', data);

      console.log('✅ [HANDLING] Manutention créée sans voyage:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [HANDLING] Erreur lors de la création sans voyage:', error);

      if (error.response?.status === 422) {
        const validationErrors = error.response.data?.errors || {};
        const errorMessages = Object.entries(validationErrors)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('; ');

        throw new Error(`Erreurs de validation: ${errorMessages}`);
      }

      throw error;
    }
  }

  /**
   * Mettre à jour une manutention sans voyage assigné
   */
  async updateHandlingWithoutTravel(handlingNumber: number, data: HandlingUpdateData): Promise<Handling> {
    try {
      console.log('📦 [HANDLING] Mise à jour manutention sans voyage:', handlingNumber);
      console.log('📦 [HANDLING] Données envoyées:', data);

      const { id, ...updateData } = data;
      const response = await api.put(`/handling/${handlingNumber}`, updateData);

      console.log('✅ [HANDLING] Manutention mise à jour sans voyage:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [HANDLING] Erreur lors de la mise à jour sans voyage:', error);

      if (error.response?.status === 422) {
        const validationErrors = error.response.data?.errors || {};
        const errorMessages = Object.entries(validationErrors)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('; ');

        throw new Error(`Erreurs de validation: ${errorMessages}`);
      }

      throw error;
    }
  }

  /**
   * Supprimer une manutention sans voyage assigné
   */
  async deleteHandlingWithoutTravel(handlingNumber: number): Promise<void> {
    try {
      console.log('🗑️ [HANDLING] Suppression manutention sans voyage:', handlingNumber);

      await api.delete(`/handling/${handlingNumber}`);

      console.log('✅ [HANDLING] Manutention supprimée sans voyage');
    } catch (error: any) {
      console.error('❌ [HANDLING] Erreur lors de la suppression sans voyage:', error);
      throw error;
    }
  }
}

export const handlingService = new HandlingService();
export default handlingService;










