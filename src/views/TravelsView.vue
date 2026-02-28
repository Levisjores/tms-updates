<template>
  <div class="p-6">
    <!-- Indicateur de chargement -->
    <div v-if="loading" class="flex justify-center items-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      <span class="ml-3 text-gray-300">Chargement des voyages...</span>
    </div>
    
    <!-- Message d'erreur -->
    <div v-else-if="error" class="bg-red-900/50 border border-red-500 rounded-lg p-4 mb-6">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-400">Erreur de chargement</h3>
          <p class="text-sm text-red-300 mt-1">{{ error }}</p>
        </div>
      </div>
    </div>

    <!-- Sélecteur de nombre d'éléments par page -->
    <div class="mb-4 flex justify-end">
      <PageSizeSelector
        v-model="perPage"
        @update:modelValue="loadTravels"
      />
    </div>

    <!-- Table des voyages -->
    <BaseTable
      title="Voyages"
      subtitle="Gestion des voyages et planning"
      :columns="columns"
      :data="travels"
      :actions="actions"
      @add="openAddModal"
      @action="handleAction"
      @row-double-click="openTravelDetail"
    >
      <template #number="{ value }">
        <span class="font-mono text-blue-400">#{{ value }}</span>
      </template>
      
          <template #destination="{ value }">
            <span class="text-gray-300">{{ value?.city || value || 'N/A' }}</span>
          </template>
          
          <template #vehicle="{ value }">
            <span class="text-gray-300">{{ value?.name || value || 'N/A' }}</span>
          </template>
          
          <template #driver="{ value }">
            <span class="text-gray-300">{{ value?.full_name || value?.name || 'N/A' }}</span>
          </template>
          
          <template #reservation_count="{ value }">
            <span class="text-blue-400 font-medium">{{ value || 0 }}</span>
          </template>
          
          <template #released="{ value }">
            <span v-if="value" class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-900/30 text-green-400 border border-green-500/30">
              <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
              Libéré
            </span>
            <span v-else class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-900/30 text-orange-400 border border-orange-500/30">
              <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
              </svg>
              Non libéré
            </span>
          </template>
          
          <template #departure_at="{ value }">
            <span class="text-gray-300">{{ formatDateTime(value) }}</span>
          </template>
    </BaseTable>

    <!-- Filtres et recherche -->
    <div class="mb-6 space-y-4">
      <!-- Barre de recherche -->
      <div class="flex gap-4 items-center">
        <div class="flex-1">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher par numéro, destination, véhicule ou conducteur..."
            class="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            @input="debouncedSearch"
          />
        </div>
        <BaseButton
          variant="secondary"
          size="sm"
          @click="showFilterModal = true"
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
          </svg>
          Filtres
        </BaseButton>
      </div>

      <!-- Boutons de filtres rapides -->
      <div class="flex gap-2 flex-wrap">
        <BaseButton
          variant="secondary"
          size="sm"
          :class="{ 'bg-blue-600 text-white': activeFilter === 'future' }"
          @click="loadFutureTravels"
        >
          Voyages futurs
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="sm"
          :class="{ 'bg-blue-600 text-white': activeFilter === 'today' }"
          @click="loadTodayTravels"
        >
          Aujourd'hui
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="sm"
          :class="{ 'bg-blue-600 text-white': activeFilter === 'all' }"
          @click="loadAllTravels"
        >
          Tous les voyages
        </BaseButton>
        
        <!-- Séparateur -->
        <div class="border-l border-gray-600 mx-2"></div>
        
        <!-- Filtres libération -->
        <BaseButton
          variant="secondary"
          size="sm"
          :class="{ 'bg-green-600 text-white': releasedFilter === 'not_released' }"
          @click="loadNotReleasedTravels"
        >
          Non libérés
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="sm"
          :class="{ 'bg-orange-600 text-white': releasedFilter === 'released' }"
          @click="loadReleasedTravels"
        >
          Libérés
        </BaseButton>
        <BaseButton
          variant="secondary"
          size="sm"
          :class="{ 'bg-gray-600 text-white': releasedFilter === 'all' }"
          @click="loadAllReleasedStates"
        >
          Tous les états
        </BaseButton>
      </div>

      <!-- Indicateurs de filtres actifs -->
      <div v-if="activeFilter || searchQuery" class="flex gap-2 items-center">
        <span class="text-sm text-gray-400">Filtres actifs:</span>
        <span v-if="activeFilter" class="px-2 py-1 bg-blue-600 text-white text-xs rounded">
          {{ getFilterLabel(activeFilter) }}
        </span>
        <span v-if="searchQuery" class="px-2 py-1 bg-green-600 text-white text-xs rounded">
          Recherche: "{{ searchQuery }}"
        </span>
        <button
          @click="clearFilters"
          class="text-xs text-red-400 hover:text-red-300 underline"
        >
          Effacer tous les filtres
        </button>
      </div>
    </div>
    
    <!-- Add/Edit Modal -->
    <TravelModal
      :show="showModal"
      :travel="editingTravel"
      :loading="loading"
      @close="closeModal"
      @confirm="saveTravel"
    />

    <!-- Modal de détail du voyage -->
    <TravelDetailModal
      v-if="showDetailModal && selectedTravel"
      :is-open="showDetailModal"
      :travel="selectedTravel"
      @close="closeDetailModal"
      @save="saveTravelFromModal"
    />

    <!-- Modal de filtres avancés -->
    <TravelFilterModal
      :show="showFilterModal"
      :initial-filters="currentFilters"
      @close="closeFilterModal"
      @apply="applyFilters"
      @reset="resetFilters"
    />


    <!-- Modal de confirmation de suppression -->
    <BaseModal
      :show="showDeleteModal"
      title="Confirmer la suppression"
      @close="closeDeleteModal"
      @confirm="confirmDelete"
      confirm-text="Supprimer"
      confirm-variant="danger"
    >
      <div class="text-center">
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
          <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-white mb-2">Supprimer le voyage</h3>
        <p class="text-sm text-gray-400 mb-4">
          Êtes-vous sûr de vouloir supprimer le voyage 
          <span class="font-semibold text-white">#{{ travelToDelete?.number }}</span> ?
        </p>
        <p class="text-xs text-red-400">
          Cette action est irréversible et supprimera toutes les réservations associées.
        </p>
      </div>
    </BaseModal>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { PencilIcon, EyeIcon, TrashIcon } from '@heroicons/vue/24/outline';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import BaseButton from '@/components/ui/BaseButton.vue';
