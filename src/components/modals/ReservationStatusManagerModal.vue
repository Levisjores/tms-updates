<template>
  <BaseModal
    :show="show"
    title="Gestion du statut de la réservation"
    :loading="loading"
    @close="handleClose"
    size="md"
    hide-footer
  >
    <div class="space-y-6">
      <!-- Informations de la réservation -->
      <div class="bg-gray-800 rounded-lg p-4">
        <h4 class="text-white font-medium mb-3">Informations de la réservation</h4>
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-gray-400">N° Réservation:</span>
            <span class="text-white ml-2 font-medium">{{ reservation?.number }}</span>
          </div>
          <div>
            <span class="text-gray-400">Siège:</span>
            <span class="text-white ml-2 font-medium">{{ reservation?.seat_number }}</span>
          </div>
          <div>
            <span class="text-gray-400">Client:</span>
            <span class="text-white ml-2 font-medium">{{ reservation?.customer?.name || 'N/A' }}</span>
          </div>
          <div>
            <span class="text-gray-400">Statut actuel:</span>
            <span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="getCurrentStatusClass()">
              {{ getCurrentStatusLabel() }}
            </span>
          </div>
        </div>
      </div>

      <!-- Actions disponibles -->
      <div class="space-y-4">
        <h4 class="text-white font-medium">Actions disponibles</h4>
        
        <!-- Réactiver -->
        <div v-if="canActivate" class="bg-green-900/20 border border-green-500 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <CheckCircleIcon class="w-6 h-6 text-green-400" />
              <div>
                <h5 class="text-green-400 font-medium">Réactiver la réservation</h5>
                <p class="text-green-300 text-sm">Remettre cette réservation en statut actif</p>
              </div>
            </div>
            <button
              @click="performAction('activate')"
              :disabled="loading"
              class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              Réactiver
            </button>
          </div>
        </div>

        <!-- Désactiver -->
        <div v-if="canDelay" class="bg-yellow-900/20 border border-yellow-500 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <ClockIcon class="w-6 h-6 text-yellow-400" />
              <div>
                <h5 class="text-yellow-400 font-medium">Désactiver la réservation</h5>
                <p class="text-yellow-300 text-sm">Mettre cette réservation en attente temporairement</p>
              </div>
            </div>
            <button
              @click="performAction('delay')"
              :disabled="loading"
              class="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors disabled:opacity-50"
            >
              Désactiver
            </button>
          </div>
        </div>

        <!-- Annuler -->
        <div v-if="canCancel" class="bg-red-900/20 border border-red-500 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <XCircleIcon class="w-6 h-6 text-red-400" />
              <div>
                <h5 class="text-red-400 font-medium">Annuler la réservation</h5>
                <p class="text-red-300 text-sm">Annuler définitivement cette réservation</p>
              </div>
            </div>
            <button
              @click="performAction('cancel')"
              :disabled="loading"
              class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
          </div>
        </div>

        <!-- Aucune action disponible -->
        <div v-if="!canActivate && !canDelay && !canCancel" class="bg-gray-800 rounded-lg p-6 text-center">
          <ExclamationTriangleIcon class="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h5 class="text-gray-300 font-medium mb-2">Aucune action disponible</h5>
          <p class="text-gray-400 text-sm">Ce statut ne peut pas être modifié</p>
        </div>
      </div>


      <!-- Boutons d'action -->
      <div class="flex justify-end space-x-3 pt-4 border-t border-gray-700">
        <button
          @click="handleClose"
          :disabled="loading"
          class="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50"
        >
          Fermer
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { 
  CheckCircleIcon, 
  ClockIcon, 
  XCircleIcon, 
  ExclamationTriangleIcon
} from '@heroicons/vue/24/outline';
import BaseModal from '@/components/ui/BaseModal.vue';
import reservationStatusService from '@/services/reservationStatusService';
import type { Reservation } from '@/types';

interface Props {
  show: boolean;
  reservation: Reservation | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  success: [action: string, reservation: Reservation];
}>();

const loading = ref(false);

// Computed properties
const canActivate = computed(() => {
  if (!props.reservation) return false;
  return reservationStatusService.canPerformAction(props.reservation.status, 'activate');
});

const canDelay = computed(() => {
  if (!props.reservation) return false;
  return reservationStatusService.canPerformAction(props.reservation.status, 'delay');
});

const canCancel = computed(() => {
  if (!props.reservation) return false;
  return reservationStatusService.canPerformAction(props.reservation.status, 'cancel');
});


// Methods
const getCurrentStatusLabel = () => {
  if (!props.reservation) return 'N/A';
  return reservationStatusService.getStatusLabel(props.reservation.status);
};

const getCurrentStatusClass = () => {
  if (!props.reservation) return 'bg-gray-900 text-gray-300 border border-gray-700';
  return reservationStatusService.getStatusClass(props.reservation.status);
};

const performAction = async (action: 'activate' | 'delay' | 'cancel') => {
  if (!props.reservation) return;
  await executeAction(action);
};

const executeAction = async (action: 'activate' | 'delay' | 'cancel') => {
  if (!props.reservation) return;

  loading.value = true;

  try {
    switch (action) {
      case 'activate':
        await reservationStatusService.activateReservation(
          props.reservation.travel_id, 
          props.reservation.number
        );
        break;
      
      case 'delay':
        await reservationStatusService.delayReservation(
          props.reservation.travel_id, 
          props.reservation.number
        );
        break;
      
      case 'cancel':
        await reservationStatusService.cancelReservation(
          props.reservation.travel_id, 
          props.reservation.number
        );
        break;
    }

    emit('success', action, props.reservation);
    handleClose();
  } catch (error: any) {
    console.error('Erreur lors de la modification du statut:', error);
    alert(`Erreur: ${error.message}`);
  } finally {
    loading.value = false;
  }
};

const handleClose = () => {
  emit('close');
};

</script>
