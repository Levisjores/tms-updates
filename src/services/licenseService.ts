import api from './api';

export interface LicenseInfo {
  key: string;
  company_name: string;
  expires_at: string;
  days_remaining: number;
  max_users: number;
  max_vehicles: number;
  max_destinations: number;
  features: string[];
  status: string;
}

export interface LicenseStatus {
  valid?: boolean;
  success?: boolean;
  status: string;
  license?: LicenseInfo;
  message: string;
  requires_activation?: boolean;
  requires_renewal?: boolean;
  expires_at?: string;
}

export interface LicenseActivationData {
  license_key: string;
  machine_id?: string;
  company_info?: {
    name?: string;
    email?: string;
    phone?: string;
  };
}

export interface LicenseUsageStats {
  users_count: number;
  vehicles_count: number;
  destinations_count: number;
  travels_count: number;
  reservations_count: number;
}

class LicenseService {
  private machineId: string | null = null;

  constructor() {
    this.machineId = this.generateMachineId();
  }

  /**
   * Générer un ID unique pour cette machine
   */
  private generateMachineId(): string {
    let machineId = localStorage.getItem('tms_machine_id');
    
    if (!machineId) {
      // Générer un ID basé sur les caractéristiques du navigateur
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('TMS Machine ID', 2, 2);
      }
      
      const fingerprint = [
        navigator.userAgent,
        navigator.language,
        screen.width + 'x' + screen.height,
        new Date().getTimezoneOffset(),
        canvas.toDataURL()
      ].join('|');
      
      machineId = btoa(fingerprint).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
      localStorage.setItem('tms_machine_id', machineId);
    }
    
