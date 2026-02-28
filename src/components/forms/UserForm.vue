<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Nom *</label>
        <input
          v-model="formData.name"
          type="text"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Nom de l'utilisateur"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Prénom</label>
        <input
          v-model="formData.first_name"
          type="text"
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Prénom de l'utilisateur"
        />
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Email *</label>
        <input
          v-model="formData.email"
          type="email"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="utilisateur@tms.com"
        />
      </div>
    </div>
    
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Rôle *</label>
        <select
          v-model="formData.role_id as any"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Sélectionner un rôle</option>
          <option value="1">Super Administrateur</option>
          <option value="2">Administrateur</option>
          <option value="3">Chef</option>
          <option value="4">Hôtesse</option>
          <option value="5">Manutentionnaire</option>
          <option value="6">Comptable</option>
        </select>
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Statut</label>
        <select
          v-model="formData.status"
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="active">Actif</option>
          <option value="inactive">Inactif</option>
          <option value="blocked">Bloqué</option>
        </select>
      </div>
    </div>
    
    
    <div class="grid grid-cols-1 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Ville</label>
        <input
          v-model="formData.city"
          type="text"
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Ville"
        />
      </div>
    </div>
    
    <div v-if="!user" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Configuration du mot de passe</label>
        <div class="flex gap-4">
          <label class="flex items-center">
            <input
              v-model="passwordMode"
              type="radio"
              value="manual"
              class="mr-2 text-blue-500 focus:ring-blue-500"
            />
            <span class="text-sm text-gray-300">Définir un mot de passe</span>
          </label>
          <label class="flex items-center">
            <input
              v-model="passwordMode"
              type="radio"
              value="auto"
              class="mr-2 text-blue-500 focus:ring-blue-500"
            />
            <span class="text-sm text-gray-300">Générer automatiquement</span>
          </label>
        </div>
      </div>

      <div v-if="passwordMode === 'manual'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Mot de passe *</label>
          <input
            v-model="formData.password"
            type="password"
            required
            class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Mot de passe sécurisé"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Confirmer le mot de passe *</label>
          <input
            v-model="formData.password_confirmation"
            type="password"
            required
            class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Confirmer le mot de passe"
          />
        </div>
      </div>

      <div v-if="passwordMode === 'auto'" class="grid grid-cols-1 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Mot de passe généré</label>
          <div class="flex gap-2">
            <input
              v-model="generatedPassword"
              type="text"
              readonly
              class="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white cursor-not-allowed"
              placeholder="Mot de passe généré automatiquement"
            />
            <button
              type="button"
              @click="regeneratePassword"
              class="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              title="Régénérer le mot de passe"
            >
              🔄
            </button>
          </div>
          <p class="text-xs text-gray-400 mt-1">Le mot de passe généré sera affiché à l'utilisateur après la création du compte.</p>
        </div>
      </div>
    </div>
    
  </form>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import type { User } from '@/types';

interface Props {
  user?: User;
}

interface Emits {
  (e: 'submit', data: Partial<User & { password?: string; password_confirmation?: string; generatedPassword?: string }>): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// Mode de configuration du mot de passe
const passwordMode = ref<'manual' | 'auto'>('manual');

// Mot de passe généré automatiquement
const generatedPassword = ref('');

// Générer un mot de passe selon le format GA1234
const generatePassword = () => {
  const randomDigits = Math.floor(Math.random() * 9000) + 1000; // Génère un nombre entre 1000 et 9999
  return `GA${randomDigits}`;
};

// Régénérer le mot de passe
const regeneratePassword = () => {
  generatedPassword.value = generatePassword();
};

const formData = ref<Partial<User & { password?: string; password_confirmation?: string }>>({
  name: '',
  first_name: '',
  email: '',
  city: '',
  role_id: undefined,
  status: 'active',
  password: 'password',
  password_confirmation: 'password',
});

// Initialiser le formulaire avec les données de l'utilisateur
watch(() => props.user, (newUser) => {
  if (newUser) {
    formData.value = {
      ...newUser,
      role_id: (typeof newUser.role === 'object' ? newUser.role?.id : undefined) || undefined,
      status: newUser.status || 'active'
    };
    // Supprimer les champs qui ne sont pas dans la BD
    delete formData.value.phone;
    // Ne pas inclure les mots de passe pour la modification
    delete formData.value.password;
    delete formData.value.password_confirmation;
    // Réinitialiser le mode de mot de passe
    passwordMode.value = 'manual';
    generatedPassword.value = '';
  } else {
    formData.value = {
      name: '',
      first_name: '',
      email: '',
      city: '',
      role_id: undefined,
      status: 'active',
      password: 'password',
      password_confirmation: 'password',
    };
    // Initialiser le mode manuel par défaut pour les nouveaux utilisateurs
    passwordMode.value = 'manual';
    generatedPassword.value = '';
  }
}, { immediate: true });

// Générer un mot de passe initial si on est en mode auto
watch(passwordMode, (newMode) => {
  if (newMode === 'auto' && !props.user && !generatedPassword.value) {
    generatedPassword.value = generatePassword();
  }
});

const validateForm = () => {
  const errors = [];

  if (!formData.value.name?.trim()) {
    errors.push('Le nom est requis');
  }

  if (!formData.value.email?.trim()) {
    errors.push('L\'email est requis');
  } else if (!/\S+@\S+\.\S+/.test(formData.value.email)) {
    errors.push('L\'email n\'est pas valide');
  }

  if (!(formData.value as any).role_id) {
    errors.push('Le rôle est requis');
  }

  if (!props.user) {
    if (passwordMode.value === 'manual') {
      if (!formData.value.password?.trim()) {
        errors.push('Le mot de passe est requis');
      } else if (formData.value.password.length < 6) {
        errors.push('Le mot de passe doit contenir au moins 6 caractères');
      }

      if (formData.value.password !== formData.value.password_confirmation) {
        errors.push('Les mots de passe ne correspondent pas');
      }
    } else if (passwordMode.value === 'auto') {
      if (!generatedPassword.value) {
        errors.push('Un mot de passe doit être généré');
      }
    }
  }

  return errors;
};

const handleSubmit = () => {
  const errors = validateForm();

  if (errors.length > 0) {
    alert('Erreurs de validation:\n' + errors.join('\n'));
    return;
  }

  // Convertir role_id en number pour l'API
  const submitData = {
    ...formData.value,
    role_id: (formData.value as any).role_id ? parseInt((formData.value as any).role_id) : undefined
  };

  // Si on est en mode génération automatique, utiliser le mot de passe généré
  if (passwordMode.value === 'auto' && !props.user) {
    submitData.password = generatedPassword.value;
    submitData.password_confirmation = generatedPassword.value;
    // Ajouter le mot de passe généré pour l'affichage dans la notification
    (submitData as any).generatedPassword = generatedPassword.value;
  }

  emit('submit', submitData);
};

// Exposer la méthode pour l'appeler depuis l'extérieur
const submitForm = () => {
  handleSubmit();
};

// Exposer les méthodes
defineExpose({
  submitForm
});
</script>

