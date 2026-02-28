<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="handleBackdropClick">
    <div class="bg-gray-900 rounded-lg shadow-xl w-11/12 max-w-md" @click.stop>
      <!-- Header du modal -->
      <div class="bg-gray-800 px-6 py-4 rounded-t-lg border-b border-gray-700 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <LockClosedIcon class="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 class="text-xl font-bold text-white">Changer le mot de passe</h2>
            <p class="text-sm text-gray-400">Mettez à jour votre mot de passe de connexion</p>
          </div>
        </div>
        <button 
          @click="$emit('close')" 
          class="text-gray-400 hover:text-white transition-colors"
        >
          <XMarkIcon class="w-6 h-6" />
        </button>
      </div>

      <!-- Contenu du modal -->
      <div class="p-6">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Message d'erreur général -->
          <div v-if="errorMessage" class="rounded-md bg-red-900/50 border border-red-700 p-4">
            <div class="flex">
              <ExclamationTriangleIcon class="h-5 w-5 text-red-400" />
              <div class="ml-3">
                <h3 class="text-sm font-medium text-red-300">Erreur</h3>
                <div class="mt-2 text-sm text-red-200">
                  {{ errorMessage }}
                </div>
              </div>
            </div>
          </div>

          <!-- Message de succès -->
          <div v-if="successMessage" class="rounded-md bg-green-900/50 border border-green-700 p-4">
            <div class="flex">
              <CheckCircleIcon class="h-5 w-5 text-green-400" />
              <div class="ml-3">
                <h3 class="text-sm font-medium text-green-300">Succès</h3>
                <div class="mt-2 text-sm text-green-200">
                  {{ successMessage }}
                </div>
              </div>
            </div>
          </div>

          <!-- Mot de passe actuel -->
          <div>
            <label for="currentPassword" class="block text-sm font-medium text-gray-300 mb-2">
              Mot de passe actuel *
            </label>
            <div class="relative">
              <input
                id="currentPassword"
                v-model="form.currentPassword"
                :type="showCurrentPassword ? 'text' : 'password'"
                required
                class="block w-full rounded-md bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500 sm:text-sm pr-10"
                :class="{ 'border-red-500 focus:border-red-500 focus:ring-red-500': errors.currentPassword }"
                placeholder="Votre mot de passe actuel"
              />
              <button
                type="button"
                @click="showCurrentPassword = !showCurrentPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
              >
                <EyeIcon v-if="!showCurrentPassword" class="h-5 w-5" />
                <EyeSlashIcon v-else class="h-5 w-5" />
              </button>
            </div>
            <p v-if="errors.currentPassword" class="mt-1 text-sm text-red-400">{{ errors.currentPassword }}</p>
          </div>

          <!-- Nouveau mot de passe -->
          <div>
            <label for="newPassword" class="block text-sm font-medium text-gray-300 mb-2">
              Nouveau mot de passe *
            </label>
            <div class="relative">
              <input
                id="newPassword"
                v-model="form.newPassword"
                :type="showNewPassword ? 'text' : 'password'"
                required
                class="block w-full rounded-md bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500 sm:text-sm pr-10"
                :class="{ 'border-red-500 focus:border-red-500 focus:ring-red-500': errors.newPassword }"
                placeholder="Votre nouveau mot de passe"
              />
              <button
                type="button"
                @click="showNewPassword = !showNewPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
              >
                <EyeIcon v-if="!showNewPassword" class="h-5 w-5" />
                <EyeSlashIcon v-else class="h-5 w-5" />
              </button>
            </div>
            <p v-if="errors.newPassword" class="mt-1 text-sm text-red-400">{{ errors.newPassword }}</p>
            
            <!-- Indicateur de force du mot de passe -->
            <div v-if="form.newPassword" class="mt-2">
              <div class="text-xs text-gray-400 mb-1">Force du mot de passe:</div>
              <div class="flex space-x-1">
                <div 
                  v-for="i in 4" 
                  :key="i"
                  :class="[
                    'h-1 w-full rounded-full',
                    i <= passwordStrength ? getStrengthColor() : 'bg-gray-700'
                  ]"
                ></div>
              </div>
            </div>
          </div>

          <!-- Confirmation du nouveau mot de passe -->
          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-300 mb-2">
              Confirmer le nouveau mot de passe *
            </label>
            <div class="relative">
              <input
                id="confirmPassword"
                v-model="form.confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                required
                class="block w-full rounded-md bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500 sm:text-sm pr-10"
                :class="{ 'border-red-500 focus:border-red-500 focus:ring-red-500': errors.confirmPassword }"
                placeholder="Confirmez votre nouveau mot de passe"
              />
              <button
                type="button"
                @click="showConfirmPassword = !showConfirmPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
              >
                <EyeIcon v-if="!showConfirmPassword" class="h-5 w-5" />
                <EyeSlashIcon v-else class="h-5 w-5" />
              </button>
            </div>
            <p v-if="errors.confirmPassword" class="mt-1 text-sm text-red-400">{{ errors.confirmPassword }}</p>
          </div>

          <!-- Boutons d'action -->
          <div class="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              @click="$emit('close')"
              :disabled="loading"
              class="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="loading || !isFormValid"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ loading ? 'Modification...' : 'Modifier le mot de passe' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { 
  LockClosedIcon, 
  XMarkIcon, 
  EyeIcon, 
  EyeSlashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/vue/24/outline';
