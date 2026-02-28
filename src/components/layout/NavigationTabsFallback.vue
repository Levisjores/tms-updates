<template>
  <div class="tms-navigation">
    <!-- Fallback: afficher tous les onglets si problème d'authentification -->
    <router-link
      v-for="tab in allTabs"
      :key="tab.name"
      :to="tab.to"
      :class="[
        'tms-nav-tab',
        $route.path === tab.to ? 'active' : ''
      ]"
    >
      <component :is="tab.icon" class="tms-nav-tab-icon" />
      <span>{{ tab.label }}</span>
    </router-link>
  </div>
</template>

<script setup lang="ts">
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

const allTabs = [
  {
    name: 'dashboard',
    label: 'Tableau de bord',
    icon: HomeIcon,
    to: '/',
  },
  {
    name: 'travels',
    label: 'Voyages',
    icon: CalendarDaysIcon,
    to: '/travels',
  },
  {
    name: 'reservations',
    label: 'Réservations',
    icon: ClipboardDocumentListIcon,
    to: '/reservations',
  },
  {
    name: 'customers',
    label: 'Clients',
    icon: UserGroupIcon,
    to: '/customers',
  },
  {
    name: 'destinations',
    label: 'Destinations',
    icon: MapPinIcon,
    to: '/destinations',
  },
  {
    name: 'vehicles',
    label: 'Véhicules',
    icon: TruckIcon,
    to: '/vehicles',
  },
  {
    name: 'drivers',
    label: 'Chauffeurs',
    icon: UserIcon,
    to: '/drivers',
  },
  {
    name: 'handling',
    label: 'Manutention',
    icon: ClipboardDocumentListIcon,
    to: '/handling',
  },
  {
    name: 'users',
    label: 'Utilisateurs',
    icon: UsersIcon,
    to: '/users',
  },
  {
    name: 'settings',
    label: 'Paramètres',
    icon: CogIcon,
    to: '/settings',
  }
];
</script>

<style scoped>
.tms-navigation {
  display: flex;
  background-color: #1f2937;
  border-bottom: 1px solid #374151;
  padding: 0 1rem;
}

.tms-nav-tab {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  color: #d1d5db;
  text-decoration: none;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.tms-nav-tab:hover {
  background-color: #374151;
  color: #f9fafb;
}

.tms-nav-tab.active {
  color: #60a5fa;
  border-bottom-color: #60a5fa;
  background-color: #1e40af;
}

.tms-nav-tab-icon {
  width: 1rem;
  height: 1rem;
}
</style>