import PageSizeSelector from '@/components/ui/PageSizeSelector.vue';
import TravelDetailModal from '@/components/modals/TravelDetailModal.vue';
import TravelModal from '@/components/modals/TravelModal.vue';
import TravelFilterModal from '@/components/modals/TravelFilterModal.vue';
import { useTravelStore } from '@/stores/travel';
import { useAuthStore } from '@/stores/auth';
import type { Travel, TableColumn } from '@/types';

const travelStore = useTravelStore();
const authStore = useAuthStore();

const showModal = ref(false);
const showFilterModal = ref(false);
const showDetailModal = ref(false);
const showDeleteModal = ref(false);
const editingTravel = ref<Travel | undefined>();
const selectedTravel = ref<Travel | null>(null);
const travelToDelete = ref<Travel | null>(null);

// Filtres et recherche
const searchQuery = ref('');
const activeFilter = ref<'all' | 'today' | 'future' | null>('today');
const releasedFilter = ref<'all' | 'released' | 'not_released'>('not_released');
const perPage = ref(50);
const searchTimeout = ref<NodeJS.Timeout | null>(null);
const currentFilters = ref({});

// Utiliser les données du store avec vérifications de sécurité
const travels = computed(() => {
  try {
    return Array.isArray(travelStore.travels) ? travelStore.travels : [];
  } catch (error) {
    
    return [];
  }
});

const loading = computed(() => {
  try {
    return travelStore.loading?.travels || false;
  } catch (error) {
    
    return false;
  }
});

const error = computed(() => {
  try {
    return travelStore.errors?.travels || null;
  } catch (error) {
    
    return null;
  }
});

    const columns: TableColumn[] = [
      { key: 'number', label: 'Numéro', sortable: true, width: 'w-20' },
      { key: 'destination', label: 'Destination', sortable: true },
      { key: 'vehicle', label: 'Véhicule', sortable: true },
      { key: 'driver', label: 'Chauffeur', sortable: true },
      { key: 'reservation_count', label: 'Réservations', width: 'w-24' },
      { key: 'released', label: 'Statut', sortable: true, width: 'w-28' },
      { key: 'departure_at', label: 'Départ', sortable: true, width: 'w-32' },
    ];

const actions = [
  {
    name: 'view',
    label: 'Voir détails',
    icon: EyeIcon,
  },
  {
    name: 'edit',
    label: 'Modifier',
    icon: PencilIcon,
  },
  {
    name: 'delete',
    label: 'Supprimer',
    icon: TrashIcon,
    variant: 'danger' as const,
  },
];

