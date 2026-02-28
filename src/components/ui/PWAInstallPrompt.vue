<template>
  <div v-if="(showPrompt && !isInstalled) || updateAvailable" class="fixed bottom-4 right-4 z-50 max-w-sm">
    <!-- Prompt d'installation -->
    <div
      v-if="showPrompt && !isInstalled"
      :class="[
        'border rounded-lg shadow-lg p-4 animate-slide-up',
        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      ]"
    >
      <div class="flex items-start space-x-3">
        <div class="flex-shrink-0">
          <svg class="w-8 h-8 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
          </svg>
        </div>
        <div class="flex-1 min-w-0">
          <h3 :class="['text-sm font-medium', isDarkMode ? 'text-white' : 'text-gray-900']">
            Installer TMS
          </h3>
          <p :class="['text-sm mt-1', isDarkMode ? 'text-gray-300' : 'text-gray-500']">
            Installez l'application pour un accès rapide et hors ligne.
          </p>
          <div class="mt-3 flex space-x-2">
            <BaseButton
              size="sm"
              variant="primary"
              @click="handleInstall"
              :loading="installing"
              class="flex-1"
            >
              {{ installing ? 'Installation...' : 'Installer' }}
            </BaseButton>
            <BaseButton
              size="sm"
              variant="secondary"
              @click="dismissInstall"
            >
              Plus tard
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Notification de mise à jour -->
    <div
      v-if="updateAvailable"
      class="bg-blue-50 border border-blue-200 rounded-lg shadow-lg p-4 animate-slide-up"
    >
      <div class="flex items-start space-x-3">
        <div class="flex-shrink-0">
          <svg class="w-8 h-8 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
        <div class="flex-1 min-w-0">
          <h3 class="text-sm font-medium text-blue-900">
            Mise à jour disponible
          </h3>
          <p class="text-sm text-blue-700 mt-1">
            Une nouvelle version de TMS est disponible.
          </p>
          <div class="mt-3 flex space-x-2">
            <BaseButton
              size="sm"
              variant="primary"
              @click="updatePWA"
            >
              Mettre à jour
            </BaseButton>
            <BaseButton
              size="sm"
              variant="secondary"
              @click="dismissUpdate"
            >
              Plus tard
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { usePWA } from '@/composables/usePWA';
import { useTheme } from '@/composables/useTheme';
import BaseButton from './BaseButton.vue';

const { canInstall, isInstalled, updateAvailable, installPWA, updatePWA, checkIfInstalled } = usePWA();
const { theme } = useTheme();

const installing = ref(false);
const showPrompt = ref(false);

// Détecter si on est en mode web (pas installé)
const isDarkMode = computed(() => theme.value === 'dark');

// Surveiller canInstall pour afficher le prompt
watch(canInstall, (newValue) => {
  if (newValue && !isInstalled.value) {
    // Afficher le prompt quand l'installation devient disponible
    checkShouldShowPrompt();
  }
});

// Vérifier si on doit afficher le prompt
const checkShouldShowPrompt = () => {
  // Ne pas afficher si déjà installé
  if (isInstalled.value) {
    showPrompt.value = false;
    return;
  }
  
  // Vérifier si l'utilisateur n'a pas déjà rejeté récemment
  const dismissed = localStorage.getItem('pwa-install-dismissed');
  if (dismissed) {
    const dismissedTime = parseInt(dismissed);
    const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);
    // Réafficher après 7 jours seulement
    if (daysSinceDismissed < 7) {
      showPrompt.value = false;
      return;
    }
  }
  
  // Afficher le prompt UNIQUEMENT si canInstall est true (installation directe disponible)
  // Ne pas afficher les instructions si l'installation directe n'est pas disponible
  showPrompt.value = canInstall.value;
};

// Vérifier si on doit afficher le prompt pour la version web
onMounted(() => {
  checkIfInstalled();
  
  // Vérifier après un court délai pour laisser le temps à beforeinstallprompt de se déclencher
  setTimeout(() => {
    checkShouldShowPrompt();
  }, 2000);
  
  // Vérifier aussi périodiquement au cas où l'événement beforeinstallprompt arrive plus tard
  const interval = setInterval(() => {
    if (canInstall.value && !showPrompt.value && !isInstalled.value) {
      checkShouldShowPrompt();
    }
    if (isInstalled.value) {
      clearInterval(interval);
    }
  }, 1000);
  
  // Nettoyer l'intervalle après 30 secondes
  setTimeout(() => clearInterval(interval), 30000);
});

// Installer l'application
const handleInstall = async () => {
  // Ne pas installer si déjà installé
  if (isInstalled.value) {
    return;
  }
  
  if (!canInstall.value) {
    console.warn('⚠️ Installation directe non disponible');
    return;
  }
  
  installing.value = true;
  try {
    // Installation via le prompt du navigateur
    const success = await installPWA();
    if (success) {
      showPrompt.value = false;
    }
  } catch (error) {
    console.error('Erreur lors de l\'installation:', error);
    // En cas d'erreur, ne pas cacher le prompt pour permettre de réessayer
  } finally {
    installing.value = false;
  }
};

// Masquer le prompt d'installation
const dismissInstall = () => {
  showPrompt.value = false;
  // Stocker dans localStorage pour ne plus afficher pendant un certain temps
  localStorage.setItem('pwa-install-dismissed', Date.now().toString());
};

// Masquer la notification de mise à jour
const dismissUpdate = () => {
  updateAvailable.value = false;
};

// Exposer les méthodes
defineExpose({
  installPWA: handleInstall,
  dismissInstall,
  dismissUpdate
});
</script>

<style scoped>
.animate-slide-up {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>
