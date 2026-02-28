<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Nom du client</label>
        <input
          v-model="formData.customer_name"
          type="text"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Nom complet du client"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Téléphone</label>
        <input
          v-model="formData.customer_phone"
          type="tel"
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="+237 123 456 789"
        />
      </div>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Numéro de voyage</label>
        <input
          v-model="formData.travel_number"
          type="text"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="TRV001"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Numéro de siège</label>
        <input
          v-model.number="formData.seat_number"
          type="number"
          min="1"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="15"
        />
      </div>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Statut</label>
        <select
          v-model="formData.status"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="pending">En attente</option>
          <option value="confirmed">Confirmée</option>
          <option value="cancelled">Annulée</option>
        </select>
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Prix total (XAF)</label>
        <input
          v-model.number="formData.total_price"
          type="number"
          min="0"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="15000"
        />
      </div>
    </div>
    
    <div class="flex justify-end space-x-3 pt-4">
      <button
        type="button"
        @click="$emit('cancel')"
        class="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors"
      >
        Annuler
      </button>
      <button
        type="submit"
        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
      >
        {{ reservation ? 'Modifier' : 'Créer' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Reservation } from '@/types';

interface Props {
  reservation?: Reservation;
}

interface Emits {
  (e: 'submit', data: Partial<Reservation>): void;
  (e: 'cancel'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formData = ref<Partial<Reservation>>({
  customer_name: '',
  customer_phone: '',
  travel_number: '',
  seat_number: 0,
  status: 'pending',
  total_price: 0,
});

// Initialiser le formulaire avec les données de la réservation
watch(() => props.reservation, (newReservation) => {
  if (newReservation) {
    formData.value = { ...newReservation };
  } else {
    formData.value = {
      customer_name: '',
      customer_phone: '',
      travel_number: '',
      seat_number: 0,
      status: 'pending',
      total_price: 0,
    };
  }
}, { immediate: true });

const handleSubmit = () => {
  emit('submit', formData.value);
};
</script>

