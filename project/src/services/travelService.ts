import api, { PaginatedResponse, apiUtils } from './api';
import type { Travel } from '@/types';

export interface TravelCreateData {
  number: number;
  departure_at: string;
  destination_id: number;
  vehicle_id: number;
  driver_id: number;
  status?: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
}

export interface TravelUpdateData extends Partial<TravelCreateData> {}

export const travelService = {
  // Récupérer tous les voyages
  getAll: async (params?: {
    query?: string;
    sort_by?: string;
    page?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
  }): Promise<PaginatedResponse<Travel>> => {
    try {
      const response = await api.get<PaginatedResponse<Travel>>('/travels', {
        params
      });
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Récupérer un voyage par ID
  getById: async (id: number): Promise<Travel> => {
    try {
      const response = await api.get<Travel>(`/travels/${id}`);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Créer un nouveau voyage
  create: async (data: TravelCreateData): Promise<Travel> => {
    try {
      const response = await api.post<Travel>('/travels', data);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Mettre à jour un voyage
  update: async (id: number, data: TravelUpdateData): Promise<Travel> => {
    try {
      const response = await api.put<Travel>(`/travels/${id}`, data);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Supprimer un voyage
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/travels/${id}`);
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Supprimer plusieurs voyages
  bulkDelete: async (ids: number[]): Promise<void> => {
    try {
      await api.post('/travels/bulk-delete', { ids });
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Récupérer le statut d'un voyage
  getStatus: async (id: number): Promise<{ status: string }> => {
    try {
      const response = await api.get<{ status: string }>(`/travels/${id}/status`);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Mettre à jour le statut tunnel du véhicule
  updateVehicleTunnelStatus: async (id: number, tunnelStatus: boolean): Promise<void> => {
    try {
      await api.post(`/travels/${id}/vehicle/tunnel-status`, { tunnel_status: tunnelStatus });
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Générer des documents
  generateRoadSlip: async (id: number): Promise<Blob> => {
    try {
      const response = await api.get(`/travels/${id}/slip/road`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  generateHandlingSlip: async (id: number): Promise<Blob> => {
    try {
      const response = await api.get(`/travels/${id}/slip/handling`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  }
};
