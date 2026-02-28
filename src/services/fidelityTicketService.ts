import { api } from './api';
import type { Reservation } from '@/types';

export interface CreateFidelityTicketData {
  customer_id: number;
  travel_id: number;
  seat_number: number;
  type: 'Fidelity';
  remaining: number;
  refund_status: 'None';
  hostess_id: number;
}

export interface UpdateFidelityTicketData {
  customer_id?: number;
  seat_number?: number;
  notes?: string | null;
}

class FidelityTicketService {
  /**
   * Créer un nouveau ticket de fidélité
   */
  async createFidelityTicket(travelId: number, data: CreateFidelityTicketData): Promise<Reservation> {
    try {
      console.log('🔄 [FidelityTicketService] createFidelityTicket - Début', { travelId, data });
      
      const response = await api.post(`/travels/${travelId}/fidelity-tickets`, data);
      
      console.log('✅ [FidelityTicketService] createFidelityTicket - Succès', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ [FidelityTicketService] createFidelityTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du ticket de fidélité');
    }
  }

  /**
   * Récupérer tous les tickets de fidélité d'un voyage
   */
  async getFidelityTickets(travelId: number): Promise<Reservation[]> {
    try {
      console.log('🔄 [FidelityTicketService] getFidelityTickets - Début', { travelId });
      
      const response = await api.get(`/travels/${travelId}/fidelity-tickets`);
      
      console.log('✅ [FidelityTicketService] getFidelityTickets - Succès', response.data);
      return response.data.data || [];
    } catch (error: any) {
      console.error('❌ [FidelityTicketService] getFidelityTickets - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors du chargement des tickets de fidélité');
    }
  }

  /**
   * Récupérer un ticket de fidélité par son ID
   */
  async getFidelityTicket(travelId: number, ticketId: number): Promise<Reservation> {
    try {
      console.log('🔄 [FidelityTicketService] getFidelityTicket - Début', { travelId, ticketId });
      
      const response = await api.get(`/travels/${travelId}/fidelity-tickets/${ticketId}`);
      
      console.log('✅ [FidelityTicketService] getFidelityTicket - Succès', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ [FidelityTicketService] getFidelityTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors du chargement du ticket de fidélité');
    }
  }

  /**
   * Mettre à jour un ticket de fidélité
   */
  async updateFidelityTicket(travelId: number, ticketId: number, data: UpdateFidelityTicketData): Promise<Reservation> {
    try {
      console.log('🔄 [FidelityTicketService] updateFidelityTicket - Début', { travelId, ticketId, data });
      
      const response = await api.put(`/travels/${travelId}/fidelity-tickets/${ticketId}`, data);
      
      console.log('✅ [FidelityTicketService] updateFidelityTicket - Succès', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ [FidelityTicketService] updateFidelityTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du ticket de fidélité');
    }
  }

  /**
   * Supprimer un ticket de fidélité
   */
  async deleteFidelityTicket(travelId: number, ticketId: number): Promise<void> {
    try {
      console.log('🔄 [FidelityTicketService] deleteFidelityTicket - Début', { travelId, ticketId });
      
      await api.delete(`/travels/${travelId}/fidelity-tickets/${ticketId}`);
      
      console.log('✅ [FidelityTicketService] deleteFidelityTicket - Succès');
    } catch (error: any) {
      console.error('❌ [FidelityTicketService] deleteFidelityTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du ticket de fidélité');
    }
  }

  /**
   * Supprimer plusieurs tickets de fidélité
   */
  async deleteManyFidelityTickets(travelId: number, ticketIds: number[]): Promise<void> {
    try {
      console.log('🔄 [FidelityTicketService] deleteManyFidelityTickets - Début', { travelId, ticketIds });
      
      await api.post(`/travels/${travelId}/fidelity-tickets/bulk-delete`, {
        ids: ticketIds
      });
      
      console.log('✅ [FidelityTicketService] deleteManyFidelityTickets - Succès');
    } catch (error: any) {
      console.error('❌ [FidelityTicketService] deleteManyFidelityTickets - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression des tickets de fidélité');
    }
  }

  /**
   * Imprimer un ticket de fidélité
   */
  async printFidelityTicket(travelId: number, ticketNumber: number): Promise<Blob> {
    try {
      console.log('🔄 [FidelityTicketService] printFidelityTicket - Début', { travelId, ticketNumber });
      
      const response = await api.get(`/travels/${travelId}/tickets/fidelity`, {
        params: { numbers: ticketNumber },
        responseType: 'blob'
      });
      
      console.log('✅ [FidelityTicketService] printFidelityTicket - Succès');
      return response.data;
    } catch (error: any) {
      console.error('❌ [FidelityTicketService] printFidelityTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'impression du ticket de fidélité');
    }
  }
}

export const fidelityTicketService = new FidelityTicketService();