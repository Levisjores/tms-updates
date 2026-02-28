<template>
  <div class="p-6">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Tableau de Bord</h1>
      <p class="mt-2 text-gray-600">Bienvenue, {{ authStore.user?.name || 'Utilisateur' }}</p>
    </div>

    <!-- Statistiques -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3a4 4 0 118 0v4m-4 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Voyages du jour</dt>
                <dd class="text-lg font-medium text-gray-900">{{ stats.todayTravels }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Réservations actives</dt>
                <dd class="text-lg font-medium text-gray-900">{{ stats.activeReservations }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Colis en attente</dt>
                <dd class="text-lg font-medium text-gray-900">{{ stats.pendingHandling }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white overflow-hidden shadow rounded-lg">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">Chiffre d'affaires</dt>
                <dd class="text-lg font-medium text-gray-900">{{ formatCurrency(stats.revenueToday) }}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Actions rapides -->
    <div class="bg-white shadow rounded-lg p-6 mb-8">
      <h2 class="text-lg font-medium text-gray-900 mb-4">Actions rapides</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          @click="navigateTo('/destinations')"
          class="flex items-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <svg class="h-8 w-8 text-blue-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <div class="text-left">
            <p class="font-medium text-gray-900">Destinations</p>
            <p class="text-sm text-gray-500">Gérer les destinations</p>
          </div>
        </button>

        <button
          @click="navigateTo('/vehicles')"
          class="flex items-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <svg class="h-8 w-8 text-green-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
          <div class="text-left">
            <p class="font-medium text-gray-900">Véhicules</p>
            <p class="text-sm text-gray-500">Gérer la flotte</p>
          </div>
        </button>

        <button
          @click="navigateTo('/travels')"
          class="flex items-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <svg class="h-8 w-8 text-purple-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <div class="text-left">
            <p class="font-medium text-gray-900">Voyages</p>
            <p class="text-sm text-gray-500">Planifier les voyages</p>
          </div>
        </button>
      </div>
    </div>

    <!-- Voyages récents -->
    <div class="bg-white shadow rounded-lg">
      <div class="px-6 py-4 border-b border-gray-200">
        <h2 class="text-lg font-medium text-gray-900">Voyages récents</h2>
      </div>
      <div class="p-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        
        <div v-else-if="error" class="text-center py-8">
          <p class="text-red-600">{{ error }}</p>
          <button @click="loadTravels" class="mt-2 text-blue-600 hover:text-blue-800">
            Réessayer
          </button>
        </div>
        
        <div v-else-if="travels.length === 0" class="text-center py-8 text-gray-500">
          Aucun voyage trouvé
        </div>
        
        <div v-else class="space-y-4">
          <div
            v-for="travel in travels.slice(0, 5)"
            :key="travel.id"
            class="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
          >
            <div class="flex items-center space-x-4">
              <div class="flex-shrink-0">
                <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span class="text-sm font-medium text-blue-600">#{{ travel.number }}</span>
                </div>
              </div>
              <div>
                <p class="font-medium text-gray-900">{{ travel.destination?.city }}</p>
                <p class="text-sm text-gray-500">{{ formatDate(travel.departure_at) }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <span
                :class="getStatusClass(travel.status)"
                class="px-2 py-1 text-xs font-medium rounded-full"
              >
                {{ travel.status }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useTravelStore } from '@/stores/travel';
import { useApi } from '@/composables';
import type { Travel } from '@/types';

const router = useRouter();
const authStore = useAuthStore();
const travelStore = useTravelStore();

// État local
const travels = ref<Travel[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

// Statistiques mockées (à remplacer par de vrais appels API)
const stats = ref({
  todayTravels: 12,
  activeReservations: 45,
  pendingHandling: 8,
  revenueToday: 125000
});

// Charger les voyages
const loadTravels = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    await travelStore.fetchTravels({ limit: 5 });
    travels.value = travelStore.travels;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
};

// Navigation
const navigateTo = (path: string) => {
  router.push(path);
};

// Utilitaires
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF'
  }).format(amount);
};

const getStatusClass = (status: string) => {
  const classes = {
    'Scheduled': 'bg-blue-100 text-blue-800',
    'In Progress': 'bg-yellow-100 text-yellow-800',
    'Completed': 'bg-green-100 text-green-800',
    'Cancelled': 'bg-red-100 text-red-800'
  };
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800';
};

// Initialisation
onMounted(() => {
  loadTravels();
});
</script>

<style scoped>
/* Styles spécifiques si nécessaire */
</style>
