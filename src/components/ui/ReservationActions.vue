<template>
  <div class="flex items-center space-x-2">
    <!-- Bouton d'impression principal -->
    <PrintTicketButton
      :travel-id="travelId"
      :reservation-number="reservation.number"
      :variant="'secondary'"
      :label="'Imprimer'"
      :show-label="false"
      :tooltip="`Imprimer le ticket ${reservation.number}`"
      @print="handlePrint"
      @download="handleDownload"
      @error="handleError"
    />

    <!-- Bouton d'édition -->
    <button
      @click="handleEdit"
      class="p-2 text-gray-400 hover:text-white transition-colors"
      :title="'Modifier la réservation'"
    >
      <PencilIcon class="w-4 h-4" />
    </button>

    <!-- Bouton de suppression -->
    <button
      @click="handleDelete"
      class="p-2 text-gray-400 hover:text-red-400 transition-colors"
      :title="'Supprimer la réservation'"
    >
      <TrashIcon class="w-4 h-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { PencilIcon, TrashIcon } from '@heroicons/vue/24/outline';
import PrintTicketButton from './PrintTicketButton.vue';
import type { Reservation } from '@/types';

interface Props {
  travelId: number;
  reservation: Reservation;
}

interface Emits {
  (e: 'print', ticketType: string): void;
  (e: 'download'): void;
  (e: 'edit', reservation: Reservation): void;
  (e: 'delete', reservation: Reservation): void;
  (e: 'error', error: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// Gestionnaires d'événements
const handlePrint = (ticketType: string) => {
  console.log('🖨️ [ReservationActions] handlePrint - Ticket Type:', ticketType);
  emit('print', ticketType);
};

const handleDownload = () => {
  console.log('📥 [ReservationActions] handleDownload');
  emit('download');
};

const handleEdit = () => {
  console.log('✏️ [ReservationActions] handleEdit - Reservation:', props.reservation);
  emit('edit', props.reservation);
};

const handleDelete = () => {
  console.log('🗑️ [ReservationActions] handleDelete - Reservation:', props.reservation);
  emit('delete', props.reservation);
};

const handleError = (error: string) => {
  console.error('❌ [ReservationActions] handleError:', error);
  emit('error', error);
};
</script>
