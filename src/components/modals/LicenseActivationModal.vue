<template>
  <div v-if="show" class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
      <!-- Overlay -->
      <div class="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75" @click="closeModal"></div>

      <!-- Modal -->
      <div class="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-gray-800 shadow-xl rounded-2xl">
        <!-- Header -->
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center space-x-3">
            <div class="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-full">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m0 0a2 2 0 012 2m-2-2h-4m0 0a2 2 0 00-2 2m0-2V9a2 2 0 012-2m-2 0V7a2 2 0 012-2m0 0V5a2 2 0 012 2m-2 0h4m-4 0a2 2 0 00-2 2v1m0 0V9a2 2 0 012-2m0 0V7a2 2 0 012-2m-2 0V5a2 2 0 012 2m0 0V7a2 2 0 012 2m-2 0V9a2 2 0 012 2m0 0v1a2 2 0 01-2 2m2-2h-4m0 0a2 2 0 00-2 2v1m0 0V9a2 2 0 012-2m0 0V7a2 2 0 012-2m-2 0V5a2 2 0 012 2m0 0V7a2 2 0 012 2m-2 0V9a2 2 0 012 2m0 0v1a2 2 0 01-2 2m2-2h-4"></path>
              </svg>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-white">Activation de la Licence</h3>
              <p class="text-sm text-gray-400">Saisissez votre clé de licence pour continuer</p>
            </div>
          </div>
          <button
            @click="closeModal"
            class="text-gray-400 hover:text-gray-300 transition-colors"
            :disabled="loading"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <!-- Content -->
        <div class="space-y-6">
          <!-- Erreur générale -->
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

          <!-- Message d'information -->
          <div v-if="!error && showInfo" class="p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="w-5 h-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-blue-400">Information</h3>
                <p class="mt-1 text-sm text-blue-300">
                  Votre clé de licence vous a été fournie lors de l'achat du logiciel TMS.
                  Contactez votre administrateur si vous ne possédez pas cette clé.
                </p>
              </div>
            </div>
          </div>

          <!-- Formulaire -->
          <form @submit.prevent="handleSubmit" class="space-y-4">
            <!-- Clé de licence -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">
                Clé de licence *
              </label>
              <div class="relative">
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
                <div class="absolute inset-y-0 right-0 flex items-center pr-3">
                  <button
                    type="button"
                    @click="toggleKeyVisibility"
                    class="text-gray-400 hover:text-gray-300"
                    :disabled="loading"
                  >
                    <svg v-if="showKey" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                    <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
                    </svg>
                  </button>
                </div>
              </div>
              <p v-if="fieldErrors.licenseKey" class="mt-1 text-sm text-red-400">{{ fieldErrors.licenseKey }}</p>
              <p v-else class="mt-1 text-sm text-gray-400">
                Saisissez votre clé de licence de 32 caractères
              </p>
            </div>

            <!-- Informations de l'entreprise (optionnel) -->
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-medium text-gray-300">Informations de l'entreprise (optionnel)</h4>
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

            <!-- Actions -->
            <div class="flex items-center justify-between pt-4">
              <div class="text-sm text-gray-400">
                Machine ID: {{ machineId.substring(0, 8) }}...
              </div>
              <div class="flex space-x-3">
                <button
                  type="button"
                  @click="closeModal"
                  class="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
                  :disabled="loading"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  class="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  :disabled="loading || !isFormValid"
                >
                  <span v-if="loading" class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Activation...
                  </span>
                  <span v-else>Activer</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useLicenseStore } from '@/stores/license';
import { licenseService } from '@/services/licenseService';

interface Props {
  show: boolean;
  showInfo?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showInfo: true
});

const emit = defineEmits<{
  close: [];
  success: [licenseInfo: any];
}>();

const licenseStore = useLicenseStore();

// État local
const licenseKey = ref('');
const showKey = ref(false);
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

const toggleKeyVisibility = () => {
  showKey.value = !showKey.value;
};

const handleSubmit = async () => {
  if (!isFormValid.value) return;
  
  try {
    loading.value = true;
    error.value = '';
    
    console.log('🔐 [LICENSE_MODAL] Activation de la licence:', licenseKey.value);
    
    const result = await licenseStore.activateLicense(licenseKey.value, {
      name: companyInfo.value.name || undefined,
      email: companyInfo.value.email || undefined,
      phone: companyInfo.value.phone || undefined
    });
    
    if (result.valid || result.success) {
      console.log('✅ [LICENSE_MODAL] Licence activée avec succès');
      emit('success', result.license);
      closeModal();
    } else {
      error.value = result.message || 'Erreur lors de l\'activation de la licence';
    }
  } catch (err: any) {
    console.error('❌ [LICENSE_MODAL] Erreur lors de l\'activation:', err);
    error.value = err.message || 'Erreur lors de l\'activation de la licence';
  } finally {
    loading.value = false;
  }
};

const closeModal = () => {
  if (loading.value) return;
  
  // Réinitialiser le formulaire
  licenseKey.value = '';
  showKey.value = false;
  showCompanyInfo.value = false;
  error.value = '';
  fieldErrors.value = {};
  companyInfo.value = {
    name: '',
    email: '',
    phone: ''
  };
  
  emit('close');
};

// Initialisation
onMounted(() => {
  machineId.value = licenseService.getMachineId();
});
</script>




