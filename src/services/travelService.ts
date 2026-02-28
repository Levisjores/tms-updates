import api from './api';
import type { Travel, Destination, Vehicle, Driver } from '@/types';

export interface TravelCreateData {
  number: number;
  departure_at: string;
  destination_id: number;
  vehicle_id: number;
  driver_id: number;
}

export interface TravelUpdateData extends Partial<TravelCreateData> {
  id: number;
}

export interface TravelFilters {
  today?: boolean;
  future?: boolean;
  search?: string;
  released?: boolean | string;
  page?: number;
  per_page?: number;
}

class TravelService {
  /**
   * Récupérer la liste des voyages avec filtres
   */
  async getTravels(filters: TravelFilters = {}): Promise<{ data: Travel[]; meta: any }> {
    try {
      const params = new URLSearchParams();
      
      if (filters.today) params.append('today', 'true');
      if (filters.future) params.append('future', 'true');
      if (filters.search) params.append('search', filters.search);
      if (filters.released !== undefined) {
        params.append('released', String(filters.released));
      }
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.per_page) params.append('per_page', filters.per_page.toString());

      const url = `/travels?${params.toString()}`;
      const response = await api.get(url);
      
      return {
        data: response.data.data || [],
        meta: response.data
      };
    } catch (error: any) {
      console.error('❌ Service: erreur API:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  }

  /**
   * Récupérer un voyage par son ID
   */
  async getTravel(id: number): Promise<Travel> {
    try {
      const response = await api.get(`/travels/${id}`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Créer un nouveau voyage
   */
  async createTravel(data: TravelCreateData): Promise<Travel> {
    try {
      const response = await api.post('/travels', data);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Mettre à jour un voyage
   */
  async updateTravel(data: TravelUpdateData): Promise<Travel> {
    try {
      const { id, ...updateData } = data;
      
      console.log('🔍 Debug service updateTravel:', {
        data,
        id,
        updateData,
        idType: typeof id,
        url: `/travels/${id}`
      });
      
      const response = await api.put(`/travels/${id}`, updateData);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur service updateTravel:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        requestData: data
      });
      
      throw error;
    }
  }

  /**
   * Supprimer un voyage
   */
  async deleteTravel(id: number): Promise<void> {
    try {
      await api.delete(`/travels/${id}`);
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Supprimer plusieurs voyages
   */
  async deleteTravels(ids: number[]): Promise<void> {
    try {
      await api.post('/travels/bulk-delete', { ids });
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer le statut d'un voyage
   */
  async getTravelStatus(id: number): Promise<any> {
    try {
      const response = await api.get(`/travels/${id}/status`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Générer les bordereaux de route
   */
  async generateRoadSlip(id: number): Promise<Blob> {
    try {
      const response = await api.get(`/travels/${id}/slip/road`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Générer les bordereaux de manutention
   */
  async generateHandlingSlip(id: number): Promise<Blob> {
    try {
      const response = await api.get(`/travels/${id}/slip/handling`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Générer les tickets de bus
   */
  async generateBusTickets(id: number): Promise<Blob> {
    try {
      const response = await api.get(`/travels/${id}/tickets/bus`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Mettre à jour le statut tunnel du véhicule
   */
  async updateVehicleTunnelStatus(id: number, status: boolean): Promise<any> {
    try {
      const response = await api.post(`/travels/${id}/vehicle/tunnel-status`, {
        has_left_tunnel: status
      });
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Libérer un voyage
   */
  async releaseTravel(id: number): Promise<Travel> {
    try {
      const response = await api.post(`/travels/${id}/release`);
      return response.data.travel;
    } catch (error) {
      console.error('❌ Erreur lors de la libération du voyage:', error);
      throw error;
    }
  }

  /**
   * Annuler la libération d'un voyage
   */
  async unreleaseTravel(id: number): Promise<Travel> {
    try {
      const response = await api.post(`/travels/${id}/unrelease`);
      return response.data.travel;
    } catch (error) {
      console.error('❌ Erreur lors de l\'annulation de la libération:', error);
      throw error;
    }
  }
}

// Export d'une instance unique du service
export const travelService = new TravelService();
export default travelService;

