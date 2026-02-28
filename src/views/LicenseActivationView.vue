<template>
  <div class="min-h-screen bg-gray-900 flex items-center justify-center px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <!-- Logo et titre -->
      <div class="text-center">
        <div class="flex justify-center">
          <div class="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center">
            <svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
        </div>
        <h2 class="mt-6 text-3xl font-bold text-white">TMS</h2>
        <p class="mt-2 text-sm text-gray-400">
          Système de Gestion de Transport
        </p>
      </div>

      <!-- Carte d'activation -->
      <div class="bg-gray-800 rounded-lg shadow-xl p-8">
        <div class="text-center mb-6">
          <div class="flex justify-center mb-4">
            <div class="w-16 h-16 bg-yellow-600 rounded-full flex items-center justify-center">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m0 0a2 2 0 012 2m-2-2h-4m0 0a2 2 0 00-2 2m0-2V9a2 2 0 012-2m-2 0V7a2 2 0 012-2m0 0V5a2 2 0 012 2m-2 0h4m-4 0a2 2 0 00-2 2v1m0 0V9a2 2 0 012-2m0 0V7a2 2 0 012-2m-2 0V5a2 2 0 012 2m0 0V7a2 2 0 012 2m-2 0V9a2 2 0 012 2m0 0v1a2 2 0 01-2 2m2-2h-4m0 0a2 2 0 00-2 2v1m0 0V9a2 2 0 012-2m0 0V7a2 2 0 012-2m-2 0V5a2 2 0 012 2m0 0V7a2 2 0 012 2m-2 0V9a2 2 0 012 2m0 0v1a2 2 0 01-2 2m2-2h-4"></path>
              </svg>
            </div>
          </div>
          <h3 class="text-xl font-semibold text-white mb-2">
            Activation de la Licence
          </h3>
          <p class="text-gray-400">
            Veuillez saisir votre clé de licence pour activer le système TMS
          </p>
        </div>

        <!-- Formulaire d'activation -->
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Clé de licence -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Clé de licence *
            </label>
            <input
              v-model="licenseKey"
              type="text"
              required
              maxlength="32"
              class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white font-mono text-sm tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              :class="{ 'border-red-500': fieldErrors.licenseKey }"
              placeholder="ABCD1234EFGH5678IJKL9012MNOP3456"
              @input="validateLicenseKey"
              @paste="handlePaste"
              :disabled="loading"
            />
            <p v-if="fieldErrors.licenseKey" class="mt-1 text-sm text-red-400">
              {{ fieldErrors.licenseKey }}
            </p>
            <p v-else class="mt-1 text-sm text-gray-400">
              Saisissez votre clé de licence de 32 caractères
            </p>
          </div>

          <!-- Informations de l'entreprise -->
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <h4 class="text-sm font-medium text-gray-300">Informations de l'entreprise</h4>
              <button
                type="button"
                @click="showCompanyInfo = !showCompanyInfo"
                class="text-blue-400 hover:text-blue-300 text-sm transition-colors"
              >
                {{ showCompanyInfo ? 'Masquer' : 'Afficher' }}
              </button>
            </div>

            <div v-if="showCompanyInfo" class="space-y-3">
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-1">Nom de l'entreprise</label>
                <input
                  v-model="companyInfo.name"
                  type="text"
                  class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Mon Entreprise SARL"
                  :disabled="loading"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-1">Email de contact</label>
                <input
                  v-model="companyInfo.email"
                  type="email"
                  class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: contact@monentreprise.com"
                  :disabled="loading"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-1">Téléphone de contact</label>
                <input
                  v-model="companyInfo.phone"
                  type="tel"
                  class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: +237 123 456 789"
                  :disabled="loading"
                />
              </div>
            </div>
          </div>

          <!-- Erreur -->
          <div v-if="error" class="p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="w-5 h-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-red-400">Erreur d'activation</h3>
                <p class="mt-1 text-sm text-red-300">{{ error }}</p>
              </div>
            </div>
          </div>

          <!-- Bouton d'activation -->
          <button
            type="submit"
            class="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            :disabled="loading || !isFormValid"
          >
            <span v-if="loading" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Activation en cours...
            </span>
            <span v-else>Activer la Licence</span>
          </button>
        </form>

        <!-- Informations supplémentaires -->
        <div class="mt-6 text-center">
          <div class="text-xs text-gray-500 mb-2">
            Machine ID: {{ machineId.substring(0, 8) }}...
          </div>
          <p class="text-xs text-gray-500">
            Vous ne possédez pas de clé de licence ? 
            <a href="#" class="text-blue-400 hover:text-blue-300">Contactez votre administrateur</a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useLicenseStore } from '@/stores/license';
import { licenseService } from '@/services/licenseService';

const router = useRouter();
const licenseStore = useLicenseStore();

// État local
const licenseKey = ref('');
const showCompanyInfo = ref(false);
const loading = ref(false);
const error = ref('');
const fieldErrors = ref<Record<string, string>>({});

const companyInfo = ref({
  name: '',
  email: '',
  phone: ''
});

const machineId = ref('');

// Computed
const isFormValid = computed(() => {
  return licenseKey.value.length === 32 && !fieldErrors.value.licenseKey && !loading.value;
});

// Méthodes
const validateLicenseKey = () => {
  fieldErrors.value.licenseKey = '';
  
  if (!licenseKey.value) {
    fieldErrors.value.licenseKey = 'La clé de licence est requise';
    return;
  }
  
  if (licenseKey.value.length !== 32) {
    fieldErrors.value.licenseKey = 'La clé de licence doit contenir exactement 32 caractères';
    return;
  }
  
  if (!licenseService.validateLicenseKeyFormat(licenseKey.value)) {
    fieldErrors.value.licenseKey = 'Format de clé invalide. Utilisez uniquement des lettres et chiffres';
    return;
  }
};

const handlePaste = (event: ClipboardEvent) => {
  const pastedText = event.clipboardData?.getData('text') || '';
  const cleanedText = pastedText.replace(/[^A-Z0-9]/g, '').toUpperCase();
  
  if (cleanedText.length <= 32) {
    licenseKey.value = cleanedText;
    validateLicenseKey();
  }
  
  event.preventDefault();
};

const handleSubmit = async () => {
  if (!isFormValid.value) return;
  
  try {
    loading.value = true;
    error.value = '';
    
    console.log('🔐 [LICENSE_ACTIVATION] Activation de la licence:', licenseKey.value);
    
    const result = await licenseStore.activateLicense(licenseKey.value, {
      name: companyInfo.value.name || undefined,
      email: companyInfo.value.email || undefined,
      phone: companyInfo.value.phone || undefined
    });
    
    if (result.valid || result.success) {
      console.log('✅ [LICENSE_ACTIVATION] Licence activée avec succès');
      
      // Rediriger vers le tableau de bord
      await router.push('/dashboard');
    } else {
      error.value = result.message || 'Erreur lors de l\'activation de la licence';
    }
  } catch (err: any) {
    console.error('❌ [LICENSE_ACTIVATION] Erreur lors de l\'activation:', err);
    error.value = err.message || 'Erreur lors de l\'activation de la licence';
  } finally {
    loading.value = false;
  }
};

// Initialisation
onMounted(() => {
  machineId.value = licenseService.getMachineId();
});
</script>




