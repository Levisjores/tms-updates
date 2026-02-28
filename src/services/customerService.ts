import api from './api';
import type { Customer } from '@/types';

export interface CustomerCreateData {
  name: string;
  first_name?: string;
  nic_number?: string;
  nic_type?: 'None' | 'NIC' | 'Recipe' | 'Passeport';
  phone?: string;
}

export interface CustomerUpdateData extends Partial<CustomerCreateData> {
  id: number;
}

export interface CustomerFilters {
  search?: string;
  nic_type?: string;
  page?: number;
  per_page?: number;
}

class CustomerService {
  /**
   * Récupérer la liste des clients avec filtres
   */
  async getCustomers(filters: CustomerFilters = {}): Promise<{ data: Customer[]; meta: any }> {
    try {
      const params = new URLSearchParams();
      
      // Le backend attend 'query' et non 'search'
      if (filters.search) params.append('query', filters.search);
      if (filters.nic_type) params.append('nic_type', filters.nic_type);
      if (filters.page) params.append('page', filters.page.toString());
      // si on cherche, on force un per_page élevé (backend limitera à sa valeur max)
      if (filters.search && !filters.per_page) {
        params.append('per_page', '500');
      } else if (filters.per_page) {
        params.append('per_page', filters.per_page.toString());
      }

      const response = await api.get(`/customers?${params.toString()}`);
      return {
        data: response.data.data || [],
        meta: response.data
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Récupérer un client par son ID
   */
  async getCustomer(id: number): Promise<Customer> {
    try {
      const response = await api.get(`/customers/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Créer un nouveau client
   */
  async createCustomer(data: CustomerCreateData): Promise<Customer> {
    try {
      console.log('🚀 Création client via API:', data);
      
      const response = await api.post('/customers', data);
      
      console.log('✅ Réponse API création client:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur API création client:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        requestData: data
      });
      throw error;
    }
  }

  /**
   * Mettre à jour un client
   */
  async updateCustomer(data: CustomerUpdateData): Promise<Customer> {
    try {
      const { id, ...updateData } = data;
      const response = await api.put(`/customers/${id}`, updateData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Supprimer un client
   */
  async deleteCustomer(id: number): Promise<void> {
    try {
      await api.delete(`/customers/${id}`);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Supprimer plusieurs clients
   */
  async deleteCustomers(ids: number[]): Promise<void> {
    try {
      await api.post('/customers/bulk-delete', { ids });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Rechercher des clients par nom ou téléphone
   */
  async searchCustomers(query: string): Promise<Customer[]> {
    try {
      const response = await this.getCustomers({ search: query });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Vérifier si un numéro NIC existe déjà
   */
  async checkNicNumber(nicNumber: string, excludeId?: number): Promise<boolean> {
    try {
      const params = new URLSearchParams();
      params.append('nic_number', nicNumber);
      if (excludeId) params.append('exclude_id', excludeId.toString());
      
      const response = await api.get(`/customers/check-nic?${params.toString()}`);
      return response.data.exists;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Récupérer les clients récents (dernières 24h)
   */
  async getRecentCustomers(): Promise<Customer[]> {
    try {
      const response = await api.get('/customers/recent');
      return response.data.data || [];
    } catch (error) {
      throw error;
    }
  }
}

// Export d'une instance unique du service
export const customerService = new CustomerService();
export default customerService;
