<template>
  <div class="bg-white border-b border-gray-200 px-6">
    <nav class="flex space-x-8">
      <router-link
        v-for="tab in availableTabs"
        :key="tab.name"
        :to="tab.path"
        class="nav-tab"
        :class="{ 'nav-tab-active': $route.name === tab.name }"
      >
        <component :is="tab.icon" class="h-4 w-4 mr-2" />
        {{ tab.label }}
      </router-link>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

// Icônes SVG comme composants
const DashboardIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v4H8V5z" />
    </svg>
  `
};

const DestinationsIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  `
};

const VehiclesIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
  `
};

const DriversIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
    </svg>
  `
};

const TravelsIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  `
};

const ReservationsIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  `
};

const CustomersIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
    </svg>
  `
};

const HandlingIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  `
};

const UsersIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
    </svg>
  `
};

const SettingsIcon = {
  template: `
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  `
};

// Configuration des onglets
const allTabs = [
  {
    name: 'dashboard',
    path: '/',
    label: 'Tableau de Bord',
    icon: DashboardIcon,
    roles: []
  },
  {
    name: 'destinations',
    path: '/destinations',
    label: 'Destinations',
    icon: DestinationsIcon,
    roles: ['Admin', 'Chief']
  },
  {
    name: 'vehicles',
    path: '/vehicles',
    label: 'Véhicules',
    icon: VehiclesIcon,
    roles: ['Admin', 'Chief']
  },
  {
    name: 'drivers',
    path: '/drivers',
    label: 'Conducteurs',
    icon: DriversIcon,
    roles: ['Admin', 'Chief']
  },
  {
    name: 'travels',
    path: '/travels',
    label: 'Voyages',
    icon: TravelsIcon,
    roles: ['Admin', 'Chief', 'Hostess']
  },
  {
    name: 'reservations',
    path: '/reservations',
    label: 'Réservations',
    icon: ReservationsIcon,
    roles: ['Admin', 'Chief', 'Hostess']
  },
  {
    name: 'customers',
    path: '/customers',
    label: 'Clients',
    icon: CustomersIcon,
    roles: ['Admin', 'Chief', 'Hostess']
  },
  {
    name: 'handling',
    path: '/handling',
    label: 'Colis',
    icon: HandlingIcon,
    roles: ['Admin', 'Chief', 'Handling']
  },
  {
    name: 'users',
    path: '/users',
    label: 'Utilisateurs',
    icon: UsersIcon,
    roles: ['Admin']
  },
  {
    name: 'settings',
    path: '/settings',
    label: 'Paramètres',
    icon: SettingsIcon,
    roles: ['Admin']
  }
];

// Filtrer les onglets selon les permissions de l'utilisateur
const availableTabs = computed(() => {
  if (!authStore.user) return [];
  
  return allTabs.filter(tab => {
    if (tab.roles.length === 0) return true;
    return authStore.hasAnyRole(tab.roles);
  });
});
</script>

<style scoped>
.nav-tab {
  @apply flex items-center px-3 py-4 text-sm font-medium text-gray-500 border-b-2 border-transparent hover:text-gray-700 hover:border-gray-300 transition-colors;
}

.nav-tab-active {
  @apply text-blue-600 border-blue-600;
}

.nav-tab:hover {
  @apply text-gray-700;
}
</style>
