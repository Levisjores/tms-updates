<template>
  <div class="p-6">
    <div class="mb-8">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">Destinations</h1>
          <p class="mt-2 text-gray-600">Gérer les destinations et leurs tarifs</p>
        </div>
        <button
          @click="showCreateModal = true"
          class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Nouvelle destination
        </button>
      </div>
    </div>

    <!-- Filtres et recherche -->
    <div class="bg-white shadow rounded-lg p-6 mb-6">
      <div class="flex flex-col md:flex-row gap-4">
        <div class="flex-1">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher une destination..."
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div class="flex gap-2">
          <button
            @click="loadDestinations"
            :disabled="loading"
            class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
          >
            <svg class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualiser
          </button>
        </div>
      </div>
    </div>

    <!-- Table des destinations -->
    <div class="bg-white shadow rounded-lg overflow-hidden">
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
      
      <div v-else-if="error" class="text-center py-12">
        <p class="text-red-600 mb-4">{{ error }}</p>
        <button @click="loadDestinations" class="text-blue-600 hover:text-blue-800">
          Réessayer
        </button>
      </div>
      
      <div v-else-if="filteredDestinations.length === 0" class="text-center py-12 text-gray-500">
        Aucune destination trouvée
      </div>
      
      <table v-else class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Code
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Ville
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Prix Classique
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Prix VIP
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Téléphone
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Péage
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="destination in filteredDestinations" :key="destination.id">
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {{ destination.code }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
              {{ destination.city }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ formatCurrency(destination.classic_price) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ destination.vip_price > 0 ? formatCurrency(destination.vip_price) : 'N/A' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ destination.phone || '-' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ destination.toll > 0 ? formatCurrency(destination.toll) : '-' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <div class="flex space-x-2">
                <button
                  @click="editDestination(destination)"
                  class="text-blue-600 hover:text-blue-900"
                >
                  Modifier
                </button>
                <button
                  @click="deleteDestination(destination.id)"
                  class="text-red-600 hover:text-red-900"
                >
                  Supprimer
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal de création/édition -->
    <div v-if="showCreateModal || showEditModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div class="mt-3">
          <h3 class="text-lg font-medium text-gray-900 mb-4">
            {{ showEditModal ? 'Modifier la destination' : 'Nouvelle destination' }}
          </h3>
          
          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Code</label>
              <input
                v-model="form.data.value.code"
                type="text"
                required
                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                :class="{ 'border-red-300': form.getFieldError('code') }"
              />
              <p v-if="form.getFieldError('code')" class="mt-1 text-sm text-red-600">
                {{ form.getFieldError('code') }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Ville</label>
              <input
                v-model="form.data.value.city"
                type="text"
                required
                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                :class="{ 'border-red-300': form.getFieldError('city') }"
              />
              <p v-if="form.getFieldError('city')" class="mt-1 text-sm text-red-600">
                {{ form.getFieldError('city') }}
              </p>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">Prix Classique</label>
                <input
                  v-model.number="form.data.value.classic_price"
                  type="number"
                  required
                  min="0"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  :class="{ 'border-red-300': form.getFieldError('classic_price') }"
                />
                <p v-if="form.getFieldError('classic_price')" class="mt-1 text-sm text-red-600">
                  {{ form.getFieldError('classic_price') }}
                </p>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">Prix VIP</label>
                <input
                  v-model.number="form.data.value.vip_price"
                  type="number"
                  min="0"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  :class="{ 'border-red-300': form.getFieldError('vip_price') }"
                />
                <p v-if="form.getFieldError('vip_price')" class="mt-1 text-sm text-red-600">
                  {{ form.getFieldError('vip_price') }}
                </p>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Téléphone</label>
              <input
                v-model="form.data.value.phone"
                type="tel"
                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Péage</label>
              <input
                v-model.number="form.data.value.toll"
                type="number"
                min="0"
                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div class="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                @click="closeModal"
                class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Annuler
              </button>
              <button
                type="submit"
                :disabled="form.loading.value || !form.isValid.value"
                class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {{ form.loading.value ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useTravelStore } from '@/stores/travel';
import { useForm } from '@/composables';
import type { Destination } from '@/types';

const travelStore = useTravelStore();

// État local
const loading = ref(false);
const error = ref<string | null>(null);
const searchQuery = ref('');
const showCreateModal = ref(false);
const showEditModal = ref(false);
const editingDestination = ref<Destination | null>(null);

// Configuration du formulaire
const form = useForm(
  {
    code: '',
    city: '',
    classic_price: 0,
    vip_price: 0,
    phone: '',
    toll: 0
  },
  {
    code: {
      required: true,
      minLength: 2,
      maxLength: 10,
      message: 'Le code doit contenir entre 2 et 10 caractères'
    },
    city: {
      required: true,
      minLength: 2,
      message: 'Le nom de la ville est requis'
    },
    classic_price: {
      required: true,
      custom: (value) => value >= 0,
      message: 'Le prix classique doit être positif'
    },
    vip_price: {
      custom: (value) => value >= 0,
      message: 'Le prix VIP doit être positif'
    }
  }
);

// Computed
const filteredDestinations = computed(() => {
  if (!searchQuery.value) return travelStore.destinations;
  
  return travelStore.destinations.filter(dest =>
    dest.city.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    dest.code.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

// Actions
const loadDestinations = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    await travelStore.fetchDestinations();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async () => {
  const success = await form.submit(async (data) => {
    if (editingDestination.value) {
      return await travelStore.updateDestination(editingDestination.value.id, data);
    } else {
      return await travelStore.addDestination(data);
    }
  });

  if (success) {
    closeModal();
    await loadDestinations();
  }
};

const editDestination = (destination: Destination) => {
  editingDestination.value = destination;
  form.data.value = { ...destination };
  showEditModal.value = true;
};

const deleteDestination = async (id: number) => {
  if (confirm('Êtes-vous sûr de vouloir supprimer cette destination ?')) {
    try {
      await travelStore.deleteDestination(id);
      await loadDestinations();
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  }
};

const closeModal = () => {
  showCreateModal.value = false;
  showEditModal.value = false;
  editingDestination.value = null;
  form.reset();
};

// Utilitaires
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF'
  }).format(amount);
};

// Initialisation
onMounted(() => {
  loadDestinations();
});
</script>

<style scoped>
/* Styles spécifiques si nécessaire */
</style>
