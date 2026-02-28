<template>
  <div class="space-y-3">
    <!-- Recherche de véhicule -->
    <div>
      <label class="block text-sm font-medium text-gray-300 mb-2">Rechercher un véhicule</label>
      <input
        v-model="searchQuery"
        type="text"
        class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Nom, immatriculation ou classe du véhicule..."
        @input="debouncedSearch"
      />
    </div>

    <!-- Liste des véhicules -->
    <div v-if="filteredVehicles.length > 0" class="max-h-60 overflow-y-auto border border-gray-600 rounded-md">
      <div
        v-for="vehicle in filteredVehicles"
        :key="vehicle.id"
        @click="selectVehicle(vehicle)"
        :class="[
          'p-3 cursor-pointer hover:bg-gray-700 transition-colors border-b border-gray-600 last:border-b-0',
          selectedVehicle?.id === vehicle.id ? 'bg-blue-900/50' : ''
        ]"
      >
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <p class="font-medium text-white">{{ vehicle.full_name || vehicle.name }}</p>
            <div class="flex items-center gap-3 mt-1 text-sm text-gray-400">
              <span>{{ vehicle.reg_number }}</span>
              <span>•</span>
              <span>{{ vehicle.seat_count }} places</span>
              <span>•</span>
              <span class="font-medium" :class="getClassCodeColor(vehicle.class_code)">
                {{ getClassCodeLabel(vehicle.class_code) }}
              </span>
            </div>
          </div>
          <div v-if="selectedVehicle?.id === vehicle.id" class="text-blue-400 ml-3">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Message si aucun véhicule trouvé -->
    <div v-else-if="searchQuery && !loadingVehicles" class="text-center py-4 text-gray-400">
      <p>Aucun véhicule trouvé pour "{{ searchQuery }}"</p>
    </div>

    <!-- Message si pas de recherche -->
    <div v-else-if="!searchQuery && !loadingVehicles" class="text-center py-4 text-gray-400">
      <p>Tapez pour rechercher un véhicule</p>
    </div>

    <!-- Indicateur de chargement -->
    <div v-if="loadingVehicles" class="text-center py-4 text-gray-400">
      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
      <p class="mt-2">Recherche en cours...</p>
    </div>

    <!-- Véhicule sélectionné -->
    <div v-if="selectedVehicle" class="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <h4 class="text-sm font-medium text-blue-400 mb-1">Véhicule sélectionné:</h4>
          <p class="font-medium text-white">{{ selectedVehicle.full_name || selectedVehicle.name }}</p>
          <div class="flex items-center gap-3 mt-1 text-sm text-gray-400">
            <span>{{ selectedVehicle.reg_number }}</span>
            <span>•</span>
            <span>{{ selectedVehicle.seat_count }} places</span>
            <span>•</span>
            <span class="font-medium" :class="getClassCodeColor(selectedVehicle.class_code)">
              {{ getClassCodeLabel(selectedVehicle.class_code) }}
            </span>
          </div>
        </div>
        <button
          type="button"
          @click="clearSelection"
          class="text-red-400 hover:text-red-300 transition-colors ml-3"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { vehicleService } from '@/services/vehicleService';
import type { Vehicle } from '@/types';

interface Props {
  selectedVehicle?: Vehicle | null;
}

const props = withDefaults(defineProps<Props>(), {
  selectedVehicle: null
});

const emit = defineEmits<{
  vehicleSelected: [vehicle: Vehicle | null];
}>();

// État local
const searchQuery = ref('');
const vehicles = ref<Vehicle[]>([]);
const loadingVehicles = ref(false);
const selectedVehicle = ref<Vehicle | null>(props.selectedVehicle || null);
const searchTimeout = ref<NodeJS.Timeout | null>(null);

// Véhicules filtrés (filtrage client-side pour s'assurer que les résultats correspondent)
const filteredVehicles = computed(() => {
  if (!searchQuery.value.trim()) {
    return [];
  }
  
  const query = searchQuery.value.toLowerCase();
  return vehicles.value.filter(vehicle => {
    const name = (vehicle.full_name || vehicle.name || '').toLowerCase();
    const regNumber = (vehicle.reg_number || '').toLowerCase();
    const classLabel = String(vehicle.class_code || '').toLowerCase();
    
    return (
      name.includes(query) ||
      regNumber.includes(query) ||
      classLabel.includes(query)
    );
  });
});

// Recherche debounced
const debouncedSearch = () => {
  if (searchTimeout.value) clearTimeout(searchTimeout.value);
  searchTimeout.value = setTimeout(async () => {
    await loadVehicles();
  }, 300);
};

// Charger les véhicules avec recherche
const loadVehicles = async () => {
  if (!searchQuery.value.trim()) {
    vehicles.value = [];
    return;
  }
  
  try {
    loadingVehicles.value = true;
    const response = await vehicleService.getVehicles({
      search: searchQuery.value,
      per_page: 500
    });
    vehicles.value = response.data;
  } catch (error) {
    console.error('Erreur lors du chargement des véhicules:', error);
    vehicles.value = [];
  } finally {
    loadingVehicles.value = false;
  }
};

// Sélectionner un véhicule
const selectVehicle = (vehicle: Vehicle) => {
  selectedVehicle.value = vehicle;
  emit('vehicleSelected', vehicle);
};

// Effacer la sélection
const clearSelection = () => {
  selectedVehicle.value = null;
  searchQuery.value = '';
  vehicles.value = [];
  emit('vehicleSelected', null);
};

// Utilitaires
const getClassCodeLabel = (classCode: string | number) => {
  const codes: Record<string, string> = {
    '1': 'Classique',
    '2': 'VIP',
    '3': 'VIP',
    'VIP': 'VIP',
    'CLS': 'Classique'
  };
  return codes[String(classCode)] || 'Classique';
};

const getClassCodeColor = (classCode: string | number) => {
  const code = String(classCode);
  if (code === '2' || code === '3' || code === 'VIP') {
    return 'text-yellow-400';
  }
  return 'text-gray-400';
};

// Watcher pour la prop selectedVehicle
watch(() => props.selectedVehicle, (vehicle) => {
  selectedVehicle.value = vehicle;
}, { immediate: true });

// Exposer les méthodes
defineExpose({
  clearSelection,
  getSelectedVehicle: () => selectedVehicle.value
});
</script>

