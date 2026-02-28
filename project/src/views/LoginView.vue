<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <div class="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
          <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Connexion TMS
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Système de Gestion de Transport
        </p>
      </div>
      
      <form class="mt-8 space-y-6" @submit.prevent="handleSubmit">
        <!-- Message d'erreur général -->
        <div v-if="form.getFieldError('general')" class="rounded-md bg-red-50 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm text-red-800">
                {{ form.getFieldError('general') }}
              </p>
            </div>
          </div>
        </div>

        <div class="rounded-md shadow-sm -space-y-px">
          <!-- Email -->
          <div>
            <label for="email" class="sr-only">Adresse email</label>
            <input
              id="email"
              v-model="form.data.value.email"
              name="email"
              type="email"
              autocomplete="email"
              required
              class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
              :class="{
                'border-red-300 focus:ring-red-500 focus:border-red-500': form.getFieldError('email'),
                'border-gray-300 focus:ring-blue-500 focus:border-blue-500': !form.getFieldError('email')
              }"
              placeholder="Adresse email"
            />
            <p v-if="form.getFieldError('email')" class="mt-1 text-sm text-red-600">
              {{ form.getFieldError('email') }}
            </p>
          </div>
          
          <!-- Mot de passe -->
          <div>
            <label for="password" class="sr-only">Mot de passe</label>
            <input
              id="password"
              v-model="form.data.value.password"
              name="password"
              type="password"
              autocomplete="current-password"
              required
              class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
              :class="{
                'border-red-300 focus:ring-red-500 focus:border-red-500': form.getFieldError('password'),
                'border-gray-300 focus:ring-blue-500 focus:border-blue-500': !form.getFieldError('password')
              }"
              placeholder="Mot de passe"
            />
            <p v-if="form.getFieldError('password')" class="mt-1 text-sm text-red-600">
              {{ form.getFieldError('password') }}
            </p>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="form.loading.value || !form.isValid.value"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <!-- Loading spinner -->
            <svg v-if="form.loading.value" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            
            <svg v-else class="h-5 w-5 text-blue-500 group-hover:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
            </svg>
            
            <span class="ml-2">
              {{ form.loading.value ? 'Connexion...' : 'Se connecter' }}
            </span>
          </button>
        </div>

        <!-- Informations de test -->
        <div class="mt-6 p-4 bg-gray-100 rounded-md">
          <h3 class="text-sm font-medium text-gray-900 mb-2">Comptes de test :</h3>
          <div class="text-xs text-gray-600 space-y-1">
            <p><strong>Admin:</strong> admin@tms.com / password</p>
            <p><strong>Chef:</strong> chef@tms.com / password</p>
            <p><strong>Hôtesse:</strong> hostess@tms.com / password</p>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useForm } from '@/composables';

const router = useRouter();
const authStore = useAuthStore();

// Configuration du formulaire avec validation
const form = useForm(
  {
    email: '',
    password: ''
  },
  {
    email: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Veuillez entrer une adresse email valide'
    },
    password: {
      required: true,
      minLength: 6,
      message: 'Le mot de passe doit contenir au moins 6 caractères'
    }
  }
);

// Soumission du formulaire
const handleSubmit = async () => {
  const success = await form.submit(async (data) => {
    return await authStore.login(data.email, data.password);
  });

  if (success) {
    // Redirection vers le dashboard après connexion réussie
    router.push('/');
  }
};
</script>

<style scoped>
/* Styles spécifiques si nécessaire */
</style>
