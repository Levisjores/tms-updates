import api from './api';
import type { Driver } from '@/types';

export interface DriverCreateData {
  name: string;
  first_name: string;
  license_number?: string;
}

export interface DriverUpdateData extends Partial<DriverCreateData> {
  id: number;
}

export interface DriverFilters {
  search?: string;
  page?: number;
  per_page?: number;
}

class DriverService {
  /**
   * Récupérer la liste des chauffeurs avec filtres
   */
  async getDrivers(filters: DriverFilters = {}): Promise<{ data: Driver[]; meta: any }> {
    try {
      const params = new URLSearchParams();
      
      // Le backend attend 'query' et non 'search'
      if (filters.search) params.append('query', filters.search);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.per_page) params.append('per_page', filters.per_page.toString());

      const response = await api.get(`/drivers?${params.toString()}`);
      return {
        data: response.data.data || [],
        meta: response.data
      };
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer un chauffeur par son ID
   */
  async getDriver(id: number): Promise<Driver> {
    try {
      const response = await api.get(`/drivers/${id}`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Créer un nouveau chauffeur
   */
  async createDriver(data: DriverCreateData): Promise<Driver> {
    try {
      console.log('🚗 [DRIVER_SERVICE] Création chauffeur avec données:', data);
      const response = await api.post('/drivers', data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [DRIVER_SERVICE] Erreur création chauffeur:', error);
      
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
   * Mettre à jour un chauffeur
   */
  async updateDriver(data: DriverUpdateData): Promise<Driver> {
    try {
      const { id, ...updateData } = data;
      console.log('🚗 [DRIVER_SERVICE] Mise à jour chauffeur:', id, 'avec données:', updateData);
      const response = await api.put(`/drivers/${id}`, updateData);
      return response.data;
    } catch (error: any) {
      console.error('❌ [DRIVER_SERVICE] Erreur mise à jour chauffeur:', error);
      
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
   * Supprimer un chauffeur
   */
  async deleteDriver(id: number): Promise<void> {
    try {
      await api.delete(`/drivers/${id}`);
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Supprimer plusieurs chauffeurs
   */
  async deleteDrivers(ids: number[]): Promise<void> {
    try {
      await api.post('/drivers/bulk-delete', { ids });
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Rechercher des chauffeurs par nom ou prénom
   */
  async searchDrivers(query: string): Promise<Driver[]> {
    try {
      const response = await this.getDrivers({ search: query });
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer les chauffeurs disponibles (non assignés à un voyage aujourd'hui)
   */
  async getAvailableDrivers(date?: string): Promise<Driver[]> {
    try {
      const params = new URLSearchParams();
      if (date) params.append('date', date);
      
      const response = await api.get(`/drivers/available?${params.toString()}`);
      return response.data.data || [];
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Vérifier si un numéro de permis existe déjà
   */
  async checkLicenseNumber(licenseNumber: string, excludeId?: number): Promise<boolean> {
    try {
      const params = new URLSearchParams();
      params.append('license_number', licenseNumber);
      if (excludeId) params.append('exclude_id', excludeId.toString());
      
      const response = await api.get(`/drivers/check-license?${params.toString()}`);
      return response.data.exists;
    } catch (error) {
      
      throw error;
    }
  }
}

// Export d'une instance unique du service
export const driverService = new DriverService();
export default driverService;
