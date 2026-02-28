// Configuration de l'application
export const config = {
  // URL de l'API backend
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  
  // Configuration de l'application
  APP_NAME: import.meta.env.VITE_APP_NAME || 'TMS',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  
  // Mode debug
  DEBUG: import.meta.env.VITE_DEBUG === 'true' || import.meta.env.DEV,
  
  // Timeout des requêtes API (en millisecondes)
  API_TIMEOUT: 10000,
  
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
