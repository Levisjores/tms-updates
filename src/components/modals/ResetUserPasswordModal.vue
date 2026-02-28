<template>
  <div 
    v-if="show" 
    class="fixed inset-0 z-50 overflow-y-auto"
    @click.self="$emit('close')"
  >
    <div class="flex min-h-screen items-center justify-center p-4">
      <!-- Backdrop -->
      <div 
        class="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        @click="$emit('close')"
      ></div>
      
      <!-- Modal -->
      <div class="relative bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700 transform transition-all">
        <!-- Header -->
        <div class="px-6 py-4 border-b border-gray-700">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-white">
                  Réinitialiser le mot de passe
                </h3>
                <p class="text-sm text-gray-400">{{ user?.name }}</p>
              </div>
            </div>
            <button
              @click="$emit('close')"
              class="text-gray-400 hover:text-white transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <!-- Body -->
        <div class="px-6 py-4">
          <!-- Mode selection -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-300 mb-3">
              Choisissez une option
            </label>
            <div class="space-y-3">
              <!-- Automatic reset option -->
              <label 
                class="flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all"
                :class="mode === 'auto' 
                  ? 'border-purple-500 bg-purple-500/10' 
                  : 'border-gray-600 hover:border-gray-500'"
              >
                <input
                  type="radio"
                  v-model="mode"
                  value="auto"
                  class="mt-1 h-4 w-4 text-purple-600"
                />
                <div class="ml-3 flex-1">
                  <span class="block text-sm font-medium text-white">
                    Génération automatique
                  </span>
                  <span class="block text-xs text-gray-400 mt-1">
                    Un mot de passe aléatoire sera généré (GA + 4 chiffres)
                  </span>
                </div>
              </label>
              
              <!-- Manual password option -->
              <label 
                class="flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all"
                :class="mode === 'manual' 
                  ? 'border-purple-500 bg-purple-500/10' 
                  : 'border-gray-600 hover:border-gray-500'"
              >
                <input
                  type="radio"
                  v-model="mode"
                  value="manual"
                  class="mt-1 h-4 w-4 text-purple-600"
                />
                <div class="ml-3 flex-1">
                  <span class="block text-sm font-medium text-white">
                    Mot de passe personnalisé
                  </span>
                  <span class="block text-xs text-gray-400 mt-1">
                    Définissez un mot de passe de votre choix
                  </span>
                </div>
              </label>
            </div>
          </div>
          
          <!-- Manual password input -->
          <div v-if="mode === 'manual'" class="mb-6">
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Nouveau mot de passe
            </label>
            <div class="relative">
              <input
                v-model="manualPassword"
                :type="showPassword ? 'text' : 'password'"
                class="w-full px-4 py-2.5 bg-gray-700 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-white placeholder-gray-400"
                :class="passwordError ? 'border-red-500' : 'border-gray-600'"
                placeholder="Entrez le nouveau mot de passe"
                @input="validatePassword"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                <svg v-if="showPassword" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
            <p v-if="passwordError" class="mt-2 text-sm text-red-400">
              {{ passwordError }}
            </p>
            <p v-else class="mt-2 text-xs text-gray-400">
              Le mot de passe doit contenir au moins 6 caractères
            </p>
          </div>
          
          <!-- Generated password display -->
          <div v-if="generatedPassword" class="mb-6 p-4 bg-green-900/20 border border-green-700 rounded-lg">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-medium text-green-400">
                Nouveau mot de passe généré
              </span>
              <button
                @click="copyPassword"
                class="text-xs text-green-400 hover:text-green-300 transition-colors"
              >
                {{ copied ? '✓ Copié' : 'Copier' }}
              </button>
            </div>
            <div class="flex items-center space-x-2">
              <code class="flex-1 px-3 py-2 bg-gray-800 rounded text-white font-mono text-lg">
                {{ generatedPassword }}
              </code>
            </div>
            <p class="mt-2 text-xs text-gray-400">
              Copiez ce mot de passe et communiquez-le à l'utilisateur de manière sécurisée.
            </p>
          </div>
          
          <!-- Error message -->
          <div v-if="errorMessage" class="mb-4 p-3 bg-red-900/20 border border-red-700 rounded-lg">
            <p class="text-sm text-red-400">{{ errorMessage }}</p>
          </div>
          
          <!-- Success message -->
          <div v-if="successMessage" class="mb-4 p-3 bg-green-900/20 border border-green-700 rounded-lg">
            <p class="text-sm text-green-400">{{ successMessage }}</p>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="px-6 py-4 bg-gray-700/50 rounded-b-2xl flex justify-end space-x-3">
          <button
            @click="$emit('close')"
            class="px-4 py-2 text-gray-300 hover:text-white transition-colors"
            :disabled="loading"
          >
            {{ generatedPassword ? 'Fermer' : 'Annuler' }}
          </button>
          <button
            v-if="!generatedPassword"
            @click="handleReset"
            :disabled="loading || (mode === 'manual' && (!manualPassword || !!passwordError))"
            class="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Réinitialisation...
            </span>
            <span v-else>Réinitialiser</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { userService, type User } from '@/services/userService';

interface Props {
  show: boolean;
  user?: User;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  close: [];
  success: [];
}>();

const mode = ref<'auto' | 'manual'>('auto');
const manualPassword = ref('');
const showPassword = ref(false);
const passwordError = ref('');
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const generatedPassword = ref('');
const copied = ref(false);

// Reset state when modal is opened
watch(() => props.show, (newValue) => {
  if (newValue) {
    mode.value = 'auto';
    manualPassword.value = '';
    showPassword.value = false;
    passwordError.value = '';
    errorMessage.value = '';
    successMessage.value = '';
    generatedPassword.value = '';
    copied.value = false;
  }
});

const validatePassword = () => {
  if (!manualPassword.value) {
    passwordError.value = 'Le mot de passe est requis';
  } else if (manualPassword.value.length < 6) {
    passwordError.value = 'Le mot de passe doit contenir au moins 6 caractères';
  } else {
    passwordError.value = '';
  }
};

const handleReset = async () => {
  if (!props.user) return;
  
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  
  try {
    if (mode.value === 'auto') {
      // Automatic password generation
      const response = await userService.resetUserPassword(props.user.id);
      generatedPassword.value = response.new_password;
      successMessage.value = 'Mot de passe réinitialisé avec succès !';
    } else {
      // Manual password setting
      await userService.changeUserPassword(props.user.id, manualPassword.value);
      generatedPassword.value = manualPassword.value;
      successMessage.value = 'Mot de passe modifié avec succès !';
    }
    
    emit('success');
    
  } catch (error: any) {
    console.error('Erreur lors de la réinitialisation du mot de passe:', error);
    errorMessage.value = error.response?.data?.message || 'Une erreur est survenue lors de la réinitialisation';
  } finally {
    loading.value = false;
  }
};

const copyPassword = async () => {
  try {
    await navigator.clipboard.writeText(generatedPassword.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (error) {
    console.error('Erreur lors de la copie:', error);
  }
};
</script>