import { userService } from '@/services';

interface Props {
  isOpen: boolean;
}

interface Emits {
  (e: 'close'): void;
  (e: 'success'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// État du formulaire
const form = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// État des erreurs
const errors = ref<Record<string, string>>({});
const errorMessage = ref('');
const successMessage = ref('');

// État de chargement
const loading = ref(false);

// Visibilité des mots de passe
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

// Force du mot de passe
const passwordStrength = computed(() => {
  const password = form.value.newPassword;
  if (!password) return 0;
  
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;
  
  return Math.min(strength, 4);
});

const getStrengthColor = () => {
  switch (passwordStrength.value) {
    case 1: return 'bg-red-500';
    case 2: return 'bg-orange-500';
    case 3: return 'bg-yellow-500';
    case 4: return 'bg-green-500';
    default: return 'bg-gray-700';
  }
};

// Validation du formulaire
const isFormValid = computed(() => {
  return form.value.currentPassword && 
         form.value.newPassword && 
         form.value.confirmPassword &&
         form.value.newPassword === form.value.confirmPassword &&
         form.value.newPassword.length >= 6;
});

// Validation en temps réel
const validateForm = () => {
  errors.value = {};
  
  if (!form.value.currentPassword) {
    errors.value.currentPassword = 'Le mot de passe actuel est requis';
  }
  
  if (!form.value.newPassword) {
    errors.value.newPassword = 'Le nouveau mot de passe est requis';
  } else if (form.value.newPassword.length < 6) {
    errors.value.newPassword = 'Le mot de passe doit contenir au moins 6 caractères';
  }
  
  if (!form.value.confirmPassword) {
    errors.value.confirmPassword = 'La confirmation du mot de passe est requise';
  } else if (form.value.newPassword !== form.value.confirmPassword) {
    errors.value.confirmPassword = 'Les mots de passe ne correspondent pas';
  }
  
  return Object.keys(errors.value).length === 0;
};

// Soumission du formulaire
const handleSubmit = async () => {
  if (!validateForm()) return;
  
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  
  try {
    await userService.changePassword({
      current_password: form.value.currentPassword,
      new_password: form.value.newPassword,
      new_password_confirmation: form.value.confirmPassword
    });
    
    successMessage.value = 'Mot de passe modifié avec succès !';
    
    // Fermer le modal après 2 secondes
    setTimeout(() => {
      emit('success');
      emit('close');
    }, 2000);
    
  } catch (error: any) {
    console.error('Erreur lors du changement de mot de passe:', error);
    
    if (error.response?.status === 403) {
      errorMessage.value = 'Le mot de passe actuel est incorrect';
    } else if (error.response?.status === 422) {
      const validationErrors = error.response.data?.errors;
      if (validationErrors) {
        Object.keys(validationErrors).forEach(field => {
          errors.value[field] = validationErrors[field][0];
        });
      } else {
        errorMessage.value = 'Données invalides';
      }
    } else {
      errorMessage.value = 'Une erreur est survenue lors de la modification du mot de passe';
    }
  } finally {
    loading.value = false;
  }
};

// Gestion du clic sur le backdrop
const handleBackdropClick = (event: Event) => {
  if (event.target === event.currentTarget) {
    emit('close');
  }
};

// Réinitialiser le formulaire quand le modal se ferme
watch(() => props.isOpen, (isOpen) => {
  if (!isOpen) {
    form.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
    errors.value = {};
    errorMessage.value = '';
    successMessage.value = '';
    showCurrentPassword.value = false;
    showNewPassword.value = false;
    showConfirmPassword.value = false;
  }
});
</script>
