<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-white mb-2">Tableau de bord</h1>
      <p class="text-gray-400">Vue d'ensemble de votre activité transport</p>
    </div>
    
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-400 mb-1">Voyages aujourd'hui</p>
            <p class="text-2xl font-bold text-white">{{ stats.today_travels }}</p>
          </div>
          <div class="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
            <CalendarDaysIcon class="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      
      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-400 mb-1">Réservations actives</p>
            <p class="text-2xl font-bold text-white">{{ stats.active_reservations }}</p>
          </div>
          <div class="w-12 h-12 bg-secondary-600 rounded-lg flex items-center justify-center">
            <ClipboardDocumentListIcon class="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      
      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-400 mb-1">Manutention en attente</p>
            <p class="text-2xl font-bold text-white">{{ stats.pending_handling }}</p>
          </div>
          <div class="w-12 h-12 bg-accent-600 rounded-lg flex items-center justify-center">
            <ArchiveBoxIcon class="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
      
      <div class="card p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-400 mb-1">Chiffre d'affaires du jour</p>
            <p class="text-2xl font-bold text-white">{{ formatCurrency(stats.revenue_today) }}</p>
          </div>
          <div class="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
            <CurrencyDollarIcon class="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
    </div>
    
    <!-- Quick Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Today's Travels -->
      <div class="card">
        <div class="p-6 border-b border-gray-700">
          <h3 class="text-lg font-semibold text-white">Voyages d'aujourd'hui</h3>
        </div>
        <div class="p-6">
          <div v-if="todayTravels.length === 0" class="text-center py-8">
            <CalendarDaysIcon class="w-12 h-12 text-gray-500 mx-auto mb-3" />
            <p class="text-gray-400">Aucun voyage programmé aujourd'hui</p>
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="travel in todayTravels.slice(0, 5)"
              :key="travel.id"
              class="flex items-center justify-between p-3 bg-gray-750 rounded-lg"
            >
              <div>
                <p class="font-medium text-white">#{{ travel.number }} - {{ travel.destination.city }}</p>
                <p class="text-sm text-gray-400">{{ travel.vehicle.name }} • {{ formatTime(travel.departure_at) }}</p>
              </div>
              <div class="text-right">
                <p class="text-sm text-gray-300">{{ getOccupancyRate(travel) }}%</p>
                <p class="text-xs text-gray-400">occupation</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Quick Actions -->
      <div class="card">
        <div class="p-6 border-b border-gray-700">
          <h3 class="text-lg font-semibold text-white">Actions rapides</h3>
        </div>
        <div class="p-6">
          <div class="grid grid-cols-2 gap-4">
            <router-link
              to="/travels"
              class="p-4 bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors group"
            >
              <CalendarDaysIcon class="w-8 h-8 text-white mb-2" />
              <p class="text-white font-medium">Nouveau voyage</p>
            </router-link>
            
            <router-link
              to="/reservations"
              class="p-4 bg-secondary-600 hover:bg-secondary-700 rounded-lg transition-colors group"
            >
              <ClipboardDocumentListIcon class="w-8 h-8 text-white mb-2" />
              <p class="text-white font-medium">Réservation</p>
            </router-link>
            
            <router-link
              to="/customers"
              class="p-4 bg-accent-600 hover:bg-accent-700 rounded-lg transition-colors group"
            >
              <UserGroupIcon class="w-8 h-8 text-white mb-2" />
              <p class="text-white font-medium">Nouveau client</p>
            </router-link>
            
            <router-link
              to="/handling"
              class="p-4 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors group"
            >
              <ArchiveBoxIcon class="w-8 h-8 text-white mb-2" />
              <p class="text-white font-medium">Manutention</p>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  CalendarDaysIcon,
  ClipboardDocumentListIcon,
  ArchiveBoxIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
} from '@heroicons/vue/24/outline';
import { useTravelStore } from '@/stores/travel';
import { dashboardService } from '@/services/dashboardService';
import type { DashboardStats, Travel } from '@/types';

const travelStore = useTravelStore();

const stats = ref<DashboardStats>({
  today_travels: 0,
  active_reservations: 0,
  pending_handling: 0,
  revenue_today: 0,
});

const loading = ref(true);

const todayTravels = computed(() => travelStore.todayTravels);

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatTime = (datetime: string) => {
  return new Date(datetime).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getOccupancyRate = (travel: Travel) => {
  if (!travel.reservations || travel.reservations.length === 0) return 0;
  return Math.round((travel.reservations.length / travel.vehicle.seats) * 100);
};

onMounted(async () => {
  try {
    loading.value = true;
    
    // Charger les statistiques depuis l'API
    const dashboardStats = await dashboardService.getStats();
    stats.value = dashboardStats;
    
    // Charger les données de voyages pour l'affichage
    await Promise.all([
      travelStore.fetchTravels({ today: true }),
      travelStore.fetchDestinations(),
      travelStore.fetchVehicles(),
      travelStore.fetchDrivers()
    ]);
  } catch (error) {
    console.error('❌ Erreur lors du chargement des statistiques:', error);
  } finally {
    loading.value = false;
  }
});
</script>
