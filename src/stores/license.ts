import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { licenseService, type LicenseInfo, type LicenseStatus } from '@/services/licenseService';

export const useLicenseStore = defineStore('license', () => {
  // État
  const licenseInfo = ref<LicenseInfo | null>(null);
  const isValid = ref<boolean>(false);
  const status = ref<string>('unknown');
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);
  const lastChecked = ref<Date | null>(null);

  // Getters
  const isLicenseActive = computed(() => isValid.value && status.value === 'active');
  const isLicenseExpired = computed(() => status.value === 'expired');
  const isLicenseExpiringSoon = computed(() => status.value === 'expiring_soon');
  const requiresActivation = computed(() => status.value === 'not_activated');
  const requiresRenewal = computed(() => status.value === 'expired');
  
  const daysRemaining = computed(() => {
    if (!licenseInfo.value) return 0;
    return licenseInfo.value.days_remaining;
  });

  const licenseKey = computed(() => {
    return licenseInfo.value?.key || '';
  });

  const companyName = computed(() => {
    return licenseInfo.value?.company_name || '';
  });

  const limits = computed(() => {
    if (!licenseInfo.value) return { users: 0, vehicles: 0, destinations: 0 };
    
    return {
      users: licenseInfo.value.max_users,
      vehicles: licenseInfo.value.max_vehicles,
      destinations: licenseInfo.value.max_destinations
    };
  });

  const features = computed(() => {
    return licenseInfo.value?.features || [];
  });

  // Actions
  const checkLicenseStatus = async (): Promise<LicenseStatus> => {
    try {
      loading.value = true;
      error.value = null;
      
      const result = await licenseService.checkStatus();
      
      // Mettre à jour l'état
      isValid.value = result.valid;
      status.value = result.status;
      licenseInfo.value = result.license || null;
      lastChecked.value = new Date();
      
      // Sauvegarder le statut localement
      if (result.license) {
        localStorage.setItem('tms_license_status', JSON.stringify(result.license));
      }
      
      return result;
    } catch (err: any) {
      console.error('❌ [LICENSE_STORE] Erreur lors de la vérification:', err);
      
      error.value = err.message || 'Erreur lors de la vérification de la licence';
      
      // En cas d'erreur, essayer de récupérer le statut local
      const storedStatus = licenseService.getStoredLicenseStatus();
      if (storedStatus) {
        licenseInfo.value = storedStatus;
        isValid.value = licenseService.isLicenseValidLocally();
        status.value = isValid.value ? 'active' : 'expired';
      } else {
        isValid.value = false;
        status.value = 'not_activated';
      }
      
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const activateLicense = async (licenseKey: string, companyInfo?: any): Promise<LicenseStatus> => {
    try {
      loading.value = true;
      error.value = null;
      
      console.log('🔐 [LICENSE_STORE] Activation de la licence:', licenseKey);
      
      const result = await licenseService.activateLicense({
        license_key: licenseKey,
        company_info: companyInfo
      });
      
      if (result.valid || result.success) {
        // Mettre à jour l'état après activation réussie
        isValid.value = result.license?.status === 'active';
        status.value = result.license?.status || (isValid.value ? 'active' : 'not_activated');
        licenseInfo.value = result.license || null;
        lastChecked.value = new Date();
        
        console.log('✅ [LICENSE_STORE] Licence activée ou valide');
      }
      
      return result;
    } catch (err: any) {
      console.error('❌ [LICENSE_STORE] Erreur lors de l\'activation:', err);
      error.value = err.message || 'Erreur lors de l\'activation de la licence';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deactivateLicense = async (): Promise<void> => {
    try {
      loading.value = true;
      error.value = null;
      
      console.log('🔐 [LICENSE_STORE] Désactivation de la licence');
      
      await licenseService.deactivateLicense();
      
      // Réinitialiser l'état
      isValid.value = false;
      status.value = 'not_activated';
      licenseInfo.value = null;
      lastChecked.value = new Date();
      
      console.log('✅ [LICENSE_STORE] Licence désactivée');
    } catch (err: any) {
      console.error('❌ [LICENSE_STORE] Erreur lors de la désactivation:', err);
      error.value = err.message || 'Erreur lors de la désactivation de la licence';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const loadStoredLicense = (): void => {
    console.log('🔐 [LICENSE_STORE] Chargement de la licence stockée');
    
    const storedStatus = licenseService.getStoredLicenseStatus();
    const storedKey = licenseService.getStoredLicenseKey();
    
    if (storedStatus && storedKey) {
      licenseInfo.value = storedStatus;
      isValid.value = licenseService.isLicenseValidLocally();
      status.value = isValid.value ? 'active' : 'expired';
      
      console.log('✅ [LICENSE_STORE] Licence stockée chargée:', {
        valid: isValid.value,
        status: status.value,
        daysRemaining: daysRemaining.value
      });
    } else {
      console.log('ℹ️ [LICENSE_STORE] Aucune licence stockée trouvée');
      isValid.value = false;
      status.value = 'not_activated';
      licenseInfo.value = null;
    }
  };

  const clearLicense = (): void => {
    console.log('🗑️ [LICENSE_STORE] Suppression des données de licence');
    
    licenseService.clearStoredLicense();
    
    isValid.value = false;
    status.value = 'not_activated';
    licenseInfo.value = null;
    error.value = null;
    lastChecked.value = null;
  };

  const refreshLicenseStatus = async (): Promise<void> => {
    console.log('🔄 [LICENSE_STORE] Actualisation du statut de la licence');
    await checkLicenseStatus();
  };

  // DEBUG: simuler une licence expirée localement
  const simulateExpired = (daysAgo: number = 1): void => {
    const expired = licenseService.simulateExpiredLicense(daysAgo);
    licenseInfo.value = expired;
    isValid.value = false;
    status.value = 'expired';
    lastChecked.value = new Date();
  };

  // Initialisation
  const initialize = async (): Promise<void> => {
    console.log('🚀 [LICENSE_STORE] Initialisation du store de licence');
    
    // Charger d'abord la licence stockée pour un affichage immédiat
    loadStoredLicense();
    
    // Ensuite vérifier le statut en ligne
    try {
      await checkLicenseStatus();
    } catch (error) {
      console.warn('⚠️ [LICENSE_STORE] Impossible de vérifier le statut en ligne, utilisation du statut local');
    }
  };

  return {
    // État
    licenseInfo,
    isValid,
    status,
    loading,
    error,
    lastChecked,
    
    // Getters
    isLicenseActive,
    isLicenseExpired,
    isLicenseExpiringSoon,
    requiresActivation,
    requiresRenewal,
    daysRemaining,
    licenseKey,
    companyName,
    limits,
    features,
    
    // Actions
    checkLicenseStatus,
    activateLicense,
    deactivateLicense,
    loadStoredLicense,
    clearLicense,
    refreshLicenseStatus,
    initialize,
    // Debug
    simulateExpired
  };
});




