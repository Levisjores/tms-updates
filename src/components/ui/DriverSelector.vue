<template>
  <div class="space-y-3">
    <!-- Recherche de chauffeur -->
    <div>
      <label class="block text-sm font-medium text-gray-300 mb-2">Rechercher un chauffeur</label>
      <input
        v-model="searchQuery"
        type="text"
        class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Nom, prénom ou numéro de permis..."
        @input="debouncedSearch"
      />
    </div>

    <!-- Liste des chauffeurs -->
    <div v-if="filteredDrivers.length > 0" class="max-h-60 overflow-y-auto border border-gray-600 rounded-md">
      <div
        v-for="driver in filteredDrivers"
        :key="driver.id"
        @click="selectDriver(driver)"
        :class="[
          'p-3 cursor-pointer hover:bg-gray-700 transition-colors border-b border-gray-600 last:border-b-0',
          selectedDriver?.id === driver.id ? 'bg-blue-900/50' : ''
        ]"
      >
        <div class="flex items-center justify-between">
          <div class="flex-1">
            <p class="font-medium text-white">{{ driver.full_name || `${driver.first_name} ${driver.name}` }}</p>
            <div class="flex items-center gap-3 mt-1 text-sm text-gray-400">
              <span v-if="driver.license_number">Permis: {{ driver.license_number }}</span>
            </div>
          </div>
          <div v-if="selectedDriver?.id === driver.id" class="text-blue-400 ml-3">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Message si aucun chauffeur trouvé -->
    <div v-else-if="searchQuery && !loadingDrivers" class="text-center py-4 text-gray-400">
      <p>Aucun chauffeur trouvé pour "{{ searchQuery }}"</p>
    </div>

    <!-- Message si pas de recherche -->
    <div v-else-if="!searchQuery && !loadingDrivers" class="text-center py-4 text-gray-400">
      <p>Tapez pour rechercher un chauffeur</p>
    </div>

    <!-- Indicateur de chargement -->
    <div v-if="loadingDrivers" class="text-center py-4 text-gray-400">
      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
      <p class="mt-2">Recherche en cours...</p>
    </div>

    <!-- Chauffeur sélectionné -->
    <div v-if="selectedDriver" class="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <h4 class="text-sm font-medium text-blue-400 mb-1">Chauffeur sélectionné:</h4>
          <p class="font-medium text-white">{{ selectedDriver.full_name || `${selectedDriver.first_name} ${selectedDriver.name}` }}</p>
          <p v-if="selectedDriver.license_number" class="text-sm text-gray-400 mt-1">
            Permis: {{ selectedDriver.license_number }}
          </p>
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
import { driverService } from '@/services/driverService';
import type { Driver } from '@/types';

interface Props {
  selectedDriver?: Driver | null;
}

const props = withDefaults(defineProps<Props>(), {
  selectedDriver: null
});

const emit = defineEmits<{
  driverSelected: [driver: Driver | null];
}>();

// État local
const searchQuery = ref('');
const drivers = ref<Driver[]>([]);
const loadingDrivers = ref(false);
const selectedDriver = ref<Driver | null>(props.selectedDriver || null);
const searchTimeout = ref<NodeJS.Timeout | null>(null);

// Chauffeurs filtrés (filtrage client-side pour s'assurer que les résultats correspondent)
const filteredDrivers = computed(() => {
  if (!searchQuery.value.trim()) {
    return [];
  }
  
  const query = searchQuery.value.toLowerCase();
  return drivers.value.filter(driver => {
    const fullName = (driver.full_name || `${driver.first_name || ''} ${driver.name || ''}` || '').toLowerCase();
    const licenseNumber = (driver.license_number || '').toLowerCase();
    
    return (
      fullName.includes(query) ||
      licenseNumber.includes(query)
    );
  });
});

// Recherche debounced
const debouncedSearch = () => {
  if (searchTimeout.value) clearTimeout(searchTimeout.value);
  searchTimeout.value = setTimeout(async () => {
    await loadDrivers();
  }, 300);
};

// Charger les chauffeurs avec recherche
const loadDrivers = async () => {
  if (!searchQuery.value.trim()) {
    drivers.value = [];
    return;
  }
  
  try {
    loadingDrivers.value = true;
    const response = await driverService.getDrivers({
      search: searchQuery.value,
      per_page: 500
    });
    drivers.value = response.data;
  } catch (error) {
    console.error('Erreur lors du chargement des chauffeurs:', error);
    drivers.value = [];
  } finally {
    loadingDrivers.value = false;
  }
};

// Sélectionner un chauffeur
const selectDriver = (driver: Driver) => {
  selectedDriver.value = driver;
  emit('driverSelected', driver);
};

// Effacer la sélection
const clearSelection = () => {
  selectedDriver.value = null;
  searchQuery.value = '';
  drivers.value = [];
  emit('driverSelected', null);
};

// Watcher pour la prop selectedDriver
watch(() => props.selectedDriver, (driver) => {
  selectedDriver.value = driver;
}, { immediate: true });

// Exposer les méthodes
defineExpose({
  clearSelection,
  getSelectedDriver: () => selectedDriver.value
});
</script>

