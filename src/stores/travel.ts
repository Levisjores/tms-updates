import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import travelService from '@/services/travelService';
import { destinationService, vehicleService } from '@/services';
import { useReferenceData } from '@/composables/useReferenceData';
import type { Travel, Destination, Vehicle, Driver } from '@/types';

export const useTravelStore = defineStore('travel', () => {
  // Utiliser le composable pour les données de référence
  const { 
    destinations, 
    vehicles, 
    drivers, 
    loadDestinations,
    loadVehicles,
    loadDrivers,
    loadAllReferenceData,
    getDestinationById,
    getVehicleById,
    getDriverById
  } = useReferenceData();

  // State
  const travels = ref<Travel[]>([]);
  
  // Loading states
  const loading = ref({
    travels: false,
    destinations: false,
    vehicles: false,
    drivers: false
  });
  
  // Error states
  const errors = ref({
    travels: null as string | null,
    destinations: null as string | null,
    vehicles: null as string | null,
    drivers: null as string | null
  });
  
  // Computed
  const todayTravels = computed(() => {
    const today = new Date().toDateString();
    return travels.value.filter(travel => 
      new Date(travel.departure_at).toDateString() === today
    );
  });
  
  const futureTravels = computed(() => {
    const today = new Date();
    return travels.value.filter(travel => 
      new Date(travel.departure_at) > today
    );
  });
  
  // Les fonctions utilitaires sont maintenant fournies par le composable
  
  // API Actions - Destinations (déclarées plus bas)
  
  // Les autres fonctions CRUD sont gérées par le composable useReferenceData
  
  // API Actions - Travels
  const fetchTravels = async (filters?: { today?: boolean; future?: boolean; search?: string }) => {
    loading.value.travels = true;
    errors.value.travels = null;
    
    try {
      const response = await travelService.getTravels(filters);
      travels.value = response.data;
      
    } catch (error) {
      errors.value.travels = error instanceof Error ? error.message : 'Erreur lors du chargement des voyages';
      
      throw error;
    } finally {
      loading.value.travels = false;
    }
  };
  
  const addTravel = async (travel: Omit<Travel, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newTravel = await travelService.createTravel(travel);
      travels.value.push(newTravel);
      return newTravel;
    } catch (error) {
      
      throw error;
    }
  };
  
  const updateTravel = async (id: number, updates: Partial<Travel>) => {
    try {
      console.log('🔍 Debug store updateTravel:', {
        id,
        updates,
        idType: typeof id,
        isNumber: typeof id === 'number'
      });
      
      const updatedTravel = await travelService.updateTravel({ id, ...updates });
      const index = travels.value.findIndex(travel => travel.id === id);
      if (index !== -1) {
        travels.value[index] = updatedTravel;
      }
      return updatedTravel;
    } catch (error) {
      
      throw error;
    }
  };
  
  const deleteTravel = async (id: number) => {
    try {
      await travelService.deleteTravel(id);
      const index = travels.value.findIndex(travel => travel.id === id);
      if (index !== -1) {
        travels.value.splice(index, 1);
      }
      return true;
    } catch (error) {
      
      throw error;
    }
  };

  // Destination CRUD operations
  const fetchDestinations = async () => {
    // console.log('🔍 [TravelStore] fetchDestinations - Début');
    loading.value.destinations = true;
    errors.value.destinations = null;
    
    try {
      // console.log('🔄 [TravelStore] fetchDestinations - Appel de loadDestinations...');
      await loadDestinations();
      // console.log('✅ [TravelStore] fetchDestinations - Destinations chargées:', destinations.value.length);
    } catch (error: any) {
      console.error('❌ [TravelStore] fetchDestinations - Erreur:', error);
      errors.value.destinations = error.message || 'Erreur lors du chargement des destinations';
    } finally {
      loading.value.destinations = false;
      // console.log('🏁 [TravelStore] fetchDestinations - Terminé');
    }
  };

  const addDestination = async (destinationData: any) => {
    try {
      const newDestination = await destinationService.createDestination(destinationData);
      destinations.value.push(newDestination);
      return newDestination;
    } catch (error: any) {
      console.error('❌ [TravelStore] addDestination - Erreur:', error);
      throw error;
    }
  };

  const updateDestination = async (id: number, destinationData: any) => {
    try {
      const updatedDestination = await destinationService.updateDestination(id, destinationData);
      const index = destinations.value.findIndex(dest => dest.id === id);
      if (index !== -1) {
        destinations.value[index] = updatedDestination;
      }
      return updatedDestination;
    } catch (error: any) {
      throw error;
    }
  };

  const deleteDestination = async (id: number) => {
    try {
      await destinationService.deleteDestination(id);
      destinations.value = destinations.value.filter(dest => dest.id !== id);
    } catch (error: any) {
      throw error;
    }
  };

  // Vehicle CRUD operations
  const fetchVehicles = async () => {
    loading.value.vehicles = true;
    errors.value.vehicles = null;
    
    try {
      await loadVehicles();
    } catch (error: any) {
      console.error('❌ [TravelStore] fetchVehicles - Erreur:', error);
      errors.value.vehicles = error.message || 'Erreur lors du chargement des véhicules';
    } finally {
      loading.value.vehicles = false;
    }
  };

  const fetchDrivers = async () => {
    loading.value.drivers = true;
    errors.value.drivers = null;
    
    try {
      await loadDrivers();
    } catch (error: any) {
      console.error('❌ [TravelStore] fetchDrivers - Erreur:', error);
      errors.value.drivers = error.message || 'Erreur lors du chargement des chauffeurs';
    } finally {
      loading.value.drivers = false;
    }
  };

  const addVehicle = async (vehicleData: any) => {
    try {
      const newVehicle = await vehicleService.createVehicle(vehicleData);
      vehicles.value.push(newVehicle);
      return newVehicle;
    } catch (error: any) {
      console.error('❌ [TravelStore] addVehicle - Erreur:', error);
      throw error;
    }
  };

  const updateVehicle = async (id: number, vehicleData: any) => {
    try {
      const updatedVehicle = await vehicleService.updateVehicle(id, vehicleData);
      const index = vehicles.value.findIndex(vehicle => vehicle.id === id);
      if (index !== -1) {
        vehicles.value[index] = updatedVehicle;
      }
      return updatedVehicle;
    } catch (error: any) {
      throw error;
    }
  };

  const deleteVehicle = async (id: number) => {
    try {
      await vehicleService.deleteVehicle(id);
      vehicles.value = vehicles.value.filter(vehicle => vehicle.id !== id);
    } catch (error: any) {
      throw error;
    }
  };
  
  return {
    // State
    travels,
    destinations,
    vehicles,
    drivers,
    loading,
    errors,
    
    // Computed
    todayTravels,
    futureTravels,
    
    // Helper functions (du composable)
    getDestinationById,
    getVehicleById,
    getDriverById,
    
    // API Actions
    fetchDestinations,
    fetchVehicles,
    fetchDrivers,
    fetchTravels,
    addTravel,
    updateTravel,
    deleteTravel,
    addDestination,
    updateDestination,
    deleteDestination,
    addVehicle,
    updateVehicle,
    deleteVehicle
  };
});
