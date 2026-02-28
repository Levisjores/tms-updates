import { Router } from 'vue-router';
import { useLicenseStore } from '@/stores/license';

/**
 * Middleware de garde pour vérifier la licence
 */
export function setupLicenseGuard(router: Router) {
  // Routes qui nécessitent une licence valide
  const protectedRoutes = [
    '/dashboard',
    '/customers',
    '/drivers',
    '/vehicles',
    '/destinations',
    '/travels',
    '/reservations',
    '/handling',
    '/settings',
    '/users'
  ];

  // Routes exclues de la vérification de licence
  const excludedRoutes = [
    '/login',
    '/license-activation',
    '/license-expired',
    '/'
  ];

  router.beforeEach(async (to, from, next) => {
    console.log('🔐 [LICENSE_GUARD] Vérification de la licence pour:', to.path);

    // Vérifier si la route est exclue
    if (excludedRoutes.includes(to.path)) {
      console.log('✅ [LICENSE_GUARD] Route exclue de la vérification');
      return next();
    }

    // Vérifier si la route est protégée
    const isProtectedRoute = protectedRoutes.some(route => 
      to.path.startsWith(route)
    );

    if (!isProtectedRoute) {
      console.log('✅ [LICENSE_GUARD] Route non protégée');
      return next();
    }

    try {
      const licenseStore = useLicenseStore();

      // Charger la licence stockée localement d'abord
      if (!licenseStore.licenseInfo) {
        licenseStore.loadStoredLicense();
      }

      // Vérifier le statut de la licence
      const status = await licenseStore.checkLicenseStatus();

      console.log('🔍 [LICENSE_GUARD] Statut de la licence:', status);

      if (status.valid && licenseStore.isLicenseActive) {
        console.log('✅ [LICENSE_GUARD] Licence valide, accès autorisé');
        return next();
      }

      // Rediriger selon le statut de la licence
      if (status.requires_activation || licenseStore.requiresActivation) {
        console.log('⚠️ [LICENSE_GUARD] Licence non activée, redirection vers l\'activation');
        return next('/license-activation');
      }

      if (status.requires_renewal || licenseStore.isLicenseExpired) {
        console.log('⚠️ [LICENSE_GUARD] Licence expirée, redirection vers le renouvellement');
        return next('/license-expired');
      }

      // Si la licence n'est pas valide pour une autre raison
      console.log('❌ [LICENSE_GUARD] Licence invalide, redirection vers l\'activation');
      return next('/license-activation');

    } catch (error) {
      console.error('❌ [LICENSE_GUARD] Erreur lors de la vérification de la licence:', error);
      
      // En cas d'erreur, essayer de charger la licence stockée localement
      const licenseStore = useLicenseStore();
      licenseStore.loadStoredLicense();

      if (licenseStore.isLicenseValidLocally()) {
        console.log('⚠️ [LICENSE_GUARD] Utilisation de la licence stockée localement');
        return next();
      }

      // Sinon, rediriger vers l'activation
      console.log('❌ [LICENSE_GUARD] Aucune licence valide trouvée, redirection vers l\'activation');
      return next('/license-activation');
    }
  });
}

/**
 * Vérifier si une fonctionnalité est autorisée par la licence
 */
export function hasFeature(feature: string): boolean {
  const licenseStore = useLicenseStore();
  return licenseStore.features.includes(feature) || licenseStore.features.includes('all');
}

/**
 * Vérifier si les limites de la licence sont respectées
 */
export function checkLicenseLimits(usage: { users?: number; vehicles?: number; destinations?: number }): boolean {
  const licenseStore = useLicenseStore();
  
  if (!licenseStore.licenseInfo) {
    return false;
  }

  const limits = licenseStore.limits;

  if (usage.users && usage.users >= limits.users) {
    return false;
  }

  if (usage.vehicles && usage.vehicles >= limits.vehicles) {
    return false;
  }

  if (usage.destinations && usage.destinations >= limits.destinations) {
    return false;
  }

  return true;
}















