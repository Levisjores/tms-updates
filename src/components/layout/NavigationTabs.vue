<template>
  <div v-if="visibleTabs.length > 0" class="tms-navigation">
    <router-link
      v-for="tab in visibleTabs"
      :key="tab.name"
      :to="tab.disabled ? '#' : tab.to"
      :class="[
        'tms-nav-tab',
        $route.path === tab.to ? 'active' : '',
        tab.disabled ? 'disabled' : ''
      ]"
      @click="tab.disabled ? (e) => e.preventDefault() : undefined"
    >
      <component :is="tab.icon" class="tms-nav-tab-icon" />
      <span>{{ tab.label }}</span>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { computed, watch, ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import {
  HomeIcon,
  MapPinIcon,
  TruckIcon,
  UserIcon,
  CalendarDaysIcon,
  UserGroupIcon,
  UsersIcon,
  CogIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/vue/24/outline';
import { useAuthStore } from '@/stores/auth';
import { normalizeRole } from '@/utils/roleUtils';

const authStore = useAuthStore();
const { user, isAuthenticated } = storeToRefs(authStore);
const userRoleCache = ref<string | null>(null);

const allTabs = [
  {
    name: 'dashboard',
    label: 'Tableau de bord',
    icon: HomeIcon,
    to: '/',
    roles: ['Super Admin', 'Admin', 'Chief', 'Hostess', 'Accountant']
  },
  {
    name: 'travels',
    label: 'Voyages',
    icon: CalendarDaysIcon,
    to: '/travels',
    roles: ['Super Admin', 'Admin', 'Chief', 'Hostess']
  },
  {
    name: 'reservations',
    label: 'Réservations',
    icon: ClipboardDocumentListIcon,
    to: '/reservations',
    roles: ['Super Admin', 'Admin', 'Chief', 'Hostess']
  },
  {
    name: 'customers',
    label: 'Clients',
    icon: UserGroupIcon,
    to: '/customers',
    roles: ['Super Admin', 'Admin', 'Chief', 'Hostess']
  },
  {
    name: 'destinations',
    label: 'Destinations',
    icon: MapPinIcon,
    to: '/destinations',
    roles: ['Super Admin', 'Admin', 'Chief']
  },
  {
    name: 'vehicles',
    label: 'Véhicules',
    icon: TruckIcon,
    to: '/vehicles',
    roles: ['Super Admin', 'Admin', 'Chief']
  },
  {
    name: 'drivers',
    label: 'Chauffeurs',
    icon: UserIcon,
    to: '/drivers',
    roles: ['Super Admin', 'Admin', 'Chief']
  },
  {
    name: 'handling',
    label: 'Manutention',
    icon: ClipboardDocumentListIcon,
    to: '/handling',
    roles: ['Super Admin', 'Admin', 'Chief', 'Handling']
  },
  {
    name: 'users',
    label: 'Utilisateurs',
    icon: UsersIcon,
    to: '/users',
    roles: ['Super Admin', 'Admin']
  },
  {
    name: 'settings',
    label: 'Paramètres',
    icon: CogIcon,
    to: '/settings',
    roles: ['Super Admin', 'Admin', 'Chief']
  }
];

// Fonction pour extraire et normaliser le rôle en utilisant normalizeRole
const extractAndNormalizeRole = (userRole: any): string | null => {
  if (!userRole) return null;

  try {
    const normalized = normalizeRole(userRole);
    if (normalized && typeof normalized === 'string' && normalized.trim() !== '') {
      return normalized.trim();
    }
  } catch {
    // Ignorer les erreurs
  }

  return null;
};

// Fonction pour mettre à jour le cache du rôle
const updateRoleCache = () => {
  if (isAuthenticated.value && user.value && user.value.role) {
    const normalized = extractAndNormalizeRole(user.value.role);
    userRoleCache.value = normalized;
  } else {
    userRoleCache.value = null;
  }
};

// Mettre à jour le cache du rôle quand l'utilisateur change
watch([user, isAuthenticated], updateRoleCache, { immediate: true, deep: true });

// Forcer la mise à jour au montage du composant
onMounted(() => {
  updateRoleCache();
  // Si on n'a pas de cache mais qu'on a un utilisateur, essayer de rafraîchir l'utilisateur
  if (isAuthenticated.value && user.value && !userRoleCache.value && user.value.role) {
    // Attendre un peu pour laisser le temps aux données de se charger
    setTimeout(() => {
      updateRoleCache();
    }, 100);
  }
});

const visibleTabs = computed(() => {
  // Si l'utilisateur n'est pas connecté, ne pas afficher de menus
  if (!isAuthenticated.value || !user.value) {
    return [];
  }
  
  // Utiliser le cache du rôle si disponible, sinon essayer d'extraire
  let normalizedRole: string | null = userRoleCache.value;
  
  // Si le cache est vide mais qu'on a un rôle, essayer de l'extraire
  if (!normalizedRole && user.value.role) {
    normalizedRole = extractAndNormalizeRole(user.value.role);
    if (normalizedRole) {
      userRoleCache.value = normalizedRole;
    }
  }
  
  // Si on n'a toujours pas de rôle, retourner un tableau vide
  if (!normalizedRole) {
    return [];
  }
  
  // Vérifier si le rôle est Handling (comparaison stricte et insensible à la casse)
  const isHandling = normalizedRole === 'Handling' || normalizedRole.toLowerCase() === 'handling';
  
  // Pour le manutentionnaire, afficher TOUS les menus mais seulement Manutention et Paramètres sont accessibles
  if (isHandling) {
    // Montrer uniquement le dashboard et les onglets qui déclarent explicitement la permission "Handling"
    return allTabs
      .filter(tab =>
        tab.name === 'dashboard' || (
          tab.roles && tab.roles.includes('Handling') && tab.name !== 'settings'
        )
      )
      .map(tab => ({
        name: tab.name,
        label: tab.label,
        icon: tab.icon,
        to: tab.to,
        disabled: false
      }));
  }
  
  // Pour les autres rôles, filtrer normalement selon les permissions
  return allTabs
    .filter(tab => tab.roles.includes(normalizedRole))
    .map(tab => ({
      name: tab.name,
      label: tab.label,
      icon: tab.icon,
      to: tab.to,
      disabled: false
    }));
});
</script>
