<template>
  <Teleport to="body">
    <Transition name="modal" appear>
      <div v-if="show" class="modal-overlay" @click="handleOverlayClick">
        <div 
          class="modal-content"
          :class="[sizeClasses, { 'modal-loading': loading }]"
          @click.stop
        >
          <!-- Modal Header -->
          <div class="modal-header">
            <div class="modal-title-section">
              <h3 class="modal-title">
                {{ title }}
              </h3>
              <div v-if="subtitle" class="modal-subtitle">
                {{ subtitle }}
              </div>
            </div>
            <button
              @click="close"
              class="modal-close-btn"
              :disabled="loading"
            >
              <XMarkIcon />
            </button>
          </div>
          
          <!-- Modal Body -->
          <div class="modal-content-body">
            <slot />
          </div>
          
          <!-- Modal Footer -->
          <div v-if="showFooter" class="modal-footer">
            <BaseButton
              variant="ghost"
              @click="close"
              :disabled="loading"
            >
              Annuler
            </BaseButton>
            <BaseButton
              :variant="confirmVariant"
              @click="confirm"
              :loading="loading"
              :disabled="loading"
            >
              {{ confirmText }}
            </BaseButton>
          </div>
          
          <!-- Loading Overlay -->
          <div v-if="loading" class="modal-loading-overlay">
            <div class="modal-loading-spinner">
              <div class="spinner-ring"></div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { XMarkIcon } from '@heroicons/vue/24/outline';
import BaseButton from './BaseButton.vue';

interface Props {
  show: boolean;
  title: string;
  subtitle?: string;
  confirmText?: string;
  confirmVariant?: 'primary' | 'secondary' | 'accent' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  loading?: boolean;
  closeOnOverlayClick?: boolean;
  persistent?: boolean;
  hideFooter?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  confirmText: 'Confirmer',
  confirmVariant: 'primary',
  size: 'md',
  loading: false,
  closeOnOverlayClick: true,
  persistent: false,
  hideFooter: false,
});

const emit = defineEmits<{
  close: [];
  confirm: [];
}>();

const sizeClasses = computed(() => {
  const sizes = {
    sm: 'modal-sm',
    md: 'modal-md',
    lg: 'modal-lg',
    xl: 'modal-xl',
    '2xl': 'modal-2xl',
  };
  
  return sizes[props.size];
});

const showFooter = computed(() => {
  return !props.hideFooter;
});

const close = () => {
  if (!props.persistent && !props.loading) {
    emit('close');
  }
};

const confirm = () => {
  if (!props.loading) {
    emit('confirm');
  }
};

const handleOverlayClick = () => {
  if (props.closeOnOverlayClick && !props.persistent && !props.loading) {
    close();
  }
};
</script>