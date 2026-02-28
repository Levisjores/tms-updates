<template>
  <BaseModal
    :show="show"
    :title="isEditing ? 'Modifier la réservation' : 'Nouvelle réservation'"
    :loading="loading"
    @close="handleClose"
    @confirm="handleConfirm"
    confirm-text="Enregistrer"
    size="xl"
  >
    <ReservationFormImproved
      ref="reservationFormRef"
      :reservation="reservation"
      :travel-id="travelId"
      @submit="handleSubmit"
    />
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import ReservationFormImproved from '@/components/forms/ReservationFormImproved.vue';
import type { Reservation } from '@/types';

interface Props {
  show: boolean;
  reservation?: Reservation | null;
  travelId?: number;
  loading?: boolean;
}

interface Emits {
  (e: 'close'): void;
  (e: 'confirm', data: any): void;
}

const props = withDefaults(defineProps<Props>(), {
  reservation: null,
  travelId: undefined,
  loading: false
});

const emit = defineEmits<Emits>();

const reservationFormRef = ref<InstanceType<typeof ReservationFormImproved> | null>(null);

const isEditing = computed(() => !!props.reservation);

const handleClose = () => {
  emit('close');
};

const handleConfirm = () => {
  if (reservationFormRef.value) {
    reservationFormRef.value.submit();
  }
};

const handleSubmit = (data: any) => {
  emit('confirm', data);
};
</script>