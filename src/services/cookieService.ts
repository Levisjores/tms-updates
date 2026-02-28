import Cookies from 'js-cookie';

// Configuration des cookies
const COOKIE_CONFIG = {
  // Cookie pour le token d'authentification
  AUTH_TOKEN: 'tms_auth_token',
  // Cookie pour les données utilisateur
  USER_DATA: 'tms_user_data',
  // Options par défaut pour les cookies
  DEFAULT_OPTIONS: {
    expires: 7, // 7 jours
    secure: false, // Désactivé en développement local
    sameSite: 'lax' as const, // Plus permissif pour le développement
    path: '/', // Disponible sur tout le site
    domain: undefined, // Pas de domaine spécifié pour supporter les IPs
  },
  // Options pour le token (plus sécurisé)
  TOKEN_OPTIONS: {
    expires: 1, // 1 jour pour le token
    secure: false, // Désactivé en développement local
    sameSite: 'lax' as const, // Plus permissif pour le développement
    path: '/',
    httpOnly: false, // Doit être false pour js-cookie
    domain: undefined, // Pas de domaine spécifié pour supporter les IPs
  },
  // Options pour les données utilisateur
  USER_OPTIONS: {
    expires: 7, // 7 jours
    secure: false, // Désactivé en développement local
    sameSite: 'lax' as const, // Plus permissif pour le développement
    path: '/',
    domain: undefined, // Pas de domaine spécifié pour supporter les IPs
  }
};

export interface UserCookieData {
  id: number;
  name: string;
  email: string;
  role?: string | { id: number; name: string; description?: string };
  created_at?: string;
  updated_at?: string;
}

export const cookieService = {
  // Gestion du token d'authentification
  setAuthToken: (token: string): void => {
    try {
      const options = COOKIE_CONFIG.TOKEN_OPTIONS;
      
      Cookies.set(COOKIE_CONFIG.AUTH_TOKEN, token, options);
    } catch (error) {
      // Erreur silencieuse
    }
  },

  getAuthToken: (): string | null => {
    try {
      return Cookies.get(COOKIE_CONFIG.AUTH_TOKEN) || null;
    } catch (error) {
      return null;
    }
  },

  removeAuthToken: (): void => {
    try {
      Cookies.remove(COOKIE_CONFIG.AUTH_TOKEN, { path: '/' });
    } catch (error) {
      // Erreur silencieuse
    }
  },

  // Gestion des données utilisateur
  setUserData: (userData: UserCookieData): void => {
    try {
      const serializedUser = JSON.stringify(userData);
      const options = COOKIE_CONFIG.USER_OPTIONS;
      
      Cookies.set(COOKIE_CONFIG.USER_DATA, serializedUser, options);
    } catch (error) {
      // Erreur silencieuse
    }
  },

  getUserData: (): UserCookieData | null => {
    try {
      const userDataString = Cookies.get(COOKIE_CONFIG.USER_DATA);
      if (!userDataString) return null;
      
      const userData = JSON.parse(userDataString) as UserCookieData;
      return userData;
    } catch (error) {
      return null;
    }
  },

  removeUserData: (): void => {
    try {
      Cookies.remove(COOKIE_CONFIG.USER_DATA, { path: '/' });
    } catch (error) {
      // Erreur silencieuse
    }
  },

  // Gestion complète de la session
  setSession: (token: string, userData: UserCookieData): void => {
    cookieService.setAuthToken(token);
    cookieService.setUserData(userData);
  },

  getSession: (): { token: string | null; userData: UserCookieData | null } => {
    let token = null;
    let userData = null;
    
    // Tentative multiple de lecture des cookies avec plus de tentatives
    for (let attempt = 0; attempt < 10; attempt++) {
      try {
        token = cookieService.getAuthToken();
        userData = cookieService.getUserData();
        
        if (token || userData) {
          break; // On a trouvé quelque chose
        }
        
        if (attempt < 9) {
          // Attendre un peu avant de réessayer
          const start = Date.now();
          while (Date.now() - start < 50) {
            // Attente synchrone de 50ms
          }
        }
      } catch (error) {
        if (attempt < 9) {
          // Attendre un peu avant de réessayer
          const start = Date.now();
          while (Date.now() - start < 50) {
            // Attente synchrone de 50ms
          }
        }
      }
    }
    
    // Debug log removed for production cleanliness
    
    return { token, userData };
  },

  clearSession: (): void => {
    cookieService.removeAuthToken();
    cookieService.removeUserData();
  },

  // Vérification de l'existence de la session
  hasValidSession: (): boolean => {
    const { token, userData } = cookieService.getSession();
    return !!(token && userData && userData.id);
  },

  // Récupération de tous les cookies pour debug
  getAllCookies: (): Record<string, string> => {
    try {
      return Cookies.get();
    } catch (error) {
      return {};
    }
  },

  // Nettoyage de tous les cookies de l'application
  clearAllAppCookies: (): void => {
    try {
      Object.values(COOKIE_CONFIG).forEach(cookieName => {
        if (typeof cookieName === 'string' && cookieName.startsWith('tms_')) {
          Cookies.remove(cookieName, { path: '/' });
        }
      });
    } catch (error) {
      // Erreur silencieuse
    }
  }
};

// Export de la configuration pour debug
export { COOKIE_CONFIG };
