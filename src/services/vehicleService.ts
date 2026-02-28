import api from './api';
import type { Vehicle } from '@/types';

export interface VehicleCreateData {
  name: string;
  reg_number: string;
  seat_count: number;
  class_code: '1' | '2' | '3';
  has_left_tunnel?: boolean;
}

export interface VehicleUpdateData extends Partial<VehicleCreateData> {
  id: number;
}

export interface VehicleFilters {
  search?: string;
  class_code?: '1' | '2' | '3';
  page?: number;
  per_page?: number;
}

class VehicleService {
  /**
   * Récupérer la liste des véhicules avec filtres
   */
  async getVehicles(filters: VehicleFilters = {}): Promise<{ data: Vehicle[]; meta: any }> {
    try {
      const params = new URLSearchParams();
      
      if (filters.search) params.append('search', filters.search);
      if (filters.class_code) params.append('class_code', filters.class_code);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.per_page) params.append('per_page', filters.per_page.toString());

      const response = await api.get(`/vehicles?${params.toString()}`);
      return {
        data: response.data.data || [],
        meta: response.data
      };
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer un véhicule par son ID
   */
  async getVehicle(id: number): Promise<Vehicle> {
    try {
      const response = await api.get(`/vehicles/${id}`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Créer un nouveau véhicule
   */
  async createVehicle(data: VehicleCreateData): Promise<Vehicle> {
    try {
      console.log('🚀 [VehicleService] createVehicle - Données envoyées:', data);
      console.log('🚀 [VehicleService] createVehicle - URL:', '/vehicles');
      
      const response = await api.post('/vehicles', data);
      
      console.log('✅ [VehicleService] createVehicle - Réponse reçue:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ [VehicleService] createVehicle - Erreur:', error);
      console.error('❌ [VehicleService] createVehicle - Détails erreur:', {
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
   * Mettre à jour un véhicule
   */
  async updateVehicle(id: number, data: Omit<VehicleUpdateData, 'id'>): Promise<Vehicle> {
    try {
      const response = await api.put(`/vehicles/${id}`, data);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Supprimer un véhicule
   */
  async deleteVehicle(id: number): Promise<void> {
    try {
      await api.delete(`/vehicles/${id}`);
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Supprimer plusieurs véhicules
   */
  async deleteVehicles(ids: number[]): Promise<void> {
    try {
      await api.post('/vehicles/bulk-delete', { ids });
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Mettre à jour le statut tunnel d'un véhicule
   */
  async updateTunnelStatus(id: number, hasLeftTunnel: boolean): Promise<Vehicle> {
    try {
      const response = await api.put(`/vehicles/${id}`, {
        has_left_tunnel: hasLeftTunnel
      });
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer les véhicules par classe
   */
  async getVehiclesByClass(classCode: 'VIP' | 'CLS'): Promise<Vehicle[]> {
    try {
      const response = await this.getVehicles({ class_code: classCode });
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer les véhicules disponibles (non assignés à un voyage aujourd'hui)
   */
  async getAvailableVehicles(date?: string): Promise<Vehicle[]> {
    try {
      const params = new URLSearchParams();
      if (date) params.append('date', date);
      
      const response = await api.get(`/vehicles/available?${params.toString()}`);
      return response.data.data || [];
    } catch (error) {
      
      throw error;
    }
  }
}

// Export d'une instance unique du service
export const vehicleService = new VehicleService();
export default vehicleService;