const openAddModal = () => {
  editingTravel.value = undefined;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingTravel.value = undefined;
};

const saveTravel = async (data: any) => {
  try {
    console.log('🔍 Debug saveTravel:', {
      editingTravel: editingTravel.value,
      data,
      isEdit: !!editingTravel.value
    });
    
    if (editingTravel.value) {
      // Mise à jour d'un voyage existant
      console.log('🚀 Mise à jour voyage:', editingTravel.value.id, data);
      await travelStore.updateTravel(editingTravel.value.id, data);
    } else {
      // Création d'un nouveau voyage
      console.log('🚀 Création nouveau voyage:', data);
      await travelStore.addTravel(data);
    }
    
    // Recharger les données
    await travelStore.fetchTravels();
    
    closeModal();
  } catch (error) {
    // Erreur gérée par le store
  }
};

const handleAction = ({ action, item }: { action: string; item: Travel }) => {
  switch (action) {
    case 'view':
      openTravelDetail(item);
      break;
    case 'edit':
      editingTravel.value = item;
      showModal.value = true;
      break;
    case 'delete':
      travelToDelete.value = item;
      showDeleteModal.value = true;
      break;
  }
};

    // Gestion du modal de détail du voyage
    const openTravelDetail = async (travel: any) => {
      if (!travel) {
        
        return;
      }
      
      // Créer un objet voyage complet avec toutes les données nécessaires
      const completeTravel: Travel = {
        id: travel.id,
        number: travel.number,
        departure_at: travel.departure_at,
        destination_id: travel.destination_id,
        vehicle_id: travel.vehicle_id,
        driver_id: travel.driver_id,
        destination: travel.destination,
        vehicle: travel.vehicle,
        driver: travel.driver,
        reservations: travel.reservations || [],
        handling: travel.handling || [],
        reservation_count: travel.reservation_count || 0,
        created_at: travel.created_at,
        updated_at: travel.updated_at
      };
  
  try {
    // Utiliser nextTick pour s'assurer que le DOM est prêt
    await nextTick();
    selectedTravel.value = completeTravel;
    showDetailModal.value = true;
    
  } catch (error) {
    
  }
};

const closeDetailModal = () => {
  showDetailModal.value = false;
  selectedTravel.value = null;
};

const closeDeleteModal = () => {
  showDeleteModal.value = false;
  travelToDelete.value = null;
};

const confirmDelete = async () => {
  if (!travelToDelete.value) return;
  
  try {
    await travelStore.deleteTravel(travelToDelete.value.id);
    await travelStore.fetchTravels();
    closeDeleteModal();
  } catch (error) {
    // Erreur gérée par le store
  }
};

// Fonctions de filtrage
const loadAllTravels = async () => {
  activeFilter.value = 'all';
  searchQuery.value = '';
  await travelStore.fetchTravels();
};

const loadTodayTravels = async () => {
  console.log('🔍 Chargement des voyages du jour...');
  activeFilter.value = 'today';
  searchQuery.value = '';
  
  try {
    const filters: any = { today: true };
    // Ne pas appliquer le filtre released si on veut voir tous les voyages
    if (releasedFilter.value === 'released') {
      filters.released = true;
    } else if (releasedFilter.value === 'not_released') {
      filters.released = false;
    }
    // Si releasedFilter.value === 'all', on ne définit pas filters.released

    console.log('🔍 loadTodayTravels: filtres appliqués:', filters, 'releasedFilter:', releasedFilter.value);
    await travelStore.fetchTravels(filters);
    console.log('✅ Voyages du jour chargés:', travelStore.travels?.length || 0, 'voyages:', travelStore.travels?.map(v => ({
      id: v.id,
      number: v.number,
      departure_at: v.departure_at,
      released: v.released
    })));
  } catch (error) {
    console.error('❌ Erreur lors du chargement des voyages du jour:', error);
  }
};

// Fonctions pour les filtres de libération
const loadNotReleasedTravels = async () => {
  releasedFilter.value = 'not_released';
  if (activeFilter.value === 'today') {
    await loadTodayTravels();
  } else {
    await travelStore.fetchTravels({ 
      today: activeFilter.value === 'today',
      future: activeFilter.value === 'future',
      released: false 
    });
  }
};

const loadReleasedTravels = async () => {
  releasedFilter.value = 'released';
  if (activeFilter.value === 'today') {
    await loadTodayTravels();
  } else {
    await travelStore.fetchTravels({ 
      today: activeFilter.value === 'today',
      future: activeFilter.value === 'future',
      released: true 
    });
  }
};

