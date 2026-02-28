// Configuration de l'application
export const config = {
  // URL de l'API backend
  
  //API_URL: import.meta.env.VITE_API_URL || 'http://10.185.247.225/api', //reseau MTN
  //API_URL: import.meta.env.VITE_API_BASE_URL || 'http://10.51.221.167/api', //reseau Orange
  //API_URL: import.meta.env.VITE_API_URL || 'http://192.168.1.127/api', //reseau local modem
  //API_URL: import.meta.env.VITE_API_URL || 'http://192.168.1.83/api', //reseau entreprise
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost/api', 
  // Configuration de l'application
  APP_NAME: import.meta.env.VITE_APP_NAME || 'TMS',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '2.0.0',
  
  // Mode debug
  DEBUG: import.meta.env.VITE_DEBUG === 'true' || import.meta.env.DEV,
  
  // Timeout des requêtes API (en millisecondes) - 5 secondes au lieu de 10
  API_TIMEOUT: 5000,
  
  // Nombre d'éléments par page par défaut
  DEFAULT_PAGE_SIZE: 50,
  
  // Formats de date
  DATE_FORMAT: 'YYYY-MM-DD',
  DATETIME_FORMAT: 'YYYY-MM-DD HH:mm:ss',
  
  // Messages par défaut
  MESSAGES: {
    LOADING: 'Chargement...',
    ERROR: 'Une erreur est survenue',
    SUCCESS: 'Opération réussie',
    CONFIRM_DELETE: 'Êtes-vous sûr de vouloir supprimer cet élément ?',
    NO_DATA: 'Aucune donnée disponible'
  }
};
