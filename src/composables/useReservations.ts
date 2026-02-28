import { ref, computed } from 'vue';
import reservationService from '@/services/reservationService';
import customerService from '@/services/customerService';
import type { Reservation, Customer } from '@/types';

export function useReservations(travelId?: number) {
  // État
  const reservations = ref<Reservation[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Computed
  const reservationCount = computed(() => reservations.value.length);
  
  const totalRevenue = computed(() => {
    return reservations.value.reduce((total, reservation) => {
      return total + (reservation.remaining || 0);
    }, 0);
  });

  const reservationsByType = computed(() => {
    const types = { Normal: 0, Fidelity: 0, Bonus: 0 };
    reservations.value.forEach(reservation => {
      if (reservation.type in types) {
        types[reservation.type as keyof typeof types]++;
      }
    });
    return types;
  });

  // Actions
  const fetchReservations = async (id?: number) => {
    const targetTravelId = id || travelId;
    if (!targetTravelId) {
      
      return;
    }

    loading.value = true;
    error.value = null;

    try {
      const response = await reservationService.getTravelReservations(targetTravelId);
      reservations.value = response.data;
      
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur lors du chargement des réservations';
      
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const createReservation = async (data: any) => {
    if (!travelId) {
      throw new Error('ID de voyage requis pour créer une réservation');
    }

    loading.value = true;
    error.value = null;

    try {
      const newReservation = await reservationService.createReservation(travelId, data);
      reservations.value.push(newReservation);
      
      return newReservation;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur lors de la création de la réservation';
      
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateReservation = async (reservationId: number, data: any) => {
    if (!travelId) {
      throw new Error('ID de voyage requis pour mettre à jour une réservation');
    }

    loading.value = true;
    error.value = null;

    try {
      const updatedReservation = await reservationService.updateReservation(travelId, reservationId, data);
      const index = reservations.value.findIndex(r => r.id === reservationId);
      if (index !== -1) {
        reservations.value[index] = updatedReservation;
      }
      
      return updatedReservation;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la réservation';
      
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteReservation = async (reservationId: number) => {
    if (!travelId) {
      throw new Error('ID de voyage requis pour supprimer une réservation');
    }

    loading.value = true;
    error.value = null;

    try {
      await reservationService.deleteReservation(travelId, reservationId);
      const index = reservations.value.findIndex(r => r.id === reservationId);
      if (index !== -1) {
        reservations.value.splice(index, 1);
      }
      
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur lors de la suppression de la réservation';
      
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const activateReservation = async (reservationNumber: number) => {
    if (!travelId) {
      throw new Error('ID de voyage requis pour activer une réservation');
    }

    try {
      const activatedReservation = await reservationService.activateReservation(travelId, reservationNumber);
      const index = reservations.value.findIndex(r => r.number === reservationNumber);
      if (index !== -1) {
        reservations.value[index] = activatedReservation;
      }
      
      return activatedReservation;
    } catch (err) {
      
      throw err;
    }
  };

  const cancelReservation = async (reservationNumber: number) => {
    if (!travelId) {
      throw new Error('ID de voyage requis pour annuler une réservation');
    }

    try {
      const cancelledReservation = await reservationService.cancelReservation(travelId, reservationNumber);
      const index = reservations.value.findIndex(r => r.number === reservationNumber);
      if (index !== -1) {
        reservations.value[index] = cancelledReservation;
      }
      
      return cancelledReservation;
    } catch (err) {
      
      throw err;
    }
  };

  // Fonctions utilitaires
  const getReservationById = (id: number) => {
    return reservations.value.find(r => r.id === id);
  };

  const getReservationByNumber = (number: number) => {
    return reservations.value.find(r => r.number === number);
  };

  const getReservationsByType = (type: 'Normal' | 'Fidelity' | 'Bonus') => {
    return reservations.value.filter(r => r.type === type);
  };

  const getAvailableSeats = async () => {
    if (!travelId) return [];
    try {
      return await reservationService.getAvailableSeats(travelId);
    } catch (err) {
      
      return [];
    }
  };

  return {
    // État
    reservations,
    loading,
    error,
    
    // Computed
    reservationCount,
    totalRevenue,
    reservationsByType,
    
    // Actions
    fetchReservations,
    createReservation,
    updateReservation,
    deleteReservation,
    activateReservation,
    cancelReservation,
    
    // Utilitaires
    getReservationById,
    getReservationByNumber,
    getReservationsByType,
    getAvailableSeats
  };
}

// Composable pour la gestion des clients
export function useCustomers() {
  const customers = ref<Customer[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const searchCustomers = async (query: string) => {
    if (query.length < 2) {
      customers.value = [];
      return [];
    }

    loading.value = true;
    error.value = null;

    try {
      const results = await customerService.searchCustomers(query);
      customers.value = results;
      return results;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur lors de la recherche de clients';
      
      return [];
    } finally {
      loading.value = false;
    }
  };

  const createCustomer = async (data: any) => {
    loading.value = true;
    error.value = null;

    try {
      const newCustomer = await customerService.createCustomer(data);
      customers.value.unshift(newCustomer);
      return newCustomer;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur lors de la création du client';
      
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getRecentCustomers = async () => {
    loading.value = true;
    try {
      const recent = await customerService.getRecentCustomers();
      return recent;
    } catch (err) {
      
      return [];
    } finally {
      loading.value = false;
    }
  };

  return {
    customers,
    loading,
    error,
    searchCustomers,
    createCustomer,
    getRecentCustomers
  };
}

