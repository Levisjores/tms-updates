import api from './api';
import type { Destination } from '@/types';

export interface DestinationCreateData {
  code: string;
  city: string;
  phone?: string;
  phone_2?: string;
  po_box?: number;
  classic_price: number;
  vip_price: number;
  toll?: number;
  home?: boolean;
}

export interface DestinationUpdateData extends Partial<DestinationCreateData> {
  id: number;
}

export interface DestinationFilters {
  search?: string;
  page?: number;
  per_page?: number;
}

class DestinationService {
  /**
   * Récupérer la liste des destinations avec filtres
   */
  async getDestinations(filters: DestinationFilters = {}): Promise<{ data: Destination[]; meta: any }> {
    try {
      const params = new URLSearchParams();
      
      if (filters.search) params.append('search', filters.search);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.per_page) params.append('per_page', filters.per_page.toString());

      const url = `/destinations?${params.toString()}`;
      const response = await api.get(url);
      
      return {
        data: response.data.data || [],
        meta: response.data
      };
    } catch (error) {
      console.error('❌ [DestinationService] getDestinations - Erreur:', error);
      console.error('❌ [DestinationService] getDestinations - Détails erreur:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      });
      throw error;
    }
  }

  /**
   * Récupérer la destination "home" (siège principal)
   */
  async getHomeDestination(): Promise<Destination> {
    try {
      const response = await api.get('/destinations/home');
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer une destination par son ID
   */
  async getDestination(id: number): Promise<Destination> {
    try {
      const response = await api.get(`/destinations/${id}`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Créer une nouvelle destination
   */
  async createDestination(data: DestinationCreateData): Promise<Destination> {
    try {
      console.log('🚀 [DestinationService] createDestination - Données envoyées:', data);
      console.log('🚀 [DestinationService] createDestination - URL:', '/destinations');
      
      const response = await api.post('/destinations', data);
      
      console.log('✅ [DestinationService] createDestination - Réponse reçue:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ [DestinationService] createDestination - Erreur:', error);
      console.error('❌ [DestinationService] createDestination - Détails erreur:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers
        }
      });
      throw error;
    }
  }

  /**
   * Mettre à jour une destination
   */
  async updateDestination(id: number, data: Omit<DestinationUpdateData, 'id'>): Promise<Destination> {
    try {
      const response = await api.put(`/destinations/${id}`, data);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Supprimer une destination
   */
  async deleteDestination(id: number): Promise<void> {
    try {
      await api.delete(`/destinations/${id}`);
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Supprimer plusieurs destinations
   */
  async deleteDestinations(ids: number[]): Promise<void> {
    try {
      await api.post('/destinations/bulk-delete', { ids });
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer les réservations en attente pour une destination
   */
  async getPendingReservations(destinationId: number): Promise<any[]> {
    try {
      const response = await api.get(`/destinations/${destinationId}/pending/reservations`);
      return response.data.data || [];
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Assigner une réservation en attente à un voyage
   */
  async assignReservation(destinationId: number, reservationNumber: string, travelId: number): Promise<void> {
    try {
      await api.post(`/destinations/${destinationId}/pending/reservations/${reservationNumber}/assign/${travelId}`);
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer les manutentions en attente pour une destination
   */
  async getPendingHandling(destinationId: number): Promise<any[]> {
    try {
      const response = await api.get(`/destinations/${destinationId}/pending/handling`);
      return response.data.data || [];
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Assigner une manutention en attente à un voyage
   */
  async assignHandling(destinationId: number, travelId: number): Promise<void> {
    try {
      await api.post(`/destinations/${destinationId}/pending/handling/assign/${travelId}`);
    } catch (error) {
      
      throw error;
    }
  }
}

// Export d'une instance unique du service
export const destinationService = new DestinationService();
export default destinationService;
