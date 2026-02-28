<template>
  <div v-if="hasErrors" class="validation-errors">
    <div class="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-800">
            {{ title || 'Erreurs de validation' }}
          </h3>
          <div class="mt-2 text-sm text-red-700">
            <ul class="list-disc pl-5 space-y-1">
              <li v-for="error in allErrors" :key="`${error.field}-${error.message}`">
                <strong>{{ formatFieldName(error.field) }}:</strong> {{ error.message }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useValidation, type ValidationError } from '@/composables';

interface Props {
  title?: string;
  errors?: Record<string, string[]>;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Erreurs de validation'
});

const { getAllErrors } = useValidation();

const allErrors = computed((): ValidationError[] => {
  if (props.errors) {
    const errors: ValidationError[] = [];
    Object.entries(props.errors).forEach(([field, messages]) => {
      messages.forEach(message => {
        errors.push({ field, message });
      });
    });
    return errors;
  }
  return getAllErrors();
});

const hasErrors = computed(() => allErrors.value.length > 0);

const formatFieldName = (field: string): string => {
  const fieldNames: Record<string, string> = {
    code: 'Code',
    city: 'Ville',
    classic_price: 'Prix classique',
    vip_price: 'Prix VIP',
    phone: 'Téléphone',
    toll: 'Péage',
    name: 'Nom',
    first_name: 'Prénom',
    registration: 'Immatriculation',
    class: 'Classe',
    seats: 'Nombre de sièges',
    license_number: 'Numéro de permis',
    email: 'Email',
    password: 'Mot de passe'
  };
  
  return fieldNames[field] || field;
};
</script>

<style scoped>
.validation-errors {
  margin-bottom: 1rem;
}
</style>
