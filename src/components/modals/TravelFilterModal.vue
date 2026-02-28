<template>
  <BaseModal
    :show="show"
    title="Filtres avancés"
    @close="handleClose"
    @confirm="handleConfirm"
    confirm-text="Appliquer"
    size="md"
  >
    <div class="space-y-6">
      <!-- Filtre par date -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-3">Période</label>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs text-gray-400 mb-1">Date de début</label>
            <input
              v-model="filters.startDate"
              type="date"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-xs text-gray-400 mb-1">Date de fin</label>
            <input
              v-model="filters.endDate"
              type="date"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <!-- Filtre par destination -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-3">Destination</label>
        <select
          v-model="filters.destinationId"
          class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Toutes les destinations</option>
          <option
            v-for="destination in destinations"
            :key="destination.id"
            :value="destination.id"
          >
            {{ destination.city }} ({{ destination.code }})
          </option>
        </select>
      </div>

      <!-- Filtre par véhicule -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-3">Véhicule</label>
        <select
          v-model="filters.vehicleId"
          class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tous les véhicules</option>
          <option
            v-for="vehicle in vehicles"
            :key="vehicle.id"
            :value="vehicle.id"
          >
            {{ vehicle.full_name || vehicle.name }} ({{ vehicle.reg_number }})
          </option>
        </select>
      </div>

      <!-- Filtre par conducteur -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-3">Conducteur</label>
        <select
          v-model="filters.driverId"
          class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Tous les conducteurs</option>
          <option
            v-for="driver in drivers"
            :key="driver.id"
            :value="driver.id"
          >
            {{ driver.full_name || `${driver.first_name} ${driver.name}` }}
          </option>
        </select>
      </div>

      <!-- Filtre par statut -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-3">Statut</label>
        <div class="space-y-2">
          <label class="flex items-center">
            <input
              v-model="filters.status"
              type="radio"
              value=""
              class="mr-2 text-blue-500"
            />
            <span class="text-gray-300">Tous</span>
          </label>
          <label class="flex items-center">
            <input
              v-model="filters.status"
              type="radio"
              value="today"
              class="mr-2 text-blue-500"
            />
            <span class="text-gray-300">Aujourd'hui</span>
          </label>
          <label class="flex items-center">
            <input
              v-model="filters.status"
              type="radio"
              value="future"
              class="mr-2 text-blue-500"
            />
            <span class="text-gray-300">Voyages futurs</span>
          </label>
          <label class="flex items-center">
            <input
              v-model="filters.status"
              type="radio"
              value="past"
              class="mr-2 text-blue-500"
            />
            <span class="text-gray-300">Voyages passés</span>
          </label>
        </div>
      </div>

      <!-- Filtres actifs -->
      <div v-if="hasActiveFilters" class="bg-gray-800 rounded-lg p-4">
        <h4 class="text-sm font-medium text-gray-300 mb-2">Filtres actifs</h4>
        <div class="flex flex-wrap gap-2">
          <span
            v-if="filters.startDate || filters.endDate"
            class="px-2 py-1 bg-blue-600 text-white text-xs rounded"
          >
            {{ getDateRangeLabel() }}
          </span>
          <span
            v-if="filters.destinationId"
            class="px-2 py-1 bg-green-600 text-white text-xs rounded"
          >
            Destination: {{ getDestinationName(filters.destinationId) }}
          </span>
          <span
            v-if="filters.vehicleId"
            class="px-2 py-1 bg-purple-600 text-white text-xs rounded"
          >
            Véhicule: {{ getVehicleName(filters.vehicleId) }}
          </span>
          <span
            v-if="filters.driverId"
            class="px-2 py-1 bg-yellow-600 text-white text-xs rounded"
          >
            Conducteur: {{ getDriverName(filters.driverId) }}
          </span>
          <span
            v-if="filters.status"
            class="px-2 py-1 bg-red-600 text-white text-xs rounded"
          >
            {{ getStatusLabel(filters.status) }}
          </span>
        </div>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import { useReferenceData } from '@/composables/useReferenceData';
import type { Destination, Vehicle, Driver } from '@/types';

interface Props {
  show: boolean;
  initialFilters?: any;
}

interface Emits {
  (e: 'close'): void;
  (e: 'apply', filters: any): void;
  (e: 'reset'): void;
}

const props = withDefaults(defineProps<Props>(), {
  initialFilters: () => ({})
});

const emit = defineEmits<Emits>();

const { destinations, vehicles, drivers } = useReferenceData();

const filters = ref({
  startDate: '',
  endDate: '',
  destinationId: '',
  vehicleId: '',
  driverId: '',
  status: ''
});

// Initialiser les filtres
watch(() => props.initialFilters, (newFilters) => {
  if (newFilters) {
    filters.value = { ...filters.value, ...newFilters };
  }
}, { immediate: true });

const hasActiveFilters = computed(() => {
  return filters.value.startDate ||
         filters.value.endDate ||
         filters.value.destinationId ||
         filters.value.vehicleId ||
         filters.value.driverId ||
         filters.value.status;
});

const handleClose = () => {
  emit('close');
};

const handleConfirm = () => {
  emit('apply', { ...filters.value });
};

const handleReset = () => {
  filters.value = {
    startDate: '',
    endDate: '',
    destinationId: '',
    vehicleId: '',
    driverId: '',
    status: ''
  };
  emit('reset');
};

// Fonctions utilitaires
const getDateRangeLabel = () => {
  if (filters.value.startDate && filters.value.endDate) {
    return `${filters.value.startDate} - ${filters.value.endDate}`;
  } else if (filters.value.startDate) {
    return `À partir du ${filters.value.startDate}`;
  } else if (filters.value.endDate) {
    return `Jusqu'au ${filters.value.endDate}`;
  }
  return '';
};

const getDestinationName = (id: string) => {
  const destination = destinations.value.find(d => d.id === Number(id));
  return destination ? `${destination.city} (${destination.code})` : '';
};

const getVehicleName = (id: string) => {
  const vehicle = vehicles.value.find(v => v.id === Number(id));
  return vehicle ? `${vehicle.full_name || vehicle.name} (${vehicle.reg_number})` : '';
};

const getDriverName = (id: string) => {
  const driver = drivers.value.find(d => d.id === Number(id));
  return driver ? driver.full_name || `${driver.first_name} ${driver.name}` : '';
};

const getStatusLabel = (status: string) => {
  const labels = {
    today: 'Aujourd\'hui',
    future: 'Voyages futurs',
    past: 'Voyages passés'
  };
  return labels[status as keyof typeof labels] || status;
};

// Exposer la fonction de réinitialisation
defineExpose({
  handleReset
});
</script>
