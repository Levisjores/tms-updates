import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useLicenseStore } from '@/stores/license';
import { hasAnyRole, extractUserRole } from '@/utils/roleUtils';

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresGuest: true },
    },
    {
      path: '/license-activation',
      name: 'license-activation',
      component: () => import('@/views/LicenseActivationView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/license-expired',
      name: 'license-expired',
      component: () => import('@/views/LicenseExpiredView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/tracking/:number?',
      name: 'tracking',
      component: () => import('@/views/TrackingView.vue'),
      meta: { requiresGuest: false, requiresAuth: false },
    },
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/restricted-dashboard',
      name: 'restricted-dashboard',
      component: () => import('@/views/RestrictedDashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/destinations',
      name: 'destinations',
      component: () => import('@/views/DestinationsView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief'] },
    },
    {
      path: '/vehicles',
      name: 'vehicles',
      component: () => import('@/views/VehiclesView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief'] },
    },
    {
      path: '/drivers',
      name: 'drivers',
      component: () => import('@/views/DriversView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief'] },
    },
    {
      path: '/travels',
      name: 'travels',
      component: () => import('@/views/TravelsView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief', 'Hostess'] },
    },
    {
      path: '/reservations',
      name: 'reservations',
      component: () => import('@/views/ReservationsView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief', 'Hostess'] },
    },
    {
      path: '/customers',
      name: 'customers',
      component: () => import('@/views/CustomersView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief', 'Hostess'] },
    },
    {
      path: '/handling',
      name: 'handling',
      component: () => import('@/views/HandlingView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief', 'Handling'] },
    },
    {
      path: '/users',
      name: 'users',
      component: () => import('@/views/UsersView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin'] },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/SettingsView.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief', 'Handling'] },
    },
    {
      path: '/test/print',
      name: 'print-test',
      component: () => import('@/components/test/PrintTestSimple.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief', 'Hostess'] },
    },
    {
      path: '/test/modal-print',
      name: 'modal-print-debug',
      component: () => import('@/components/test/ModalPrintDebug.vue'),
      meta: { requiresAuth: true, roles: ['Super Admin', 'Admin', 'Chief', 'Hostess'] },
    },
  ],
});

router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore();
  const licenseStore = useLicenseStore();
  
  // Initialiser la session de manière robuste
  if (!authStore.isAuthenticated && !authStore.token) {
    try {
      // Initialisation synchrone immédiate
      authStore.initAuthSync();
      
      // Attendre un peu plus longtemps pour les adresses IP
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Si on a un token mais pas d'utilisateur, essayer de récupérer les données utilisateur
      if (authStore.token && !authStore.user) {
        try {
          await authStore.verifyTokenAsync();
        } catch (error) {
          // Erreur silencieuse
        }
      }
    } catch (error) {
      // Erreur silencieuse
    }
  }
  
  // Rediriger les utilisateurs connectés qui tentent d'accéder au login
  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    return next('/');
  }
  
  // Rediriger les utilisateurs non connectés vers le login
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next('/login');
  }
  
  // Vérification de licence pour toutes les routes nécessitant l'authentification
  if (to.meta.requiresAuth && authStore.isAuthenticated) {
    // Éviter la boucle de vérification sur les pages de licence
    const isLicenseRoute = to.path.startsWith('/license-activation') || to.path.startsWith('/license-expired');
    if (!isLicenseRoute) {
      try {
        const status = await licenseStore.checkLicenseStatus();
        if (!status.valid) {
          if (status.requires_activation) return next('/license-activation');
          if (status.requires_renewal || status.status === 'expired') return next('/license-expired');
          return next('/license-activation');
        }
      } catch {
        // En cas d'erreur réseau, laisser passer si une licence locale valide existe
        if (!licenseStore.isLicenseActive) {
          return next('/license-activation');
        }
      }
    }
  }

  // Rediriger le manutentionnaire vers /handling s'il essaie d'accéder au dashboard
  if (to.path === '/' && authStore.user) {
    const userRole = extractUserRole(authStore.user.role);
    if (userRole === 'Handling') {
      return next('/handling');
    }
    // Utilisateurs non‑privés voient la version restreinte du dashboard
    if (!hasAnyRole(authStore.user.role, ['Super Admin', 'Admin', 'Chief'])) {
      return next('/restricted-dashboard');
    }
  }
  
  // Vérifier les rôles
  if (to.meta.roles && authStore.user) {
    const allowedRoles = to.meta.roles as string[];
    
    if (!hasAnyRole(authStore.user.role, allowedRoles)) {
      // Rediriger le manutentionnaire vers /handling au lieu de /
      const userRole = extractUserRole(authStore.user.role);
      if (userRole === 'Handling') {
        return next('/handling');
      }
      return next('/');
    }
  }
  
  next();
});

export default router;