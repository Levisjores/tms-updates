<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- Erreurs générales -->
    <div v-if="errors.length > 0" class="rounded-md bg-red-50 p-4">
      <div class="flex">
        <ExclamationTriangleIcon class="h-5 w-5 text-red-400" />
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-800">Erreurs</h3>
          <div class="mt-2 text-sm text-red-700">
            <ul class="list-disc pl-5 space-y-1">
              <li v-for="error in errors" :key="error">{{ error }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Nom -->
    <div>
      <label for="name" class="block text-sm font-medium text-gray-700">
        Nom complet *
      </label>
      <div class="mt-1">
        <input
          id="name"
          v-model="form.name"
          type="text"
          required
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          :class="{ 'border-red-300 focus:border-red-500 focus:ring-red-500': fieldErrors.name }"
          placeholder="Votre nom complet"
        />
        <p v-if="fieldErrors.name" class="mt-1 text-sm text-red-600">{{ fieldErrors.name }}</p>
      </div>
    </div>

    <!-- Email -->
    <div>
      <label for="email" class="block text-sm font-medium text-gray-700">
        Adresse email *
      </label>
      <div class="mt-1">
        <input
          id="email"
          v-model="form.email"
          type="email"
          required
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          :class="{ 'border-red-300 focus:border-red-500 focus:ring-red-500': fieldErrors.email }"
          placeholder="votre@email.com"
        />
        <p v-if="fieldErrors.email" class="mt-1 text-sm text-red-600">{{ fieldErrors.email }}</p>
      </div>
    </div>

    <!-- Téléphone -->
    <div>
      <label for="phone" class="block text-sm font-medium text-gray-700">
        Numéro de téléphone
      </label>
      <div class="mt-1">
        <input
          id="phone"
          v-model="form.phone"
          type="tel"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          :class="{ 'border-red-300 focus:border-red-500 focus:ring-red-500': fieldErrors.phone }"
          placeholder="+33 1 23 45 67 89"
        />
        <p v-if="fieldErrors.phone" class="mt-1 text-sm text-red-600">{{ fieldErrors.phone }}</p>
      </div>
    </div>


    <!-- Ville -->
    <div>
      <label for="city" class="block text-sm font-medium text-gray-700">
        Ville
      </label>
      <div class="mt-1">
        <input
          id="city"
          v-model="form.city"
          type="text"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          :class="{ 'border-red-300 focus:border-red-500 focus:ring-red-500': fieldErrors.city }"
          placeholder="Paris"
        />
        <p v-if="fieldErrors.city" class="mt-1 text-sm text-red-600">{{ fieldErrors.city }}</p>
      </div>
    </div>

    <!-- Pays -->
    <div>
      <label for="country" class="block text-sm font-medium text-gray-700">
        Pays
      </label>
      <div class="mt-1">
        <select
          id="country"
          v-model="form.country"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          :class="{ 'border-red-300 focus:border-red-500 focus:ring-red-500': fieldErrors.country }"
        >
          <option value="">Sélectionner un pays</option>
          <option value="FR">France</option>
          <option value="BE">Belgique</option>
          <option value="CH">Suisse</option>
          <option value="CA">Canada</option>
          <option value="MA">Maroc</option>
          <option value="DZ">Algérie</option>
          <option value="TN">Tunisie</option>
          <option value="SN">Sénégal</option>
          <option value="CI">Côte d'Ivoire</option>
        </select>
        <p v-if="fieldErrors.country" class="mt-1 text-sm text-red-600">{{ fieldErrors.country }}</p>
      </div>
    </div>


    <!-- Actions -->
    <div class="flex justify-end space-x-3 pt-6 border-t border-gray-200">
      <BaseButton
        type="button"
        variant="ghost"
        @click="handleCancel"
        :disabled="loading"
      >
        Annuler
      </BaseButton>
      
      <BaseButton
        type="submit"
        variant="primary"
        :loading="loading"
        :disabled="!hasChanges"
      >
        {{ loading ? 'Sauvegarde...' : 'Sauvegarder' }}
      </BaseButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { ExclamationTriangleIcon } from '@heroicons/vue/24/outline';
import BaseButton from '@/components/ui/BaseButton.vue';

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  country?: string;
  role?: 'Super Admin' | 'Admin' | 'Chief' | 'Hostess' | 'Handling' | 'Accountant' | {
    id: number;
    name: string;
    description?: string;
  };
  created_at: string;
  updated_at: string;
}

interface Props {
  user: User | null;
  loading?: boolean;
}

interface Emits {
  (e: 'save', data: Partial<User>): void;
  (e: 'cancel'): void;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
});

const emit = defineEmits<Emits>();

// État du formulaire
const form = reactive({
  name: '',
  email: '',
  phone: '',
  city: '',
  country: ''
});

// État original pour détecter les changements
const originalForm = ref({ ...form });

// Erreurs
const errors = ref<string[]>([]);
const fieldErrors = reactive<Record<string, string>>({});

// Initialiser le formulaire avec les données utilisateur
const initializeForm = () => {
  if (props.user) {
    Object.assign(form, {
      name: props.user.name || '',
      email: props.user.email || '',
      phone: props.user.phone || '',
      city: props.user.city || '',
      country: props.user.country || ''
    });
    
    originalForm.value = { ...form };
  }
};

// Détecter les changements
const hasChanges = computed(() => {
  return JSON.stringify(form) !== JSON.stringify(originalForm.value);
});

// Initialiser le formulaire quand l'utilisateur change
watch(() => props.user, initializeForm, { immediate: true });

// Valider le formulaire
const validateForm = (): boolean => {
  errors.value = [];
  Object.keys(fieldErrors).forEach(key => delete fieldErrors[key]);

  // Nom requis
  if (!form.name.trim()) {
    fieldErrors.name = 'Le nom est requis';
    errors.value.push('Le nom est requis');
  }

  // Email requis et valide
  if (!form.email.trim()) {
    fieldErrors.email = 'L\'email est requis';
    errors.value.push('L\'email est requis');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    fieldErrors.email = 'L\'email n\'est pas valide';
    errors.value.push('L\'email n\'est pas valide');
  }

  // Téléphone optionnel mais valide si fourni
  if (form.phone && !/^[\+]?[0-9\s\-\(\)]{10,}$/.test(form.phone)) {
    fieldErrors.phone = 'Le numéro de téléphone n\'est pas valide';
    errors.value.push('Le numéro de téléphone n\'est pas valide');
  }


  return errors.value.length === 0;
};

// Soumettre le formulaire
const handleSubmit = () => {
  if (!validateForm()) return;

  // Préparer les données à envoyer
  const userData: Partial<User> = {
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim() || undefined,
    city: form.city.trim() || undefined,
    country: form.country || undefined
  };

  emit('save', userData);
};

// Annuler les modifications
const handleCancel = () => {
  initializeForm();
  emit('cancel');
};
</script>