const loadAllReleasedStates = async () => {
  releasedFilter.value = 'all';
  if (activeFilter.value === 'today') {
    await loadTodayTravels();
  } else {
    await travelStore.fetchTravels({ 
      today: activeFilter.value === 'today',
      future: activeFilter.value === 'future'
    });
  }
};

const loadFutureTravels = async () => {
  activeFilter.value = 'future';
  searchQuery.value = '';
  await travelStore.fetchTravels({ future: true });
};

const debouncedSearch = () => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value);
  }
  
  searchTimeout.value = setTimeout(async () => {
    if (searchQuery.value.trim()) {
      activeFilter.value = null;
      await travelStore.fetchTravels({ search: searchQuery.value.trim() });
    } else {
      await loadTodayTravels();
    }
  }, 500);
};

const clearFilters = async () => {
  searchQuery.value = '';
  activeFilter.value = 'today';
  releasedFilter.value = 'not_released';
  await loadTodayTravels();
};

const getFilterLabel = (filter: string) => {
  const labels = {
    all: 'Tous les voyages',
    today: 'Aujourd\'hui',
    future: 'Voyages futurs'
  };
  return labels[filter as keyof typeof labels] || filter;
};

// Fonctions pour les filtres avancés
const closeFilterModal = () => {
  showFilterModal.value = false;
};

const applyFilters = async (filters: any) => {
  currentFilters.value = { ...filters };
  showFilterModal.value = false;
  
  // Construire les paramètres de filtrage
  const filterParams: any = {};
  
  if (filters.status) {
    if (filters.status === 'today') filterParams.today = true;
    else if (filters.status === 'future') filterParams.future = true;
    // Pour 'past', on pourrait ajouter une logique spécifique
  }
  
  if (filters.startDate || filters.endDate) {
    // Ajouter la logique de filtrage par date si nécessaire
    filterParams.startDate = filters.startDate;
    filterParams.endDate = filters.endDate;
  }
  
  if (filters.destinationId) {
    filterParams.destination_id = filters.destinationId;
  }
  
  if (filters.vehicleId) {
    filterParams.vehicle_id = filters.vehicleId;
  }
  
  if (filters.driverId) {
    filterParams.driver_id = filters.driverId;
  }
  
  // Réinitialiser les autres filtres
  searchQuery.value = '';
  activeFilter.value = null;
  
  // Appliquer les filtres
  await travelStore.fetchTravels(filterParams);
};

const resetFilters = async () => {
  currentFilters.value = {};
  await loadTodayTravels();
};


const saveTravelFromModal = async (travel: Travel) => {
  
  try {
    // Si c'est une mise à jour du compteur de réservations, recharger les données
    if (travel.reservation_count !== undefined) {
      // Recharger les voyages pour mettre à jour les compteurs
      await travelStore.fetchTravels();
      // Ne pas fermer le modal pour les mises à jour de compteurs
      return;
    } else {
      // Mettre à jour le voyage via le store
      await travelStore.updateTravel(travel.id, {
        number: travel.number,
        departure_at: travel.departure_at,
        destination_id: travel.destination_id,
        vehicle_id: travel.vehicle_id,
        driver_id: travel.driver_id
      });
    }
    
    
    closeDetailModal();
  } catch (error) {
    
  }
};

const formatDateTime = (datetime: string) => {
  return new Date(datetime).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Fonction de chargement avec pagination
const loadTravels = async () => {
  try {
    const filters = {
      ...currentFilters.value,
      per_page: perPage.value
    };
    await travelStore.fetchTravels(filters);
  } catch (error) {
    console.error('Erreur lors du chargement des voyages:', error);
  }
};

    // Charger les données au montage du composant
    onMounted(async () => {
      try {
        // Vérifier que le store est disponible
        if (!travelStore) {
          
          return;
        }
        
        // Attendre un peu pour s'assurer que tout est initialisé
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Charger toutes les données nécessaires
        // Par défaut, afficher TOUS les voyages du jour (released ou non)
        releasedFilter.value = 'all';

        // Debug temporaire désactivé pour éviter les appels inutiles
        // console.log('🔍 Chargement initial - test tous les voyages...');
        // await travelStore.fetchTravels();
        // console.log('📊 Tous les voyages en base:', travelStore.travels?.length || 0);

        // Puis charger les voyages du jour
        await Promise.all([
          loadTodayTravels(),
          travelStore.fetchDestinations()
        ]);
        
      } catch (error) {
        
        
      }
    });
</script>
