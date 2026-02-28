<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- Messages d'erreur -->
    <div v-if="errors.length > 0" class="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-300">
            Erreurs de validation
          </h3>
          <div class="mt-2 text-sm text-red-200">
            <ul class="list-disc list-inside space-y-1">
              <li v-for="error in errors" :key="error">{{ error }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Nom -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">
          Nom de famille *
        </label>
        <input
          v-model="form.name"
          type="text"
          required
          maxlength="30"
          class="input w-full"
          :class="{ 'border-red-500': fieldErrors.name }"
          placeholder="Ex: Smith"
          @blur="validateField('name')"
        />
        <p v-if="fieldErrors.name" class="mt-1 text-sm text-red-400">{{ fieldErrors.name }}</p>
      </div>
      
      <!-- Prénom -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">
          Prénom
        </label>
        <input
          v-model="form.first_name"
          type="text"
          maxlength="15"
          class="input w-full"
          :class="{ 'border-red-500': fieldErrors.first_name }"
          placeholder="Ex: John"
          @blur="validateField('first_name')"
        />
        <p v-if="fieldErrors.first_name" class="mt-1 text-sm text-red-400">{{ fieldErrors.first_name }}</p>
      </div>
    </div>
    
    <!-- Numéro de permis -->
    <div>
      <label class="block text-sm font-medium text-gray-300 mb-2">
        Numéro de permis de conduire *
      </label>
      <input
        v-model="form.license_number"
        type="text"
        required
        maxlength="30"
        class="input w-full"
        :class="{ 'border-red-500': fieldErrors.license_number }"
        placeholder="Ex: A123456789"
        @blur="validateField('license_number')"
      />
      <p v-if="fieldErrors.license_number" class="mt-1 text-sm text-red-400">{{ fieldErrors.license_number }}</p>
      <p class="mt-1 text-sm text-gray-400">
        Le numéro de permis doit être unique pour chaque chauffeur.
      </p>
    </div>

    <!-- Informations supplémentaires -->
    <div class="bg-gray-800/50 rounded-lg p-4">
      <h4 class="text-sm font-medium text-gray-300 mb-3">Informations complémentaires</h4>
      <div class="text-sm text-gray-400 space-y-2">
        <p><strong>Nom complet :</strong> {{ fullName }}</p>
        <p v-if="form.license_number"><strong>Permis :</strong> {{ form.license_number }}</p>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { driverService } from '@/services/driverService';
import type { Driver } from '@/types';

interface Props {
  driver?: Driver;
}

interface DriverFormData {
  name: string;
  first_name: string;
  license_number: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: DriverFormData];
}>();

const form = ref<DriverFormData>({
  name: '',
  first_name: '',
  license_number: '',
});

const errors = ref<string[]>([]);
const fieldErrors = ref<Record<string, string>>({});
const isValidating = ref(false);

// Nom complet calculé
const fullName = computed(() => {
  if (!form.value.name) return '';
  if (!form.value.first_name) return form.value.name;
  return `${form.value.name} ${form.value.first_name}`;
});

// Validation d'un champ
const validateField = async (fieldName: keyof DriverFormData) => {
  const value = form.value[fieldName];
  console.log(`🔍 [DRIVER_FORM] Validation du champ ${fieldName}:`, value);
  
  fieldErrors.value[fieldName] = '';

  // Validation du nom
  if (fieldName === 'name') {
    if (!value || value.trim().length === 0) {
      console.log(`❌ [DRIVER_FORM] Erreur nom: champ vide ou null`);
      fieldErrors.value.name = 'Le nom est obligatoire';
    } else if (value.length > 30) {
      console.log(`❌ [DRIVER_FORM] Erreur nom: trop long (${value.length} caractères)`);
      fieldErrors.value.name = 'Le nom ne peut pas dépasser 30 caractères';
    } else {
      console.log(`✅ [DRIVER_FORM] Nom valide: "${value}"`);
    }
  }

  // Validation du prénom
  if (fieldName === 'first_name') {
    if (value && value.length > 15) {
      console.log(`❌ [DRIVER_FORM] Erreur prénom: trop long (${value.length} caractères)`);
      fieldErrors.value.first_name = 'Le prénom ne peut pas dépasser 15 caractères';
    } else {
      console.log(`✅ [DRIVER_FORM] Prénom valide: "${value}"`);
    }
  }

  // Validation du numéro de permis
  if (fieldName === 'license_number') {
    if (!value || value.trim().length === 0) {
      console.log(`❌ [DRIVER_FORM] Erreur permis: champ vide ou null`);
      fieldErrors.value.license_number = 'Le numéro de permis est obligatoire';
    } else if (value.length > 30) {
      console.log(`❌ [DRIVER_FORM] Erreur permis: trop long (${value.length} caractères)`);
      fieldErrors.value.license_number = 'Le numéro de permis ne peut pas dépasser 30 caractères';
    } else {
      console.log(`🔍 [DRIVER_FORM] Vérification unicité du permis: "${value}"`);
      // Vérifier l'unicité du numéro de permis seulement si on a une valeur valide
      if (value.trim().length > 0) {
        try {
          isValidating.value = true;
          const exists = await driverService.checkLicenseNumber(value, props.driver?.id);
          if (exists) {
            console.log(`❌ [DRIVER_FORM] Erreur permis: déjà utilisé`);
            fieldErrors.value.license_number = 'Ce numéro de permis est déjà utilisé';
          } else {
            console.log(`✅ [DRIVER_FORM] Permis valide et unique: "${value}"`);
          }
        } catch (error) {
          console.error('Erreur lors de la vérification du numéro de permis:', error);
          // Ne pas bloquer la validation en cas d'erreur réseau
        } finally {
          isValidating.value = false;
        }
      }
    }
  }
};

