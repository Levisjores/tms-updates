import api from './api';

export interface ReservationStatusAction {
  action: 'activate' | 'delay' | 'cancel' | 'expire';
  reservationNumber: number;
  travelId: number;
  cancellerId?: number; // Requis pour l'annulation
}

export interface BulkStatusAction {
  action: 'delay' | 'cancel';
  reservationNumbers: number[];
  travelId: number;
  cancellerId?: number; // Requis pour l'annulation
}

class ReservationStatusService {
  /**
   * Activer une réservation (remettre en Active)
   */
  async activateReservation(travelId: number, reservationNumber: number): Promise<void> {
    try {
      console.log(`🔄 [ReservationStatusService] Activation de la réservation ${reservationNumber} pour le voyage ${travelId}`);
      
      const response = await api.post(`/travels/${travelId}/reservations/${reservationNumber}/activate`);
      
      console.log(`✅ [ReservationStatusService] Réservation ${reservationNumber} activée avec succès`);
      return response.data;
    } catch (error: any) {
      console.error(`❌ [ReservationStatusService] Erreur lors de l'activation de la réservation ${reservationNumber}:`, error);
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'activation de la réservation');
    }
  }

  /**
   * Désactiver/Reporter une réservation (mettre en Delayed)
   */
  async delayReservation(travelId: number, reservationNumber: number): Promise<void> {
    try {
      console.log(`🔄 [ReservationStatusService] Désactivation de la réservation ${reservationNumber} pour le voyage ${travelId}`);
      
      const response = await api.post(`/travels/${travelId}/reservations/${reservationNumber}/delay`);
      
      console.log(`✅ [ReservationStatusService] Réservation ${reservationNumber} désactivée avec succès`);
      return response.data;
    } catch (error: any) {
      console.error(`❌ [ReservationStatusService] Erreur lors de la désactivation de la réservation ${reservationNumber}:`, error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la désactivation de la réservation');
    }
  }

  /**
   * Annuler une réservation (mettre en Cancelled)
   */
  async cancelReservation(travelId: number, reservationNumber: number): Promise<void> {
    try {
      console.log(`🔄 [ReservationStatusService] Annulation de la réservation ${reservationNumber} pour le voyage ${travelId}`);
      
      const response = await api.post(`/travels/${travelId}/reservations/${reservationNumber}/cancel`);
      
      console.log(`✅ [ReservationStatusService] Réservation ${reservationNumber} annulée avec succès`);
      return response.data;
    } catch (error: any) {
      console.error(`❌ [ReservationStatusService] Erreur lors de l'annulation de la réservation ${reservationNumber}:`, error);
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'annulation de la réservation');
    }
  }

  /**
   * Désactiver plusieurs réservations en masse (mettre en Delayed)
   */
  async delayReservationsBulk(travelId: number, reservationNumbers: number[]): Promise<void> {
    try {
      console.log(`🔄 [ReservationStatusService] Désactivation en masse de ${reservationNumbers.length} réservations pour le voyage ${travelId}`);
      
      const response = await api.post(`/travels/${travelId}/reservations/bulk-delete`, {
        numbers: reservationNumbers.join(',')
      });
      
      console.log(`✅ [ReservationStatusService] ${reservationNumbers.length} réservations désactivées avec succès`);
      return response.data;
    } catch (error: any) {
      console.error(`❌ [ReservationStatusService] Erreur lors de la désactivation en masse:`, error);
      throw new Error(error.response?.data?.message || 'Erreur lors de la désactivation en masse des réservations');
    }
  }

  /**
   * Obtenir le label du statut
   */
  getStatusLabel(status: string | number): string {
    switch (String(status)) {
      case '0':
      case 'Active':
        return 'Active';
      case '1':
      case 'Delayed':
        return 'Désactivée';
      case '2':
      case 'Cancelled':
        return 'Annulée';
      case '3':
      case 'Expired':
        return 'Expirée';
      default:
        return status.toString();
    }
  }

  /**
   * Obtenir la classe CSS du statut
   */
  getStatusClass(status: string | number): string {
    switch (String(status)) {
      case '0':
      case 'Active':
        return 'bg-green-900 text-green-300 border border-green-700';
      case '1':
      case 'Delayed':
        return 'bg-yellow-900 text-yellow-300 border border-yellow-700';
      case '2':
      case 'Cancelled':
        return 'bg-red-900 text-red-300 border border-red-700';
      case '3':
      case 'Expired':
        return 'bg-gray-900 text-gray-300 border border-gray-700';
      default:
        return 'bg-gray-900 text-gray-300 border border-gray-700';
    }
  }

  /**
   * Obtenir l'icône du statut
   */
  getStatusIcon(status: string | number): string {
    switch (String(status)) {
      case '0':
      case 'Active':
        return 'check-circle';
      case '1':
      case 'Delayed':
        return 'clock';
      case '2':
      case 'Cancelled':
        return 'x-circle';
      case '3':
      case 'Expired':
        return 'exclamation-triangle';
      default:
        return 'question-mark-circle';
    }
  }

  /**
   * Vérifier si une action est possible sur un statut
   */
  canPerformAction(currentStatus: string | number, action: string): boolean {
    const status = String(currentStatus);
    
    switch (action) {
      case 'activate':
        return status === '1' || status === 'Delayed' || status === '2' || status === 'Cancelled'; // Les réservations désactivées ou annulées peuvent être réactivées
      case 'delay':
        return status === '0' || status === 'Active'; // Seulement les réservations actives peuvent être désactivées
      case 'cancel':
        return status === '0' || status === 'Active' || status === '1' || status === 'Delayed'; // Active et Delayed peuvent être annulées
      case 'expire':
        return false; // L'expiration est automatique, pas manuelle
      default:
        return false;
    }
  }
}

export default new ReservationStatusService();
