import { ref, computed } from 'vue';
import destinationService from '@/services/destinationService';
import vehicleService from '@/services/vehicleService';
import driverService from '@/services/driverService';

// État global des données de référence avec TTL (Time To Live) pour le cache
const destinations = ref<any[]>([]);
const vehicles = ref<any[]>([]);
const drivers = ref<any[]>([]);

// Timestamps pour implémenter un cache avec expiration
const cacheTimestamps = ref({
  destinations: 0,
  vehicles: 0,
  drivers: 0
});

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes de cache

const loading = ref({
  destinations: false,
  vehicles: false,
  drivers: false
});

const loaded = ref({
  destinations: false,
  vehicles: false,
  drivers: false
});

// Fonction utilitaire pour vérifier si le cache est expiré
const isCacheExpired = (timestamp: number): boolean => {
  return Date.now() - timestamp > CACHE_TTL;
};

export function useReferenceData() {
  // Computed pour vérifier si toutes les données sont chargées
  const isLoaded = computed(() => 
    loaded.value.destinations && loaded.value.vehicles && loaded.value.drivers
  );

  const isLoading = computed(() => 
    loading.value.destinations || loading.value.vehicles || loading.value.drivers
  );

  // Charger les destinations avec cache
  const loadDestinations = async () => {
    // Si les données sont en cache et pas expirées, les retourner
    if (loaded.value.destinations && !isCacheExpired(cacheTimestamps.value.destinations)) {
      return destinations.value;
    }
    
    if (loading.value.destinations) {
      return destinations.value; // Éviter les requêtes simultanées
    }
    
    loading.value.destinations = true;
    try {
      const response = await destinationService.getDestinations();
      destinations.value = response.data;
      loaded.value.destinations = true;
      cacheTimestamps.value.destinations = Date.now();
      
      return destinations.value;
    } catch (error) {
      console.error('❌ Erreur loadDestinations:', error);
      return [];
    } finally {
      loading.value.destinations = false;
    }
  };

  // Charger les véhicules avec cache
  const loadVehicles = async () => {
    // Si les données sont en cache et pas expirées, les retourner
    if (loaded.value.vehicles && !isCacheExpired(cacheTimestamps.value.vehicles)) {
      return vehicles.value;
    }
    
    if (loading.value.vehicles) {
      return vehicles.value; // Éviter les requêtes simultanées
    }
    
    loading.value.vehicles = true;
    try {
      const response = await vehicleService.getVehicles();
      vehicles.value = response.data;
      loaded.value.vehicles = true;
      cacheTimestamps.value.vehicles = Date.now();
      
      return vehicles.value;
    } catch (error) {
      console.error('❌ Erreur loadVehicles:', error);
      return [];
    } finally {
      loading.value.vehicles = false;
    }
  };

  // Charger les chauffeurs avec cache
  const loadDrivers = async () => {
    // Si les données sont en cache et pas expirées, les retourner
    if (loaded.value.drivers && !isCacheExpired(cacheTimestamps.value.drivers)) {
      return drivers.value;
    }
    
    if (loading.value.drivers) {
      return drivers.value; // Éviter les requêtes simultanées
    }
    
    loading.value.drivers = true;
    try {
      const response = await driverService.getDrivers();
      drivers.value = response.data;
      loaded.value.drivers = true;
      cacheTimestamps.value.drivers = Date.now();
      
      return drivers.value;
    } catch (error) {
      console.error('❌ Erreur loadDrivers:', error);
      return [];
    } finally {
      loading.value.drivers = false;
    }
  };

  // Charger toutes les données de référence en parallèle
  const loadAllReferenceData = async () => {
    // Si tout est déjà en cache et pas expiré, retourner immédiatement
    if (isLoaded.value && 
        !isCacheExpired(cacheTimestamps.value.destinations) &&
        !isCacheExpired(cacheTimestamps.value.vehicles) &&
        !isCacheExpired(cacheTimestamps.value.drivers)) {
      return {
        destinations: destinations.value,
        vehicles: vehicles.value,
        drivers: drivers.value
      };
    }

    // Charger en parallèle
    await Promise.all([
      loadDestinations(),
      loadVehicles(),
      loadDrivers()
    ]);

    return {
      destinations: destinations.value,
      vehicles: vehicles.value,
      drivers: drivers.value
    };
  };

  // Réinitialiser le cache
  const resetCache = () => {
    destinations.value = [];
    vehicles.value = [];
    drivers.value = [];
    loaded.value.destinations = false;
    loaded.value.vehicles = false;
    loaded.value.drivers = false;
  };

  // Fonctions utilitaires pour trouver des éléments par ID
  const getDestinationById = (id: number) => {
    return destinations.value.find(dest => dest.id === id);
  };

  const getVehicleById = (id: number) => {
    return vehicles.value.find(vehicle => vehicle.id === id);
  };

  const getDriverById = (id: number) => {
    return drivers.value.find(driver => driver.id === id);
  };

  return {
    // État
    destinations,
    vehicles,
    drivers,
    loading,
    loaded,
    
    // Computed
    isLoaded,
    isLoading,
    
    // Actions
    loadDestinations,
    loadVehicles,
    loadDrivers,
    loadAllReferenceData,
    resetCache,
    
    // Utilitaires
    getDestinationById,
    getVehicleById,
    getDriverById
  };
}

