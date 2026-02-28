import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresGuest: true },
    },
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/destinations',
      name: 'destinations',
      component: () => import('@/views/DestinationsView.vue'),
      meta: { requiresAuth: true, roles: ['Admin', 'Chief'] },
    },
    {
      path: '/vehicles',
      name: 'vehicles',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
      meta: { requiresAuth: true, roles: ['Admin', 'Chief'] },
    },
    {
      path: '/drivers',
      name: 'drivers',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
      meta: { requiresAuth: true, roles: ['Admin', 'Chief'] },
    },
    {
      path: '/travels',
      name: 'travels',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
      meta: { requiresAuth: true, roles: ['Admin', 'Chief', 'Hostess'] },
    },
    {
      path: '/reservations',
      name: 'reservations',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
      meta: { requiresAuth: true, roles: ['Admin', 'Chief', 'Hostess'] },
    },
    {
      path: '/customers',
      name: 'customers',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
      meta: { requiresAuth: true, roles: ['Admin', 'Chief', 'Hostess'] },
    },
    {
      path: '/handling',
      name: 'handling',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
      meta: { requiresAuth: true, roles: ['Admin', 'Chief', 'Handling'] },
    },
    {
      path: '/users',
      name: 'users',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
      meta: { requiresAuth: true, roles: ['Admin'] },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
      meta: { requiresAuth: true, roles: ['Admin'] },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/DashboardView.vue'), // Placeholder
    },
  ],
});

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();

  // Si l'utilisateur n'est pas authentifié et essaie d'accéder à une route protégée
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login');
    return;
  }

  // Si l'utilisateur est authentifié et essaie d'accéder à la page de login
  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/');
    return;
  }

  // Vérification des rôles
  if (to.meta.roles && authStore.user) {
    const userRoles = to.meta.roles as string[];
    if (!authStore.hasAnyRole(userRoles)) {
      // Rediriger vers le dashboard si l'utilisateur n'a pas les permissions
      next('/');
      return;
    }
  }

  next();
});

export default router;
