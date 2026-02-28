import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Travel, Destination, Vehicle, Driver } from '@/types';
import { destinationService, vehicleService, driverService, travelService } from '@/services';

export const useTravelStore = defineStore('travel', () => {
  // State
  const travels = ref<Travel[]>([]);
  const destinations = ref<Destination[]>([]);
  const vehicles = ref<Vehicle[]>([]);
  const drivers = ref<Driver[]>([]);
  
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
  
  // Helper functions
  const getDestinationById = (id: number) => {
    return destinations.value.find(dest => dest.id === id);
  };
  
  const getVehicleById = (id: number) => {
    return vehicles.value.find(vehicle => vehicle.id === id);
  };
  
  const getDriverById = (id: number) => {
    return drivers.value.find(driver => driver.id === id);
  };
  
  // API Actions - Destinations
  const fetchDestinations = async () => {
    loading.value.destinations = true;
    errors.value.destinations = null;
    
    try {
      const response = await destinationService.getAll();
      destinations.value = response.data;
    } catch (error) {
      errors.value.destinations = error instanceof Error ? error.message : 'Erreur lors du chargement des destinations';
      throw error;
    } finally {
      loading.value.destinations = false;
    }
  };
  
  const addDestination = async (destination: Omit<Destination, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newDestination = await destinationService.create(destination);
      destinations.value.push(newDestination);
      return newDestination;
    } catch (error) {
      throw error;
    }
  };
  
  const updateDestination = async (id: number, updates: Partial<Destination>) => {
    try {
      const updatedDestination = await destinationService.update(id, updates);
      const index = destinations.value.findIndex(dest => dest.id === id);
      if (index !== -1) {
        destinations.value[index] = updatedDestination;
      }
      return updatedDestination;
    } catch (error) {
      throw error;
    }
  };
  
  const deleteDestination = async (id: number) => {
    try {
      await destinationService.delete(id);
      const index = destinations.value.findIndex(dest => dest.id === id);
      if (index !== -1) {
        destinations.value.splice(index, 1);
      }
      return true;
    } catch (error) {
      throw error;
    }
  };
  
  // API Actions - Vehicles
  const fetchVehicles = async () => {
    loading.value.vehicles = true;
    errors.value.vehicles = null;
    
    try {
      const response = await vehicleService.getAll();
      vehicles.value = response.data;
    } catch (error) {
      errors.value.vehicles = error instanceof Error ? error.message : 'Erreur lors du chargement des véhicules';
      throw error;
    } finally {
      loading.value.vehicles = false;
    }
  };
  
  const addVehicle = async (vehicle: Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newVehicle = await vehicleService.create(vehicle);
      vehicles.value.push(newVehicle);
      return newVehicle;
    } catch (error) {
      throw error;
    }
  };
  
  const updateVehicle = async (id: number, updates: Partial<Vehicle>) => {
    try {
      const updatedVehicle = await vehicleService.update(id, updates);
      const index = vehicles.value.findIndex(vehicle => vehicle.id === id);
      if (index !== -1) {
        vehicles.value[index] = updatedVehicle;
      }
      return updatedVehicle;
    } catch (error) {
      throw error;
    }
  };
  
  const deleteVehicle = async (id: number) => {
    try {
      await vehicleService.delete(id);
      const index = vehicles.value.findIndex(vehicle => vehicle.id === id);
      if (index !== -1) {
        vehicles.value.splice(index, 1);
      }
      return true;
    } catch (error) {
      throw error;
    }
  };
  
  // API Actions - Drivers
  const fetchDrivers = async () => {
    loading.value.drivers = true;
    errors.value.drivers = null;
    
    try {
      const response = await driverService.getAll();
      drivers.value = response.data;
    } catch (error) {
      errors.value.drivers = error instanceof Error ? error.message : 'Erreur lors du chargement des conducteurs';
      throw error;
    } finally {
      loading.value.drivers = false;
    }
  };
  
  const addDriver = async (driver: Omit<Driver, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newDriver = await driverService.create(driver);
      drivers.value.push(newDriver);
      return newDriver;
    } catch (error) {
      throw error;
    }
  };
  
  const updateDriver = async (id: number, updates: Partial<Driver>) => {
    try {
      const updatedDriver = await driverService.update(id, updates);
      const index = drivers.value.findIndex(driver => driver.id === id);
      if (index !== -1) {
        drivers.value[index] = updatedDriver;
      }
      return updatedDriver;
    } catch (error) {
      throw error;
    }
  };
  
  const deleteDriver = async (id: number) => {
    try {
      await driverService.delete(id);
      const index = drivers.value.findIndex(driver => driver.id === id);
      if (index !== -1) {
        drivers.value.splice(index, 1);
      }
      return true;
    } catch (error) {
      throw error;
    }
  };
  
  // API Actions - Travels
  const fetchTravels = async (params?: any) => {
    loading.value.travels = true;
    errors.value.travels = null;
    
    try {
      const response = await travelService.getAll(params);
      travels.value = response.data;
    } catch (error) {
      errors.value.travels = error instanceof Error ? error.message : 'Erreur lors du chargement des voyages';
      throw error;
    } finally {
      loading.value.travels = false;
    }
  };
  
  // Initialize data
  const initializeData = async () => {
    try {
      await Promise.all([
        fetchDestinations(),
        fetchVehicles(),
        fetchDrivers(),
        fetchTravels()
      ]);
    } catch (error) {
      console.error('Erreur lors de l\'initialisation des données:', error);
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
    
    // Helper functions
    getDestinationById,
    getVehicleById,
    getDriverById,
    
    // API Actions
    fetchDestinations,
    addDestination,
    updateDestination,
    deleteDestination,
    
    fetchVehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    
    fetchDrivers,
    addDriver,
    updateDriver,
    deleteDriver,
    
    fetchTravels,
    initializeData
  };
});