    return machineId;
  }

  /**
   * Vérifier le statut de la licence
   */
  async checkStatus(): Promise<LicenseStatus> {
    try {
      const response = await api.get('/license/status');
      return response.data;
    } catch (error: any) {
      console.error('❌ [LICENSE] Erreur lors de la vérification:', error);
      
      if (error.response?.status === 403) {
        return error.response.data;
      }
      
      throw error;
    }
  }

  /**
   * Activer une licence avec une clé
   */
  async activateLicense(data: LicenseActivationData): Promise<LicenseStatus> {
    try {
      console.log('🔐 [LICENSE] Activation de la licence:', data.license_key);
      
      const activationData = {
        license_key: data.license_key,
        machine_id: data.machine_id || this.machineId,
        company_info: data.company_info
      };
      
      const response = await api.post('/license/activate', activationData);
      
      console.log('✅ [LICENSE] Licence activée:', response.data);
      
      // Sauvegarder la clé de licence localement
      if (response.data.valid || response.data.success) {
        localStorage.setItem('tms_license_key', data.license_key);
        localStorage.setItem('tms_license_status', JSON.stringify(response.data.license));
      }
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [LICENSE] Erreur lors de l\'activation:', error);
      
      if (error.response?.status === 404) {
        throw new Error('Clé de licence invalide');
      } else if (error.response?.status === 403) {
        throw new Error(error.response.data.message || 'Erreur d\'activation de la licence');
      } else if (error.response?.status === 409) {
        throw new Error('Cette licence est déjà activée sur une autre machine');
      }
      
      throw error;
    }
  }

  /**
   * Désactiver la licence actuelle
   */
  async deactivateLicense(): Promise<boolean> {
    try {
      const licenseKey = localStorage.getItem('tms_license_key');
      
      if (!licenseKey) {
        console.log('ℹ️ [LICENSE] Aucune licence à désactiver');
        return true;
      }
      
      console.log('🔐 [LICENSE] Désactivation de la licence');
      
      await api.post('/license/deactivate', {
        license_key: licenseKey,
        machine_id: this.machineId
      });
      
      // Supprimer les données locales
      localStorage.removeItem('tms_license_key');
      localStorage.removeItem('tms_license_status');
      
      console.log('✅ [LICENSE] Licence désactivée');
      return true;
    } catch (error) {
      console.error('❌ [LICENSE] Erreur lors de la désactivation:', error);
      throw error;
    }
  }

  /**
   * Obtenir les statistiques d'utilisation
   */
  async getUsageStats(): Promise<LicenseUsageStats> {
    try {
      console.log('📊 [LICENSE] Récupération des statistiques d\'utilisation');
      
      const response = await api.post('/license/usage');
      
      console.log('✅ [LICENSE] Statistiques récupérées:', response.data.usage);
      return response.data.usage;
    } catch (error) {
      console.error('❌ [LICENSE] Erreur lors de la récupération des stats:', error);
      throw error;
    }
  }

  /**
   * Obtenir la clé de licence stockée localement
   */
  getStoredLicenseKey(): string | null {
    return localStorage.getItem('tms_license_key');
  }

  /**
   * Obtenir le statut de licence stocké localement
   */
  getStoredLicenseStatus(): LicenseInfo | null {
    const stored = localStorage.getItem('tms_license_status');
    return stored ? JSON.parse(stored) : null;
  }

  /**
   * Définir un statut de licence dans le stockage local (utilitaire debug)
   */
  setStoredLicenseStatus(license: LicenseInfo): void {
    localStorage.setItem('tms_license_status', JSON.stringify(license));
  }

  /**
   * Vérifier si une licence est stockée localement
   */
  hasStoredLicense(): boolean {
    return !!this.getStoredLicenseKey();
  }

  /**
   * Supprimer toutes les données de licence stockées
   */
  clearStoredLicense(): void {
    localStorage.removeItem('tms_license_key');
    localStorage.removeItem('tms_license_status');
    console.log('🗑️ [LICENSE] Données de licence supprimées');
  }

  /**
   * Simuler localement une licence expirée (DEBUG uniquement)
   */
  simulateExpiredLicense(daysAgo: number = 1): LicenseInfo {
    const now = new Date();
    const expiredDate = new Date(now.getTime() - Math.max(1, daysAgo) * 24 * 60 * 60 * 1000);
    const license: LicenseInfo = {
      key: 'DEBUG-EXPIRED-LICENSE-0000000000000000',
      company_name: 'DEBUG COMPANY',
      expires_at: expiredDate.toISOString(),
      days_remaining: 0,
      max_users: 1,
      max_vehicles: 1,
      max_destinations: 1,
      features: [],
      status: 'expired'
    };
    this.setStoredLicenseStatus(license);
    return license;
  }

  /**
   * Obtenir l'ID de la machine
   */
  getMachineId(): string {
    return this.machineId || '';
  }

  /**
   * Vérifier si la licence est valide (vérification locale rapide)
   */
  isLicenseValidLocally(): boolean {
    const status = this.getStoredLicenseStatus();
    if (!status) return false;
    
    const now = new Date();
    const expiresAt = new Date(status.expires_at);
    
    return expiresAt > now;
  }

  /**
   * Obtenir les jours restants (vérification locale rapide)
   */
  getDaysRemainingLocally(): number {
    const status = this.getStoredLicenseStatus();
    if (!status) return 0;
    
    const now = new Date();
    const expiresAt = new Date(status.expires_at);
    const diffTime = expiresAt.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  }

  /**
   * Formater une clé de licence pour l'affichage
   */
  formatLicenseKey(key: string): string {
    if (!key) return '';
    
    // Afficher seulement les 8 premiers caractères + ...
    if (key.length > 8) {
      return key.substring(0, 8) + '...';
    }
    
    return key;
  }

  /**
   * Valider le format d'une clé de licence
   */
  validateLicenseKeyFormat(key: string): boolean {
    // Clé de 32 caractères alphanumériques en majuscules
    const licenseKeyRegex = /^[A-Z0-9]{32}$/;
    return licenseKeyRegex.test(key);
  }
}

export const licenseService = new LicenseService();
export default licenseService;




