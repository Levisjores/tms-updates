import api from './api';

export interface PrintOptions {
  format?: 'A4' | 'A5';
  orientation?: 'portrait' | 'landscape';
  numbers?: string; // Liste des numéros séparés par des virgules
  type?: 'ACC' | 'NAC'; // Type de manutention: ACC (accompagné) ou NAC (non accompagné)
  printer?: string; // Nom de l'imprimante à utiliser
  showPrintDialog?: boolean; // Afficher la boîte de dialogue d'impression du navigateur
}

export interface PrintResponse {
  success: boolean;
  message?: string;
  url?: string;
  data?: any;
}

class PrintService {
  /**
   * Générer un bordereau de route (road slip)
   */
  async generateRoadSlip(travelId: number, options: PrintOptions = {}): Promise<PrintResponse> {
    try {
      const params = new URLSearchParams();
      
      if (options.format) params.append('format', options.format);
      if (options.orientation) params.append('orientation', options.orientation);
      if (options.numbers) params.append('numbers', options.numbers);
      
      const response = await api.get(`/travels/${travelId}/slip/road?${params.toString()}`);
      
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la génération du bordereau de route'
      };
    }
  }

  /**
   * Générer un bordereau de manutention (handling slip)
   */
  async generateHandlingSlip(travelId: number, options: PrintOptions = {}): Promise<PrintResponse> {
    try {
      const params = new URLSearchParams();
      
      if (options.format) params.append('format', options.format);
      if (options.orientation) params.append('orientation', options.orientation);
      if (options.numbers) params.append('numbers', options.numbers);
      
      const response = await api.get(`/travels/${travelId}/slip/handling?${params.toString()}`);
      
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la génération du bordereau de manutention'
      };
    }
  }

  /**
   * Générer des billets de bus
   */
  async generateBusTickets(travelId: number, options: PrintOptions = {}): Promise<PrintResponse> {
    try {
      const params = new URLSearchParams();
      
      if (options.format) params.append('format', options.format);
      if (options.orientation) params.append('orientation', options.orientation);
      if (options.numbers) params.append('numbers', options.numbers);
      
      const response = await api.get(`/travels/${travelId}/tickets/bus?${params.toString()}`);
      
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la génération des billets de bus'
      };
    }
  }

  /**
   * Générer des billets bonus
   */
  async generateBonusTickets(travelId: number, options: PrintOptions = {}): Promise<PrintResponse> {
    try {
      const params = new URLSearchParams();
      
      if (options.format) params.append('format', options.format);
      if (options.orientation) params.append('orientation', options.orientation);
      if (options.numbers) params.append('numbers', options.numbers);
      
      const response = await api.get(`/travels/${travelId}/tickets/bonus?${params.toString()}`);
      
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la génération des billets bonus'
      };
    }
  }

  /**
   * Générer des billets de fidélité
   */
  async generateFidelityTickets(travelId: number, options: PrintOptions = {}): Promise<PrintResponse> {
    try {
      const params = new URLSearchParams();
      
      if (options.format) params.append('format', options.format);
      if (options.orientation) params.append('orientation', options.orientation);
      if (options.numbers) params.append('numbers', options.numbers);
      
      const response = await api.get(`/travels/${travelId}/tickets/fidelity?${params.toString()}`);
      
      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la génération des billets de fidélité'
      };
    }
  }

  /**
   * Générer des tickets de manutention
   */
  async generateHandlingTickets(travelId: number, options: PrintOptions = {}): Promise<PrintResponse> {
    try {
      const params = new URLSearchParams();

      if (options.format) params.append('format', options.format);
      if (options.orientation) params.append('orientation', options.orientation);
      if (options.numbers) params.append('numbers', options.numbers);
      if (options.type) params.append('type', options.type);

      const response = await api.get(`/travels/${travelId}/tickets/handling?${params.toString()}`);

      return {
        success: true,
        data: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la génération des tickets de manutention'
      };
    }
  }

  /**
   * Ouvrir un document PDF dans une nouvelle fenêtre
   */
  openPDF(travelId: number, type: 'road' | 'handling', document: 'slip' | 'tickets', options: PrintOptions = {}): void {
    const params = new URLSearchParams();

    if (options.format) params.append('format', options.format);
    if (options.orientation) params.append('orientation', options.orientation);
    if (options.numbers) params.append('numbers', options.numbers);
    if (options.type) params.append('type', options.type);
    
    let endpoint = '';
    if (document === 'slip') {
      endpoint = type === 'road' ? 'slip/road' : 'slip/handling';
    } else {
      const ticketTypes = {
        road: 'tickets/bus',
        handling: 'tickets/handling'
      };
      endpoint = ticketTypes[type];
    }
    
    const url = `${api.defaults.baseURL}/travels/${travelId}/${endpoint}?${params.toString()}`;
    
    // Ouvrir dans une nouvelle fenêtre
    window.open(url, '_blank');
  }

  /**
   * Ouvrir un ticket spécifique dans une nouvelle fenêtre
   */
  async openTicket(travelId: number | null, ticketType: 'bus' | 'bonus' | 'fidelity' | 'handling', options: PrintOptions = {}): Promise<void> {
    try {
      console.log('🖨️ [PrintService] openTicket appelée:', { travelId, ticketType, options });

      const params = new URLSearchParams();

      if (options.format) params.append('format', options.format);
      if (options.orientation) params.append('orientation', options.orientation);
      if (options.numbers) params.append('numbers', options.numbers);

      let url = '';
      // Pour les tickets de manutention sans voyage, utiliser une route différente
      if (ticketType === 'handling' && !travelId) {
        url = `/handling/tickets?${params.toString()}`;
      } else {
        const endpoint = `tickets/${ticketType}`;
        url = `/travels/${travelId}/${endpoint}?${params.toString()}`;
      }

      console.log('🖨️ [PrintService] URL appelée:', url);

      // Télécharger le PDF d'abord
      const response = await api.get(url, {
        responseType: 'blob'
      });

      console.log('🖨️ [PrintService] PDF téléchargé, taille:', response.data.size);

      // Créer un blob URL
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);

      console.log('🖨️ [PrintService] Blob URL créé:', blobUrl);

      // Ouvrir dans une nouvelle fenêtre avec impression automatique
      const printWindow = window.open(blobUrl, '_blank', 'width=800,height=600');

      if (printWindow) {
        let printTriggered = false;
        printWindow.onload = () => {
          if (printTriggered) {
            console.log('⚠️ [PrintService] Impression déjà déclenchée, ignoré');
            return;
          }
          printTriggered = true;
          try {
            // Toujours afficher la boîte de dialogue d'impression pour permettre le choix de l'imprimante
            printWindow.print();
            console.log('✅ [PrintService] Boîte de dialogue d\'impression ouverte');
          } catch (printError) {
            console.error('❌ [PrintService] Erreur lors du lancement de l\'impression:', printError);
            console.log('⚠️ [PrintService] PDF ouvert dans une nouvelle fenêtre pour impression manuelle');
          }
        };

        // Nettoyer l'URL après un délai
        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
          console.log('🧹 [PrintService] Blob URL nettoyé');
        }, 30000); // 30 secondes pour laisser le temps d'imprimer
      } else {
        console.error('❌ [PrintService] Impossible d\'ouvrir la fenêtre d\'impression');
      }

    } catch (error) {
      console.error('❌ [PrintService] Erreur lors de l\'ouverture du ticket:', error);
      throw error;
    }
  }

  /**
   * Imprimer le ticket d'un client spécifique
   */
  async printCustomerTicket(travelId: number, reservationNumber: number, ticketType: 'bus' | 'bonus' | 'fidelity' = 'bus'): Promise<PrintResponse> {
    try {
      console.log('🖨️ [PrintService] printCustomerTicket - Début');
      console.log('🖨️ [PrintService] printCustomerTicket - Travel ID:', travelId);
      console.log('🖨️ [PrintService] printCustomerTicket - Reservation Number:', reservationNumber);
      console.log('🖨️ [PrintService] printCustomerTicket - Ticket Type:', ticketType);
      
      // Validation des paramètres
      if (!travelId || !reservationNumber) {
        throw new Error('Paramètres manquants: travelId et reservationNumber sont requis');
      }
      
      if (!['bus', 'bonus', 'fidelity'].includes(ticketType)) {
        throw new Error(`Type de ticket invalide: ${ticketType}. Types valides: bus, bonus, fidelity`);
      }
      
      const params = new URLSearchParams();
      params.append('numbers', reservationNumber.toString());
      
      const endpoint = `tickets/${ticketType}`;
      const url = `/travels/${travelId}/${endpoint}?${params.toString()}`;
      
      console.log('🖨️ [PrintService] printCustomerTicket - URL:', url);
      
      // Tentative d'appel API avec gestion d'erreur améliorée
      let response;
      try {
        response = await api.get(url, {
          responseType: 'blob',
          timeout: 30000 // 30 secondes de timeout
        });
      } catch (apiError: any) {
        console.error('❌ [PrintService] printCustomerTicket - Erreur API:', apiError);
        
        // Gestion spécifique des erreurs HTTP
        if (apiError.response?.status === 404) {
          throw new Error(`Ressource non trouvée. Vérifiez que le voyage ${travelId} et la réservation ${reservationNumber} existent.`);
        } else if (apiError.response?.status === 401) {
          throw new Error('Session expirée. Veuillez vous reconnecter.');
        } else if (apiError.response?.status === 403) {
          throw new Error('Accès refusé. Vérifiez vos permissions.');
        } else if (apiError.response?.status === 500) {
          throw new Error('Erreur serveur. Vérifiez que le serveur Laravel est démarré et que les extensions PHP sont installées.');
        } else if (apiError.code === 'NETWORK_ERROR') {
          throw new Error('Erreur réseau. Vérifiez votre connexion et que le serveur est accessible.');
        } else {
          throw new Error(`Erreur API: ${apiError.response?.status || 'Inconnue'} - ${apiError.message}`);
        }
      }
      
      console.log('✅ [PrintService] printCustomerTicket - Réponse reçue');
      
      // Vérifier que la réponse est un PDF valide
      if (!response.data || response.data.size === 0) {
        throw new Error('Le PDF généré est vide. Vérifiez les données de la réservation.');
      }
      
      const contentType = response.headers['content-type'] || 'application/pdf';
      if (!contentType.includes('pdf')) {
        console.warn('⚠️ [PrintService] printCustomerTicket - Type de contenu inattendu:', contentType);
      }
      
      // Créer un blob et ouvrir dans une nouvelle fenêtre
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(blob);
      
      console.log('🖨️ [PrintService] printCustomerTicket - Blob créé:', blob.size, 'bytes');
      
      // Vérifier si les popups sont autorisés
      const printWindow = window.open(blobUrl, '_blank', 'width=800,height=600');
      
      if (printWindow) {
        console.log('✅ [PrintService] printCustomerTicket - Fenêtre d\'impression ouverte');
        
        let printTriggered = false; // Protection contre les appels multiples
        
        printWindow.onload = () => {
          if (printTriggered) {
            console.log('⚠️ [PrintService] printCustomerTicket - Impression déjà déclenchée, ignoré');
            return;
          }
          
          printTriggered = true;
          try {
            // Toujours afficher la boîte de dialogue d'impression pour permettre le choix de l'imprimante
            //intWindow.print(); en commentaire pour ne plus ouvrir la fenetre d'impression
            //nsole.log('✅ [PrintService] printCustomerTicket - Boîte de dialogue d\'impression ouverte');
          } catch (printError) {
            console.error('❌ [PrintService] printCustomerTicket - Erreur d\'impression:', printError);
          }
        };
        
        printWindow.onerror = (error) => {
          console.error('❌ [PrintService] printCustomerTicket - Erreur de fenêtre:', error);
        };
        
        // Nettoyer l'URL après impression
        setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
          console.log('🧹 [PrintService] printCustomerTicket - URL nettoyée');
        }, 5000);
        
      } else {
        console.warn('⚠️ [PrintService] printCustomerTicket - Popup bloqué, fallback vers téléchargement');
        
        // Fallback: télécharger le fichier
        const downloadResult = await this.downloadTicket(travelId, reservationNumber, ticketType);
        if (!downloadResult.success) {
          throw new Error('Impossible d\'ouvrir le PDF et échec du téléchargement. Vérifiez que les popups sont autorisés.');
        }
      }
      
      return {
        success: true,
        message: 'Ticket imprimé avec succès'
      };
      
    } catch (error: any) {
      console.error('❌ [PrintService] printCustomerTicket - Erreur:', error);
      return {
        success: false,
        message: error.message || 'Erreur lors de l\'impression du ticket'
      };
    }
  }

  /**
   * Télécharger le ticket d'un client spécifique
   */
  async downloadTicket(travelId: number, reservationNumber: number, ticketType: 'bus' | 'bonus' | 'fidelity' = 'bus'): Promise<void> {
    try {
      console.log('📥 [PrintService] downloadTicket - Début');
      
      const params = new URLSearchParams();
      params.append('numbers', reservationNumber.toString());
      
      const endpoint = `tickets/${ticketType}`;
      const response = await api.get(`/travels/${travelId}/${endpoint}?${params.toString()}`, {
        responseType: 'blob'
      });
      
      // Créer un lien de téléchargement
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Nom du fichier
      const timestamp = new Date().toISOString().slice(0, 10);
      link.download = `ticket_${ticketType}_${reservationNumber}_${timestamp}.pdf`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ [PrintService] downloadTicket - Téléchargement terminé');
      
    } catch (error) {
      console.error('❌ [PrintService] downloadTicket - Erreur:', error);
      throw new Error('Erreur lors du téléchargement du ticket');
    }
  }

  /**
   * Télécharger un document PDF
   */
  async downloadPDF(travelId: number, type: 'road' | 'handling', document: 'slip' | 'tickets', options: PrintOptions = {}): Promise<void> {
    try {
      const params = new URLSearchParams();

      if (options.format) params.append('format', options.format);
      if (options.orientation) params.append('orientation', options.orientation);
      if (options.numbers) params.append('numbers', options.numbers);
      if (options.type) params.append('type', options.type);
      
      let endpoint = '';
      if (document === 'slip') {
        endpoint = type === 'road' ? 'slip/road' : 'slip/handling';
      } else {
        const ticketTypes = {
          road: 'tickets/bus',
          handling: 'tickets/handling'
        };
        endpoint = ticketTypes[type];
      }
      
      const response = await api.get(`/travels/${travelId}/${endpoint}?${params.toString()}`, {
        responseType: 'blob'
      });
      
      // Créer un lien de téléchargement
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Nom du fichier
      const timestamp = new Date().toISOString().slice(0, 10);
      link.download = `${type}_${document}_${travelId}_${timestamp}.pdf`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      throw new Error('Erreur lors du téléchargement du document');
    }
  }
}

export const printService = new PrintService();
export default printService;
