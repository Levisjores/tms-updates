import api, { PaginatedResponse, apiUtils } from './api';
import type { Driver } from '@/types';

export interface DriverCreateData {
  name: string;
  first_name: string;
  phone?: string;
  license_number?: string;
}

export interface DriverUpdateData extends Partial<DriverCreateData> {}

export const driverService = {
  // Récupérer tous les conducteurs
  getAll: async (params?: {
    query?: string;
    sort_by?: string;
    page?: number;
  }): Promise<PaginatedResponse<Driver>> => {
    try {
      const response = await api.get<PaginatedResponse<Driver>>('/drivers', {
        params
      });
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Récupérer un conducteur par ID
  getById: async (id: number): Promise<Driver> => {
    try {
      const response = await api.get<Driver>(`/drivers/${id}`);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Créer un nouveau conducteur
  create: async (data: DriverCreateData): Promise<Driver> => {
    try {
      const response = await api.post<Driver>('/drivers', data);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Mettre à jour un conducteur
  update: async (id: number, data: DriverUpdateData): Promise<Driver> => {
    try {
      const response = await api.put<Driver>(`/drivers/${id}`, data);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Supprimer un conducteur
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/drivers/${id}`);
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Supprimer plusieurs conducteurs
  bulkDelete: async (ids: number[]): Promise<void> => {
    try {
      await api.post('/drivers/bulk-delete', { ids });
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  }
};
