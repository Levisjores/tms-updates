import api, { PaginatedResponse, apiUtils } from './api';
import type { Vehicle } from '@/types';

export interface VehicleCreateData {
  name: string;
  registration: string;
  class: 'VIP' | 'CLS';
  seats: number;
}

export interface VehicleUpdateData extends Partial<VehicleCreateData> {}

export const vehicleService = {
  // Récupérer tous les véhicules
  getAll: async (params?: {
    query?: string;
    sort_by?: string;
    page?: number;
  }): Promise<PaginatedResponse<Vehicle>> => {
    try {
      const response = await api.get<PaginatedResponse<Vehicle>>('/vehicles', {
        params
      });
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Récupérer un véhicule par ID
  getById: async (id: number): Promise<Vehicle> => {
    try {
      const response = await api.get<Vehicle>(`/vehicles/${id}`);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Créer un nouveau véhicule
  create: async (data: VehicleCreateData): Promise<Vehicle> => {
    try {
      const response = await api.post<Vehicle>('/vehicles', data);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Mettre à jour un véhicule
  update: async (id: number, data: VehicleUpdateData): Promise<Vehicle> => {
    try {
      const response = await api.put<Vehicle>(`/vehicles/${id}`, data);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Supprimer un véhicule
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/vehicles/${id}`);
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Supprimer plusieurs véhicules
  bulkDelete: async (ids: number[]): Promise<void> => {
    try {
      await api.post('/vehicles/bulk-delete', { ids });
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  }
};
