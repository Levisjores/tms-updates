// Utilitaires pour la gestion des rôles

/**
 * Extrait le rôle de l'utilisateur, même si c'est un objet
 */
export const extractUserRole = (role: any): string => {
  // Si c'est déjà une chaîne, la retourner
  if (typeof role === 'string') {
    return String(role).trim();
  }
  
  // Si c'est un objet, essayer d'extraire la propriété appropriée
  if (typeof role === 'object' && role !== null) {
    // Essayer différentes propriétés possibles
    return role.name || role.role || role.type || role.label || String(role);
  }
  
  // Fallback vers une chaîne
  const raw = String(role || '');
  return raw;
};

// Normalize role to canonical names used across the app
export const normalizeRole = (role: any): string => {
  const raw = extractUserRole(role).trim();
  const key = raw.toLowerCase();

  const map: Record<string, string> = {
    'super admin': 'Super Admin',
    'superadmin': 'Super Admin',
    'admin': 'Admin',
    'chief': 'Chief',
    'chef': 'Chief',
    'hostess': 'Hostess',
    'hotesse': 'Hostess',
    'handling': 'Handling',
    'handler': 'Handling',
    'manutention': 'Handling',
    'manutentionnaire': 'Handling',
    'accountant': 'Accountant',
    'driver': 'Driver',
    'chauffeur': 'Driver'
  };

  return map[key] || raw;
};

/**
 * Vérifie si l'utilisateur a le rôle requis
 */
export const hasRole = (userRole: any, requiredRole: string): boolean => {
  const extractedRole = normalizeRole(userRole);
  return String(extractedRole).toLowerCase() === String(requiredRole).toLowerCase();
};

/**
 * Vérifie si l'utilisateur a l'un des rôles requis
 */
export const hasAnyRole = (userRole: any, requiredRoles: string[]): boolean => {
  const extractedRole = normalizeRole(userRole);
  return requiredRoles.some(r => String(r).toLowerCase() === String(extractedRole).toLowerCase());
};

/**
 * Obtient le nom du rôle pour l'affichage
 */
export const getRoleDisplayName = (role: any): string => {
  const extractedRole = normalizeRole(role);
  
  // Mapping des rôles pour l'affichage
  const roleNames: Record<string, string> = {
    'Super Admin': 'Super Administrateur',
    'Admin': 'Administrateur',
    'Chief': 'Chef',
    'Hostess': 'Hôtesse',
    'Handling': 'Manutentionnaire',
    'Accountant': 'Comptable',
    'Driver': 'Chauffeur'
  };
  
  return roleNames[extractedRole] || extractedRole;
};

/**
 * Obtient la couleur associée au rôle
 */
export const getRoleColor = (role: any): string => {
  const extractedRole = normalizeRole(role);
  
  const roleColors: Record<string, string> = {
    'Super Admin': 'text-red-600',
    'Admin': 'text-red-400',
    'Chief': 'text-blue-400',
    'Hostess': 'text-purple-400',
    'Handling': 'text-orange-400',
    'Accountant': 'text-green-400',
    'Driver': 'text-yellow-400'
  };
  
  return roleColors[extractedRole] || 'text-gray-400';
};