// Validation complète du formulaire
const validateForm = async (): Promise<boolean> => {
  console.log('🔍 [DRIVER_FORM] Début de la validation complète');
  console.log('🔍 [DRIVER_FORM] Données à valider:', form.value);
  
  errors.value = [];
  fieldErrors.value = {};

  // Valider tous les champs
  await Promise.all([
    validateField('name'),
    validateField('first_name'),
    validateField('license_number')
  ]);

  console.log('🔍 [DRIVER_FORM] Erreurs de champs après validation:', fieldErrors.value);

  // Vérifier s'il y a des erreurs
  const hasFieldErrors = Object.values(fieldErrors.value).some(error => error.length > 0);
  
  if (hasFieldErrors) {
    console.log('❌ [DRIVER_FORM] Erreurs de validation détectées');
    errors.value.push('Veuillez corriger les erreurs ci-dessous');
    return false;
  }

  // Validation finale
  if (!form.value.name || !form.value.name.trim()) {
    console.log('❌ [DRIVER_FORM] Nom manquant ou vide');
    errors.value.push('Le nom est obligatoire');
    return false;
  }

  if (!form.value.license_number || !form.value.license_number.trim()) {
    console.log('❌ [DRIVER_FORM] Numéro de permis manquant ou vide');
    errors.value.push('Le numéro de permis est obligatoire');
    return false;
  }

  console.log('✅ [DRIVER_FORM] Validation réussie');
  return true;
};

const handleSubmit = async () => {
  console.log('🔍 [DRIVER_FORM] Début de la soumission du formulaire');
  console.log('🔍 [DRIVER_FORM] Données du formulaire avant validation:', form.value);
  
  const isValid = await validateForm();
  console.log('🔍 [DRIVER_FORM] Formulaire valide:', isValid);
  
  if (isValid) {
    // Nettoyer les données avant l'envoi
    const cleanData = {
      name: form.value.name.trim(),
      first_name: form.value.first_name.trim(),
      license_number: form.value.license_number.trim()
    };
    
    console.log('🔍 [DRIVER_FORM] Données nettoyées à envoyer:', cleanData);
    console.log('🔍 [DRIVER_FORM] Vérification des champs obligatoires:');
    console.log('  - name:', cleanData.name, '(longueur:', cleanData.name.length, ')');
    console.log('  - license_number:', cleanData.license_number, '(longueur:', cleanData.license_number.length, ')');
    
    emit('submit', cleanData);
  } else {
    console.log('❌ [DRIVER_FORM] Formulaire invalide, soumission annulée');
  }
};

// Charger les données si on édite un chauffeur
watch(() => props.driver, (driver) => {
  if (driver) {
    form.value = {
      name: driver.name || '',
      first_name: driver.first_name || '',
      license_number: driver.license_number || '',
    };
    // Nettoyer les erreurs lors du chargement
    errors.value = [];
    fieldErrors.value = {};
  } else {
    // Réinitialiser le formulaire pour un nouveau chauffeur
    form.value = {
      name: '',
      first_name: '',
      license_number: '',
    };
    errors.value = [];
    fieldErrors.value = {};
  }
}, { immediate: true });

// Méthodes exposées pour le composant parent
const resetForm = () => {
  form.value = {
    name: '',
    first_name: '',
    license_number: '',
  };
  errors.value = [];
  fieldErrors.value = {};
};

const getFormData = () => form.value;
const getValidationErrors = () => ({ errors: errors.value, fieldErrors: fieldErrors.value });

// Fonction pour gérer les erreurs de validation du serveur
const setServerValidationErrors = (serverErrors: Record<string, string[]>) => {
  errors.value = [];
  fieldErrors.value = {};
  
  Object.entries(serverErrors).forEach(([field, messages]) => {
    if (field in form.value) {
      fieldErrors.value[field] = Array.isArray(messages) ? messages[0] : messages;
    } else {
      errors.value.push(`${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`);
    }
  });
};

defineExpose({ 
  form, 
  resetForm, 
  getFormData, 
  getValidationErrors,
  validateForm,
  handleSubmit,
  setServerValidationErrors
});
</script>