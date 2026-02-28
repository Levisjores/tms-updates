<template>
  <div class="space-y-4">
    <div>
      <label class="block text-sm font-medium text-gray-300 mb-2">Sélection du siège</label>
      <select
        v-model="selectedSeat"
        class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Sélectionner un siège</option>
        <option
          v-for="seat in availableSeats"
          :key="seat"
          :value="seat"
        >
          Siège {{ seat }}
        </option>
      </select>
    </div>

    <!-- Visualisation des sièges -->
    <div v-if="totalSeats > 0">
      <p class="text-sm text-gray-300 mb-2">Disposition des sièges ({{ totalSeats }} places):</p>
      <div class="grid grid-cols-8 gap-1 max-w-xs">
        <button
          v-for="seatNumber in Array.from({ length: totalSeats }, (_, i) => i + 1)"
          :key="seatNumber"
          type="button"
          class="w-8 h-8 text-xs flex items-center justify-center rounded border transition-colors"
          :class="{
            'bg-green-600 border-green-500 text-white hover:bg-green-500 cursor-pointer': availableSeats.includes(seatNumber),
            'bg-red-600 border-red-500 text-white cursor-not-allowed': !availableSeats.includes(seatNumber),
            'bg-blue-600 border-blue-500 text-white': selectedSeat === seatNumber
          }"
          :disabled="!availableSeats.includes(seatNumber)"
          @click="availableSeats.includes(seatNumber) && (selectedSeat = seatNumber)"
        >
          {{ seatNumber }}
        </button>
      </div>
      
      <!-- Légende -->
      <div class="flex items-center gap-4 mt-3 text-xs">
        <div class="flex items-center gap-1">
          <div class="w-3 h-3 bg-green-600 rounded"></div>
          <span class="text-gray-400">Disponible</span>
        </div>
        <div class="flex items-center gap-1">
          <div class="w-3 h-3 bg-red-600 rounded"></div>
          <span class="text-gray-400">Occupé</span>
        </div>
        <div class="flex items-center gap-1">
          <div class="w-3 h-3 bg-blue-600 rounded"></div>
          <span class="text-gray-400">Sélectionné</span>
        </div>
      </div>
      
      <!-- Statistiques -->
      <div class="mt-3 text-xs text-gray-400">
        <p>{{ availableSeats.length }} siège{{ availableSeats.length > 1 ? 's' : '' }} disponible{{ availableSeats.length > 1 ? 's' : '' }} sur {{ totalSeats }} places</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';

interface Props {
  totalSeats: number;
  occupiedSeats?: number[];
  initialSeat?: number | null;
}

interface Emits {
  (e: 'seat-selected', seat: number | null): void;
}

const props = withDefaults(defineProps<Props>(), {
  occupiedSeats: () => [],
  initialSeat: null
});

const emit = defineEmits<Emits>();

const selectedSeat = ref<number | null>(props.initialSeat || null);

// Générer les sièges disponibles
const availableSeats = computed(() => {
  const allSeats = Array.from({ length: props.totalSeats }, (_, i) => i + 1);
  return allSeats.filter(seat => !props.occupiedSeats.includes(seat));
});

// Émettre les changements
watch(selectedSeat, (newSeat) => {
  emit('seat-selected', newSeat);
});

// Exposer la valeur sélectionnée
defineExpose({
  selectedSeat: () => selectedSeat.value,
  clearSelection: () => {
    selectedSeat.value = null;
  }
});
</script>
