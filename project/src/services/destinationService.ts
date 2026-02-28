import api, { PaginatedResponse, apiUtils } from './api';
import type { Destination } from '@/types';

export interface DestinationCreateData {
  code: string;
  city: string;
  classic_price: number;
  vip_price: number;
  phone?: string;
  toll?: number;
}

export interface DestinationUpdateData extends Partial<DestinationCreateData> {}

export const destinationService = {
  // Récupérer toutes les destinations
  getAll: async (params?: {
    query?: string;
    sort_by?: string;
    page?: number;
  }): Promise<PaginatedResponse<Destination>> => {
    try {
      const response = await api.get<PaginatedResponse<Destination>>('/destinations', {
        params
      });
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Récupérer une destination par ID
  getById: async (id: number): Promise<Destination> => {
    try {
      const response = await api.get<Destination>(`/destinations/${id}`);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Créer une nouvelle destination
  create: async (data: DestinationCreateData): Promise<Destination> => {
    try {
      const response = await api.post<Destination>('/destinations', data);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Mettre à jour une destination
  update: async (id: number, data: DestinationUpdateData): Promise<Destination> => {
    try {
      const response = await api.put<Destination>(`/destinations/${id}`, data);
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Supprimer une destination
  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/destinations/${id}`);
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Supprimer plusieurs destinations
  bulkDelete: async (ids: number[]): Promise<void> => {
    try {
      await api.post('/destinations/bulk-delete', { ids });
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  },

  // Récupérer les destinations pour la page d'accueil
  getHomeDestinations: async (): Promise<Destination[]> => {
    try {
      const response = await api.get<Destination[]>('/destinations/home');
      return response.data;
    } catch (error) {
      apiUtils.handleError(error);
      throw error;
    }
  }
};
