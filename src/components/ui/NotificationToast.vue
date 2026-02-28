<template>
  <Transition
    enter-active-class="transform ease-out duration-300 transition"
    enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
    enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
    leave-active-class="transition ease-in duration-100"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="show"
      :class="[
        'pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg shadow-lg ring-1',
        typeClasses.bg,
        typeClasses.ring
      ]"
    >
      <div class="p-4">
        <div class="flex items-start">
          <div class="flex-shrink-0">
            <!-- Icône de succès -->
            <svg
              v-if="type === 'success'"
              class="h-6 w-6 text-green-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <!-- Icône d'erreur -->
            <svg
              v-else-if="type === 'error'"
              class="h-6 w-6 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
            <!-- Icône d'information -->
            <svg
              v-else-if="type === 'info'"
              class="h-6 w-6 text-blue-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
              />
            </svg>
            <!-- Icône d'avertissement -->
            <svg
              v-else-if="type === 'warning'"
              class="h-6 w-6 text-yellow-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
          </div>
          <div class="ml-3 w-0 flex-1 pt-0.5">
            <p :class="['text-sm font-medium', typeClasses.title]">
              {{ title }}
            </p>
            <p v-if="message" :class="['mt-1 text-sm', typeClasses.message]">
              {{ message }}
            </p>
          </div>
          <div class="ml-4 flex flex-shrink-0">
            <button
              @click="close"
              :class="[
                'inline-flex rounded-md text-gray-400 hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2',
                typeClasses.button,
                typeClasses.focusRing
              ]"
            >
              <span class="sr-only">Fermer</span>
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fill-rule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clip-rule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

interface Props {
  type?: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number; // en millisecondes, 0 = pas d'auto-fermeture
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  duration: 5000
});

const emit = defineEmits<{
  close: [];
}>();

const show = ref(true);
let timeoutId: NodeJS.Timeout | null = null;

// Classes CSS adaptées au thème sombre selon le type
const typeClasses = computed(() => {
  const classes = {
    success: {
      bg: 'bg-gray-800 border border-green-500/30',
      ring: 'ring-green-500/20',
      title: 'text-green-400',
      message: 'text-gray-300',
      button: 'bg-gray-800',
      focusRing: 'focus:ring-green-500'
    },
    error: {
      bg: 'bg-gray-800 border border-red-500/30',
      ring: 'ring-red-500/20',
      title: 'text-red-400',
      message: 'text-gray-300',
      button: 'bg-gray-800',
      focusRing: 'focus:ring-red-500'
    },
    info: {
      bg: 'bg-gray-800 border border-blue-500/30',
      ring: 'ring-blue-500/20',
      title: 'text-blue-400',
      message: 'text-gray-300',
      button: 'bg-gray-800',
      focusRing: 'focus:ring-blue-500'
    },
    warning: {
      bg: 'bg-gray-800 border border-yellow-500/30',
      ring: 'ring-yellow-500/20',
      title: 'text-yellow-400',
      message: 'text-gray-300',
      button: 'bg-gray-800',
      focusRing: 'focus:ring-yellow-500'
    }
  };
  return classes[props.type] || classes.info;
});

const close = () => {
  show.value = false;
  setTimeout(() => {
    emit('close');
  }, 300); // Attendre la fin de l'animation
};

// Auto-fermeture
onMounted(() => {
  if (props.duration > 0) {
    timeoutId = setTimeout(() => {
      close();
    }, props.duration);
  }
});

onUnmounted(() => {
  if (timeoutId) {
    clearTimeout(timeoutId);
  }
});
</script>


















