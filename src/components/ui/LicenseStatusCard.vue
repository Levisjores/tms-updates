<template>
  <div class="bg-gray-800 rounded-lg p-6 border border-gray-700">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center space-x-3">
        <div :class="statusIconClass" class="flex items-center justify-center w-10 h-10 rounded-full">
          <component :is="statusIcon" class="w-6 h-6" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-white">Statut de la Licence</h3>
          <p class="text-sm text-gray-400">{{ statusMessage }}</p>
        </div>
      </div>
      <button
        @click="refreshStatus"
        class="p-2 text-gray-400 hover:text-gray-300 transition-colors"
        :disabled="loading"
      >
        <svg 
          :class="{ 'animate-spin': loading }" 
          class="w-5 h-5" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
        </svg>
      </button>
    </div>

    <!-- Informations de la licence -->
    <div v-if="licenseStore.licenseInfo" class="space-y-4">
      <!-- Informations principales -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-gray-700/50 rounded-lg p-4">
          <h4 class="text-sm font-medium text-gray-300 mb-2">Entreprise</h4>
          <p class="text-white font-medium">{{ licenseStore.companyName || 'Non renseigné' }}</p>
        </div>
        <div class="bg-gray-700/50 rounded-lg p-4">
          <h4 class="text-sm font-medium text-gray-300 mb-2">Clé de licence</h4>
          <p class="text-white font-mono text-sm">{{ licenseStore.licenseKey }}</p>
        </div>
      </div>

      <!-- Date d'expiration -->
      <div class="bg-gray-700/50 rounded-lg p-4">
        <h4 class="text-sm font-medium text-gray-300 mb-2">Expiration</h4>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-white font-medium">{{ formatDate(licenseStore.licenseInfo?.expires_at) }}</p>
            <p class="text-sm text-gray-400">
              {{ licenseStore.daysRemaining }} jour{{ licenseStore.daysRemaining > 1 ? 's' : '' }} restant{{ licenseStore.daysRemaining > 1 ? 's' : '' }}
            </p>
          </div>
          <div v-if="licenseStore.isLicenseExpiringSoon" class="flex items-center text-yellow-400">
            <svg class="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            <span class="text-sm font-medium">Expire bientôt</span>
          </div>
        </div>
      </div>

      <!-- Limites -->
      <div class="bg-gray-700/50 rounded-lg p-4">
        <h4 class="text-sm font-medium text-gray-300 mb-3">Limites d'utilisation</h4>
        <div class="grid grid-cols-3 gap-4">
          <div class="text-center">
            <p class="text-2xl font-bold text-blue-400">{{ licenseStore.limits.users }}</p>
            <p class="text-sm text-gray-400">Utilisateurs</p>
          </div>
          <div class="text-center">
            <p class="text-2xl font-bold text-green-400">{{ licenseStore.limits.vehicles }}</p>
            <p class="text-sm text-gray-400">Véhicules</p>
          </div>
          <div class="text-center">
            <p class="text-2xl font-bold text-purple-400">{{ licenseStore.limits.destinations }}</p>
            <p class="text-sm text-gray-400">Destinations</p>
          </div>
        </div>
      </div>

      <!-- Fonctionnalités -->
      <div v-if="licenseStore.features.length > 0" class="bg-gray-700/50 rounded-lg p-4">
        <h4 class="text-sm font-medium text-gray-300 mb-3">Fonctionnalités</h4>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="feature in licenseStore.features"
            :key="feature"
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
          >
            <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
            {{ feature }}
          </span>
        </div>
      </div>
    </div>

    <!-- Message si pas de licence -->
    <div v-else class="text-center py-8">
      <div class="flex items-center justify-center w-16 h-16 bg-gray-700 rounded-full mx-auto mb-4">
        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-300 mb-2">Aucune licence active</h3>
      <p class="text-sm text-gray-400 mb-4">
        Veuillez activer votre licence pour utiliser toutes les fonctionnalités
      </p>
      <button
        @click="openActivationModal"
        class="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors"
      >
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m0 0a2 2 0 012 2m-2-2h-4m0 0a2 2 0 00-2 2m0-2V9a2 2 0 012-2m-2 0V7a2 2 0 012-2m0 0V5a2 2 0 012 2m-2 0h4m-4 0a2 2 0 00-2 2v1m0 0V9a2 2 0 012-2m0 0V7a2 2 0 012-2m-2 0V5a2 2 0 012 2m0 0V7a2 2 0 012 2m-2 0V9a2 2 0 012 2m0 0v1a2 2 0 01-2 2m2-2h-4m0 0a2 2 0 00-2 2v1m0 0V9a2 2 0 012-2m0 0V7a2 2 0 012-2m-2 0V5a2 2 0 012 2m0 0V7a2 2 0 012 2m-2 0V9a2 2 0 012 2m0 0v1a2 2 0 01-2 2m2-2h-4"></path>
        </svg>
        Activer la licence
      </button>
    </div>

    <!-- Actions -->
    <div v-if="licenseStore.licenseInfo" class="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-700">
      <button
        @click="refreshStatus"
        class="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
        :disabled="loading"
      >
        Actualiser
      </button>
      <button
        @click="openActivationModal"
        class="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
      >
        Changer de licence
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useLicenseStore } from '@/stores/license';
import LicenseActivationModal from '@/components/modals/LicenseActivationModal.vue';

const licenseStore = useLicenseStore();

// État local
const showActivationModal = ref(false);
const loading = ref(false);

// Computed
const statusIcon = computed(() => {
  if (licenseStore.isLicenseActive) {
    return 'svg'; // Icône de succès
  } else if (licenseStore.isLicenseExpired) {
    return 'svg'; // Icône d'erreur
  } else if (licenseStore.requiresActivation) {
    return 'svg'; // Icône d'avertissement
  } else {
    return 'svg'; // Icône d'info
  }
});

const statusIconClass = computed(() => {
  if (licenseStore.isLicenseActive) {
    return 'bg-green-600 text-white';
  } else if (licenseStore.isLicenseExpired) {
    return 'bg-red-600 text-white';
  } else if (licenseStore.requiresActivation) {
    return 'bg-yellow-600 text-white';
  } else {
    return 'bg-gray-600 text-white';
  }
});

const statusMessage = computed(() => {
  if (licenseStore.isLicenseActive) {
    return `Licence active - ${licenseStore.daysRemaining} jours restants`;
  } else if (licenseStore.isLicenseExpired) {
    return 'Licence expirée - Renouvellement requis';
  } else if (licenseStore.requiresActivation) {
    return 'Licence non activée - Activation requise';
  } else {
    return 'Statut de licence inconnu';
  }
});

// Méthodes
const refreshStatus = async () => {
  try {
    loading.value = true;
    await licenseStore.refreshLicenseStatus();
  } catch (error) {
    console.error('Erreur lors de l\'actualisation du statut:', error);
  } finally {
    loading.value = false;
  }
};

const openActivationModal = () => {
  showActivationModal.value = true;
};

const closeActivationModal = () => {
  showActivationModal.value = false;
};

const onActivationSuccess = (licenseInfo: any) => {
  console.log('Licence activée avec succès:', licenseInfo);
  showActivationModal.value = false;
};

const formatDate = (dateString: string) => {
  if (!dateString) return 'Non renseigné';
  
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};
</script>






