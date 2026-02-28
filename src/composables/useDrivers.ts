import { ref, computed } from 'vue';
import { driverService } from '@/services/driverService';
import type { Driver } from '@/types';

export function useDrivers() {
  const drivers = ref<Driver[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // États de pagination et recherche
  const searchQuery = ref('');
  const currentPage = ref(1);
  const itemsPerPage = ref(25);
  const sortField = ref<string>('name');
  const sortDirection = ref<'asc' | 'desc'>('asc');

  // Métadonnées de pagination
  const meta = ref({
    current_page: 1,
    last_page: 1,
    per_page: 25,
    total: 0
  });

  // Computed properties
  const totalPages = computed(() => meta.value.last_page);
  const hasNextPage = computed(() => currentPage.value < totalPages.value);
  const hasPreviousPage = computed(() => currentPage.value > 1);
  const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value);
  const endIndex = computed(() => Math.min(startIndex.value + itemsPerPage.value, drivers.value.length));

  // Fonctions de gestion des données
  const loadDrivers = async (filters: any = {}) => {
    loading.value = true;
    error.value = null;
    
    try {
      const requestFilters = {
        search: searchQuery.value || undefined,
        page: currentPage.value,
        per_page: itemsPerPage.value,
        sort_field: sortField.value,
        sort_direction: sortDirection.value,
        ...filters
      };

      const response = await driverService.getDrivers(requestFilters);
      drivers.value = response.data;
      meta.value = response.meta;
      
      console.log('🚗 [USE_DRIVERS] Chauffeurs chargés:', drivers.value.length);
      return response;
    } catch (err: any) {
      console.error('❌ [USE_DRIVERS] Erreur lors du chargement:', err);
      error.value = err.message || 'Erreur lors du chargement des chauffeurs';
      drivers.value = [];
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const searchDrivers = async (query: string) => {
    searchQuery.value = query;
    currentPage.value = 1;
    await loadDrivers();
  };

  const sortDrivers = async (field: string) => {
    if (sortField.value === field) {
      sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
    } else {
      sortField.value = field;
      sortDirection.value = 'asc';
    }
    await loadDrivers();
  };

  const nextPage = async () => {
    if (hasNextPage.value) {
      currentPage.value++;
      await loadDrivers();
    }
  };

  const previousPage = async () => {
    if (hasPreviousPage.value) {
      currentPage.value--;
      await loadDrivers();
    }
  };

  const goToPage = async (page: number) => {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page;
      await loadDrivers();
    }
  };

  // Fonctions CRUD
  const createDriver = async (data: any) => {
    loading.value = true;
    error.value = null;
    
    try {
      const newDriver = await driverService.createDriver(data);
      console.log('➕ [USE_DRIVERS] Nouveau chauffeur créé:', newDriver.id);
      
      // Recharger la liste
      await loadDrivers();
      return newDriver;
    } catch (err: any) {
      console.error('❌ [USE_DRIVERS] Erreur lors de la création:', err);
      error.value = err.message || 'Erreur lors de la création du chauffeur';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateDriver = async (id: number, data: any) => {
    loading.value = true;
    error.value = null;
    
    try {
      const updatedDriver = await driverService.updateDriver({ id, ...data });
      console.log('✏️ [USE_DRIVERS] Chauffeur mis à jour:', id);
      
      // Recharger la liste
      await loadDrivers();
      return updatedDriver;
    } catch (err: any) {
      console.error('❌ [USE_DRIVERS] Erreur lors de la mise à jour:', err);
      error.value = err.message || 'Erreur lors de la mise à jour du chauffeur';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteDriver = async (id: number) => {
    loading.value = true;
    error.value = null;
    
    try {
      await driverService.deleteDriver(id);
      console.log('🗑️ [USE_DRIVERS] Chauffeur supprimé:', id);
      
      // Recharger la liste
      await loadDrivers();
    } catch (err: any) {
      console.error('❌ [USE_DRIVERS] Erreur lors de la suppression:', err);
      error.value = err.message || 'Erreur lors de la suppression du chauffeur';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteDrivers = async (ids: number[]) => {
    loading.value = true;
    error.value = null;
    
    try {
      await driverService.deleteDrivers(ids);
      console.log('🗑️ [USE_DRIVERS] Chauffeurs supprimés:', ids.length);
      
      // Recharger la liste
      await loadDrivers();
    } catch (err: any) {
      console.error('❌ [USE_DRIVERS] Erreur lors de la suppression multiple:', err);
      error.value = err.message || 'Erreur lors de la suppression des chauffeurs';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Fonctions utilitaires
  const getDriver = async (id: number) => {
    try {
      const driver = await driverService.getDriver(id);
      return driver;
    } catch (err: any) {
      console.error('❌ [USE_DRIVERS] Erreur lors de la récupération:', err);
      throw err;
    }
  };

  const getAvailableDrivers = async (date?: string) => {
    try {
      const availableDrivers = await driverService.getAvailableDrivers(date);
      return availableDrivers;
    } catch (err: any) {
      console.error('❌ [USE_DRIVERS] Erreur lors de la récupération des chauffeurs disponibles:', err);
      throw err;
    }
  };

  const checkLicenseNumber = async (licenseNumber: string, excludeId?: number) => {
    try {
      const exists = await driverService.checkLicenseNumber(licenseNumber, excludeId);
      return exists;
    } catch (err: any) {
      console.error('❌ [USE_DRIVERS] Erreur lors de la vérification du numéro de permis:', err);
      throw err;
    }
  };

  // Fonctions de formatage
  const formatDriverName = (driver: Driver) => {
    return driver.full_name || `${driver.name} ${driver.first_name || ''}`.trim();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Réinitialisation
  const reset = () => {
    drivers.value = [];
    loading.value = false;
    error.value = null;
    searchQuery.value = '';
    currentPage.value = 1;
    itemsPerPage.value = 25;
    sortField.value = 'name';
    sortDirection.value = 'asc';
    meta.value = {
      current_page: 1,
      last_page: 1,
      per_page: 25,
      total: 0
    };
  };

  return {
    // État
    drivers,
    loading,
    error,
    meta,
    
    // États de pagination et recherche
    searchQuery,
    currentPage,
    itemsPerPage,
    sortField,
    sortDirection,
    
    // Computed
    totalPages,
    hasNextPage,
    hasPreviousPage,
    startIndex,
    endIndex,
    
    // Fonctions de gestion des données
    loadDrivers,
    searchDrivers,
    sortDrivers,
    nextPage,
    previousPage,
    goToPage,
    
    // Fonctions CRUD
    createDriver,
    updateDriver,
    deleteDriver,
    deleteDrivers,
    
    // Fonctions utilitaires
    getDriver,
    getAvailableDrivers,
    checkLicenseNumber,
    
    // Fonctions de formatage
    formatDriverName,
    formatDate,
    
    // Réinitialisation
    reset
  };
}


















