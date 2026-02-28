import api from './api';
import type { Reservation, Customer } from '@/types';

export interface ReservationCreateData {
  customer_id: number;
  hostess_id: number;
  remaining: number;
  refund_status?: string;
}

export interface ReservationUpdateData extends Partial<ReservationCreateData> {
  id: number;
}

export interface ReservationFilters {
  search?: string;
  type?: 'Normal' | 'Fidelity' | 'Bonus';
  page?: number;
  per_page?: number;
}

class ReservationService {
  /**
   * Récupérer toutes les réservations (pour la vue globale)
   */
  async getAllReservations(filters: ReservationFilters = {}): Promise<{ data: Reservation[]; meta: any }> {
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.type) params.append('type', filters.type);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.per_page) params.append('per_page', filters.per_page.toString());

      const response = await api.get(`/reservations?${params.toString()}`);
      return {
        data: response.data.data || [],
        meta: response.data
      };
    } catch (error) {
      console.error('❌ Erreur lors du chargement de toutes les réservations:', error);
      throw error;
    }
  }

  /**
   * Récupérer la liste des réservations pour un voyage
   */
  async getTravelReservations(travelId: number, filters: ReservationFilters = {}): Promise<{ data: Reservation[]; meta: any }> {
    try {
      const params = new URLSearchParams();
      
      if (filters.search) params.append('search', filters.search);
      if (filters.type) params.append('type', filters.type);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.per_page) params.append('per_page', filters.per_page.toString());

      const response = await api.get(`/travels/${travelId}/reservations?${params.toString()}`);
      return {
        data: response.data.data || [],
        meta: response.data
      };
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Récupérer une réservation par son ID
   */
  async getReservation(travelId: number, reservationId: number): Promise<Reservation> {
    try {
      const response = await api.get(`/travels/${travelId}/reservations/${reservationId}`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Créer une nouvelle réservation
   */
  async createReservation(travelId: number, data: ReservationCreateData): Promise<Reservation> {
    try {
      console.log('🚀 Création de réservation:', {
        travelId,
        data,
        url: `/travels/${travelId}/reservations`
      });
      
      const response = await api.post(`/travels/${travelId}/reservations`, data);
      
      console.log('✅ Réservation créée avec succès:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur lors de la création de réservation:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        requestData: {
          travelId,
          data
        }
      });
      
      throw error;
    }
  }

  /**
   * Mettre à jour une réservation existante
   */
  async updateReservation(travelId: number, reservationNumber: number, data: any): Promise<Reservation> {
    try {
      console.log('🔄 Mise à jour de réservation:', {
        travelId,
        reservationNumber,
        data,
        url: `/travels/${travelId}/reservations/${reservationNumber}`
      });
      
      const response = await api.put(`/travels/${travelId}/reservations/${reservationNumber}`, data);
      
      console.log('✅ Réservation mise à jour avec succès:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur lors de la mise à jour de réservation:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        requestData: {
          travelId,
          reservationNumber,
          data
        }
      });
      
      throw error;
    }
  }

  /**
   * Vérifier si un utilisateur existe
   */
  async checkUserExists(userId: number): Promise<boolean> {
    try {
      const response = await api.get(`/users/${userId}`);
      return response.status === 200;
    } catch (error) {
      console.error('❌ Utilisateur non trouvé:', userId);
      return false;
    }
  }

  /**
   * Vérifier si un client existe
   */
  async checkCustomerExists(customerId: number): Promise<boolean> {
    try {
      const response = await api.get(`/customers/${customerId}`);
      return response.status === 200;
    } catch (error) {
      console.error('❌ Client non trouvé:', customerId);
      return false;
    }
  }

  /**
   * Tester la validation des données avant création
   */
  async validateReservationData(travelId: number, data: ReservationCreateData): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    // Vérifier que les champs requis sont présents
    if (!data.customer_id) {
      errors.push('customer_id est requis');
    }
    
    if (!data.hostess_id) {
      errors.push('hostess_id est requis');
    }
    
    if (data.remaining === undefined || data.remaining === null) {
      errors.push('remaining est requis');
    }
    
    // Vérifier que remaining est un nombre positif
    if (data.remaining < 0) {
      errors.push('remaining doit être positif');
    }
    
    // Vérifier que les IDs sont des nombres
    if (typeof data.customer_id !== 'number' || data.customer_id <= 0) {
      errors.push('customer_id doit être un nombre positif');
    }
    
    if (typeof data.hostess_id !== 'number' || data.hostess_id <= 0) {
      errors.push('hostess_id doit être un nombre positif');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }


  /**
   * Supprimer une réservation
   */
  async deleteReservation(travelId: number, reservationNumber: number): Promise<void> {
    try {
      await api.delete(`/travels/${travelId}/reservations/${reservationNumber}`);
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Supprimer plusieurs réservations
   */
  async deleteReservations(travelId: number, reservationIds: number[]): Promise<void> {
    try {
      await api.post(`/travels/${travelId}/reservations/bulk-delete`, { ids: reservationIds });
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Activer une réservation
   */
  async activateReservation(travelId: number, reservationNumber: number): Promise<Reservation> {
    try {
      const response = await api.post(`/travels/${travelId}/reservations/${reservationNumber}/activate`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Reporter une réservation
   */
  async delayReservation(travelId: number, reservationNumber: number): Promise<Reservation> {
    try {
      const response = await api.post(`/travels/${travelId}/reservations/${reservationNumber}/delay`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Annuler une réservation
   */
  async cancelReservation(travelId: number, reservationNumber: number): Promise<Reservation> {
    try {
      const response = await api.post(`/travels/${travelId}/reservations/${reservationNumber}/cancel`);
      return response.data;
    } catch (error) {
      
      throw error;
    }
  }

  /**
   * Vérifier les sièges disponibles pour un voyage
   */
  async getAvailableSeats(travelId: number): Promise<number[]> {
    try {
      const response = await api.get(`/travels/${travelId}/available-seats`);
      return response.data.available_seats || [];
    } catch (error) {
      
      throw error;
    }
  }
}

// Export d'une instance unique du service
export const reservationService = new ReservationService();
export default reservationService;

