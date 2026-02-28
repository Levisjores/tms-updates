<template>
  <BaseModal
    :show="show"
    :title="modalTitle"
    :loading="loading"
    @close="handleClose"
    @confirm="handleConfirm"
    :confirm-text="confirmButtonText"
    :confirm-variant="confirmButtonVariant"
    size="md"
  >
    <div class="space-y-4">
      <!-- Informations de la réservation -->
      <div class="bg-gray-800 rounded-lg p-4">
        <h4 class="text-white font-medium mb-2">Informations de la réservation</h4>
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-gray-400">N° Réservation:</span>
            <span class="text-white ml-2">{{ reservation?.number }}</span>
          </div>
          <div>
            <span class="text-gray-400">Siège:</span>
            <span class="text-white ml-2">{{ reservation?.seat_number }}</span>
          </div>
          <div>
            <span class="text-gray-400">Client:</span>
            <span class="text-white ml-2">{{ reservation?.customer?.name || 'N/A' }}</span>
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

      <!-- Message d'information -->
      <div class="bg-blue-900/20 border border-blue-500 rounded-lg p-4">
        <div class="flex items-start space-x-3">
          <div class="flex-shrink-0">
            <component :is="getActionIcon()" class="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h4 class="text-blue-400 font-medium">{{ actionTitle }}</h4>
            <p class="text-blue-300 text-sm mt-1">{{ actionDescription }}</p>
          </div>
        </div>
      </div>


      <!-- Avertissement pour les actions irréversibles -->
      <div v-if="isIrreversibleAction" class="bg-red-900/20 border border-red-500 rounded-lg p-4">
        <div class="flex items-start space-x-3">
          <ExclamationTriangleIcon class="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 class="text-red-400 font-medium">Action irréversible</h4>
            <p class="text-red-300 text-sm mt-1">{{ irreversibleWarning }}</p>
          </div>
        </div>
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
  ExclamationTriangleIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline';
import BaseModal from '@/components/ui/BaseModal.vue';
import reservationStatusService from '@/services/reservationStatusService';
import type { Reservation } from '@/types';

interface Props {
  show: boolean;
  reservation: Reservation | null;
  action: 'activate' | 'delay' | 'cancel' | 'expire';
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  success: [action: string, reservation: Reservation];
}>();

const loading = ref(false);

// Computed properties
const modalTitle = computed(() => {
  switch (props.action) {
    case 'activate': return 'Réactiver la réservation';
    case 'delay': return 'Désactiver la réservation';
    case 'cancel': return 'Annuler la réservation';
    case 'expire': return 'Expirer la réservation';
    default: return 'Modifier le statut';
  }
});

const actionTitle = computed(() => {
  switch (props.action) {
    case 'activate': return 'Réactivation';
    case 'delay': return 'Désactivation';
    case 'cancel': return 'Annulation';
    case 'expire': return 'Expiration';
    default: return 'Modification';
  }
});

const actionDescription = computed(() => {
  switch (props.action) {
    case 'activate': 
      return 'Cette réservation sera réactivée et le siège sera à nouveau disponible.';
    case 'delay': 
      return 'Cette réservation sera désactivée temporairement. Elle pourra être réactivée plus tard.';
    case 'cancel': 
      return 'Cette réservation sera définitivement annulée. Cette action est irréversible.';
    case 'expire': 
      return 'Cette réservation sera marquée comme expirée.';
    default: 
      return 'Le statut de cette réservation sera modifié.';
  }
});

const confirmButtonText = computed(() => {
  switch (props.action) {
    case 'activate': return 'Réactiver';
    case 'delay': return 'Désactiver';
    case 'cancel': return 'Annuler définitivement';
    case 'expire': return 'Marquer comme expirée';
    default: return 'Confirmer';
  }
});

const confirmButtonVariant = computed(() => {
  switch (props.action) {
    case 'activate': return 'accent';
    case 'delay': return 'secondary';
    case 'cancel': return 'danger';
    case 'expire': return 'secondary';
    default: return 'primary';
  }
});

const isIrreversibleAction = computed(() => {
  return props.action === 'cancel';
});

const irreversibleWarning = computed(() => {
  switch (props.action) {
    case 'cancel': 
      return 'Une fois annulée, cette réservation ne pourra plus être réactivée. Assurez-vous de votre choix.';
    default: 
      return '';
  }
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

const getActionIcon = () => {
  switch (props.action) {
    case 'activate': return CheckCircleIcon;
    case 'delay': return ClockIcon;
    case 'cancel': return XCircleIcon;
    case 'expire': return ExclamationTriangleIcon;
    default: return ArrowPathIcon;
  }
};

const handleClose = () => {
  emit('close');
};

const handleConfirm = async () => {
  if (!props.reservation) return;

  loading.value = true;

  try {
    switch (props.action) {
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
      
      case 'expire':
        // L'expiration est généralement automatique, mais on peut l'implémenter si nécessaire
        throw new Error('L\'expiration est automatique et ne peut pas être déclenchée manuellement');
    }

    emit('success', props.action, props.reservation);
    handleClose();
  } catch (error: any) {
    console.error('Erreur lors de la modification du statut:', error);
    alert(`Erreur: ${error.message}`);
  } finally {
    loading.value = false;
  }
};

</script>
