import api from './api';

export interface Printer {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'error';
  type: 'local' | 'network' | 'cloud';
}

export interface AppSettings {
  general: {
    company_name: string;
    default_currency: string;
    timezone: string;
  };
  printing: {
    default_printer: string;
    print_destination: string;
    logo_url: string;
    agency_phones: string[];
    print_copies: number;
  };
  transport: {
    max_seats: number;
    cancellation_delay: number;
    allow_overbooking: boolean;
  };
  notifications: {
    email_notifications: boolean;
    sms_notifications: boolean;
    notification_email: string;
  };
  security: {
    session_timeout: number;
    require_strong_passwords: boolean;
    two_factor_auth: boolean;
  };
}

/**
 * Service de gestion des paramètres de l'application
 */
export const settingsService = {
  /**
   * Récupérer tous les paramètres
   */
  async getSettings(): Promise<AppSettings> {
    try {
      console.log('⚙️ [SETTINGS] Récupération des paramètres');
      const response = await api.get('/settings');
      console.log('✅ [SETTINGS] Paramètres récupérés:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('❌ [SETTINGS] Erreur lors de la récupération des paramètres:', error);
      throw error;
    }
  },

  /**
   * Sauvegarder les paramètres
   */
  async updateSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
    try {
      console.log('⚙️ [SETTINGS] Sauvegarde des paramètres:', settings);
      const response = await api.put('/settings', settings);
      console.log('✅ [SETTINGS] Paramètres sauvegardés:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('❌ [SETTINGS] Erreur lors de la sauvegarde:', error);
      throw error;
    }
  },

  /**
   * Récupérer la liste des imprimantes disponibles
   */
  async getPrinters(): Promise<Printer[]> {
    try {
      console.log('🖨️ [SETTINGS] Récupération des imprimantes');
      const response = await api.get('/settings/printers');
      console.log('✅ [SETTINGS] Imprimantes récupérées:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('❌ [SETTINGS] Erreur lors de la récupération des imprimantes:', error);
      throw error;
    }
  },

  /**
   * Tester l'impression
   */
  async testPrint(): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🖨️ [SETTINGS] Test d\'impression');
      const response = await api.post('/settings/test-print');
      console.log('✅ [SETTINGS] Test d\'impression réussi:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ [SETTINGS] Erreur lors du test d\'impression:', error);
      throw error;
    }
  }
};




