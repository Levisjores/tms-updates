import { api } from './api';
import type { Reservation } from '@/types';

export interface CreateBonusTicketData {
  customer_id: number;
  travel_id: number;
  seat_number: number;
  type: 'Bonus';
  remaining: number;
  refund_status: 'None';
  hostess_id: number;
}

export interface UpdateBonusTicketData {
  customer_id?: number;
  seat_number?: number;
  notes?: string | null;
}

class BonusTicketService {
  /**
   * Créer un nouveau ticket bonus
   */
  async createBonusTicket(travelId: number, data: CreateBonusTicketData): Promise<Reservation> {
    try {
      console.log('🔄 [BonusTicketService] createBonusTicket - Début', { travelId, data });
      
      const response = await api.post(`/travels/${travelId}/bonus-tickets`, data);
      
      console.log('✅ [BonusTicketService] createBonusTicket - Succès', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ [BonusTicketService] createBonusTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du ticket bonus');
    }
  }

  /**
   * Récupérer tous les tickets bonus d'un voyage
   */
  async getBonusTickets(travelId: number): Promise<Reservation[]> {
    try {
      console.log('🔄 [BonusTicketService] getBonusTickets - Début', { travelId });
      
      const response = await api.get(`/travels/${travelId}/bonus-tickets`);
      
      console.log('✅ [BonusTicketService] getBonusTickets - Succès', response.data);
      return response.data.data || [];
    } catch (error: any) {
      console.error('❌ [BonusTicketService] getBonusTickets - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors du chargement des tickets bonus');
    }
  }

  /**
   * Récupérer un ticket bonus par son ID
   */
  async getBonusTicket(travelId: number, ticketId: number): Promise<Reservation> {
    try {
      console.log('🔄 [BonusTicketService] getBonusTicket - Début', { travelId, ticketId });
      
      const response = await api.get(`/travels/${travelId}/bonus-tickets/${ticketId}`);
      
      console.log('✅ [BonusTicketService] getBonusTicket - Succès', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ [BonusTicketService] getBonusTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors du chargement du ticket bonus');
    }
  }

  /**
   * Mettre à jour un ticket bonus
   */
  async updateBonusTicket(travelId: number, ticketId: number, data: UpdateBonusTicketData): Promise<Reservation> {
    try {
      console.log('🔄 [BonusTicketService] updateBonusTicket - Début', { travelId, ticketId, data });
      
      const response = await api.put(`/travels/${travelId}/bonus-tickets/${ticketId}`, data);
      
      console.log('✅ [BonusTicketService] updateBonusTicket - Succès', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ [BonusTicketService] updateBonusTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du ticket bonus');
    }
  }

  /**
   * Supprimer un ticket bonus
   */
  async deleteBonusTicket(travelId: number, ticketId: number): Promise<void> {
    try {
      console.log('🔄 [BonusTicketService] deleteBonusTicket - Début', { travelId, ticketId });
      
      await api.delete(`/travels/${travelId}/bonus-tickets/${ticketId}`);
      
      console.log('✅ [BonusTicketService] deleteBonusTicket - Succès');
    } catch (error: any) {
      console.error('❌ [BonusTicketService] deleteBonusTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du ticket bonus');
    }
  }

  /**
   * Supprimer plusieurs tickets bonus
   */
  async deleteManyBonusTickets(travelId: number, ticketIds: number[]): Promise<void> {
    try {
      console.log('🔄 [BonusTicketService] deleteManyBonusTickets - Début', { travelId, ticketIds });
      
      await api.post(`/travels/${travelId}/bonus-tickets/bulk-delete`, {
        ids: ticketIds
      });
      
      console.log('✅ [BonusTicketService] deleteManyBonusTickets - Succès');
    } catch (error: any) {
      console.error('❌ [BonusTicketService] deleteManyBonusTickets - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression des tickets bonus');
    }
  }

  /**
   * Imprimer un ticket bonus
   */
  async printBonusTicket(travelId: number, ticketNumber: number): Promise<Blob> {
    try {
      console.log('🔄 [BonusTicketService] printBonusTicket - Début', { travelId, ticketNumber });
      
      const response = await api.get(`/travels/${travelId}/tickets/bonus`, {
        params: { numbers: ticketNumber },
        responseType: 'blob'
      });
      
      console.log('✅ [BonusTicketService] printBonusTicket - Succès');
      return response.data;
    } catch (error: any) {
      console.error('❌ [BonusTicketService] printBonusTicket - Erreur:', error);
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'impression du ticket bonus');
    }
  }
}

export const bonusTicketService = new BonusTicketService();