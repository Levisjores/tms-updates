/**
 * Composable pour gérer l'environnement de l'application
 */

export function useEnvironment() {
  const isDev = import.meta.env.DEV;
  const isProd = import.meta.env.PROD;
  const mode = import.meta.env.MODE;
  
  // Variables d'environnement personnalisées
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
  const debugEnabled = import.meta.env.VITE_DEBUG === 'true' || isDev;
  
  // Fonctions utilitaires
  const logDev = (...args: any[]) => {
    if (isDev) {
      
    }
  };
  
  const warnDev = (...args: any[]) => {
    if (isDev) {
      
    }
  };
  
  const errorDev = (...args: any[]) => {
    if (isDev) {
      
    }
  };
  
  // Fonction pour conditionner le rendu en développement
  const renderInDev = (component: any) => {
    return isDev ? component : null;
  };
  
  return {
    // État de l'environnement
    isDev,
    isProd,
    mode,
    
    // Configuration
    apiUrl,
    debugEnabled,
    
    // Fonctions de logging
    logDev,
    warnDev,
    errorDev,
    
    // Utilitaires de rendu
    renderInDev
  };
}

