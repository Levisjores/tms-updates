<template>
  <BaseModal
    :show="show"
    :title="isEditing ? 'Modifier le voyage' : 'Nouveau voyage'"
    :loading="loading"
    @close="handleClose"
    @confirm="handleConfirm"
    confirm-text="Enregistrer"
    size="lg"
  >
    <TravelForm
      ref="travelFormRef"
      :travel="travel"
      :loading="loading"
      @submit="handleSubmit"
    />
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import TravelForm from '@/components/forms/TravelForm.vue';
import type { Travel } from '@/types';

interface Props {
  show: boolean;
  travel?: Travel | null;
  loading?: boolean;
}

interface Emits {
  (e: 'close'): void;
  (e: 'confirm', data: any): void;
}

const props = withDefaults(defineProps<Props>(), {
  travel: null,
  loading: false
});

const emit = defineEmits<Emits>();

const travelFormRef = ref<InstanceType<typeof TravelForm> | null>(null);

const isEditing = computed(() => !!props.travel);

const handleClose = () => {
  emit('close');
};

const handleConfirm = () => {
  if (travelFormRef.value) {
    travelFormRef.value.submitForm();
  }
};

const handleSubmit = (data: any) => {
  emit('confirm', data);
};
</script>
