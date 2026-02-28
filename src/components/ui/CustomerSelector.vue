<template>
  <div class="space-y-4">
    <!-- Mode de sélection -->
    <div class="flex space-x-4">
      <button
        type="button"
        @click="selectionMode = 'existing'"
        :class="[
          'px-3 py-2 text-sm font-medium rounded-md transition-colors',
          selectionMode === 'existing'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
        ]"
      >
        Client existant
      </button>
      <button
        type="button"
        @click="selectionMode = 'new'"
        :class="[
          'px-3 py-2 text-sm font-medium rounded-md transition-colors',
          selectionMode === 'new'
            ? 'bg-green-600 text-white'
            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
        ]"
      >
        Nouveau client
      </button>
    </div>

    <!-- Sélection de client existant -->
    <div v-if="selectionMode === 'existing'" class="space-y-3">
      <!-- Recherche de client -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Rechercher un client</label>
        <input
          v-model="searchQuery"
          type="text"
          class="input w-full"
          placeholder="Nom, téléphone ou email du client..."
          @input="debouncedSearch"
        />
      </div>

      <!-- Liste des clients -->
      <div v-if="filteredCustomers.length > 0" class="max-h-60 overflow-y-auto border border-gray-600 rounded-md">
        <div
          v-for="customer in filteredCustomers"
          :key="customer.id"
          @click="selectCustomer(customer)"
          :class="[
            'p-3 cursor-pointer hover:bg-gray-700 transition-colors border-b border-gray-600 last:border-b-0',
            selectedCustomer?.id === customer.id ? 'bg-blue-900/50' : ''
          ]"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="font-medium text-white">{{ customer.name }}</p>
              <p class="text-sm text-gray-400">{{ customer.phone || 'Téléphone non renseigné' }}</p>
              <p v-if="customer.email" class="text-sm text-gray-400">{{ customer.email }}</p>
            </div>
            <div v-if="selectedCustomer?.id === customer.id" class="text-blue-400">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Message si aucun client trouvé -->
      <div v-else-if="searchQuery && !loadingCustomers" class="text-center py-4 text-gray-400">
        <p>Aucun client trouvé pour "{{ searchQuery }}"</p>
      </div>

      <!-- Message si pas de recherche -->
      <div v-else-if="!searchQuery && !loadingCustomers" class="text-center py-4 text-gray-400">
        <p>Tapez pour rechercher un client</p>
      </div>

      <!-- Indicateur de chargement -->
      <div v-if="loadingCustomers" class="text-center py-4 text-gray-400">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
        <p class="mt-2">Recherche en cours...</p>
      </div>
    </div>

    <!-- Création d'un nouveau client -->
    <div v-else class="space-y-4">
      <div class="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 mb-4">
        <p class="text-sm text-blue-300">
          💡 <strong>Astuce:</strong> Les informations saisies dans la recherche sont automatiquement pré-remplies ci-dessous.
        </p>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Nom *</label>
          <input
            v-model="newCustomer.name"
            type="text"
            required
            class="input w-full"
            :class="{ 'border-red-500': newCustomerErrors.name }"
            placeholder="Ex: Dupont"
            @blur="validateNewCustomerField('name')"
          />
          <p v-if="newCustomerErrors.name" class="mt-1 text-sm text-red-400">{{ newCustomerErrors.name }}</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Prénom</label>
          <input
            v-model="newCustomer.first_name"
            type="text"
            class="input w-full"
            placeholder="Ex: Jean"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Téléphone</label>
          <input
            v-model="newCustomer.phone"
            type="tel"
            class="input w-full"
            placeholder="Ex: +237 123 456 789"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Email</label>
          <input
            v-model="newCustomer.email"
            type="email"
            class="input w-full"
            :class="{ 'border-red-500': newCustomerErrors.email }"
            placeholder="Ex: jean.dupont@email.com"
            @blur="validateNewCustomerField('email')"
          />
          <p v-if="newCustomerErrors.email" class="mt-1 text-sm text-red-400">{{ newCustomerErrors.email }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Type de pièce d'identité</label>
          <select
            v-model="newCustomer.nic_type"
            class="input w-full"
          >
            <option value="None">Aucun</option>
            <option value="NIC">CNI</option>
            <option value="Recipe">Récépissé</option>
            <option value="Passeport">Passeport</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Numéro de pièce d'identité</label>
          <input
            v-model="newCustomer.nic_number"
            type="text"
            class="input w-full"
            placeholder="Numéro de CNI/Passeport"
          />
        </div>
      </div>

      <!-- Aperçu du nouveau client -->
      <div v-if="isNewCustomerValid()" class="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
        <h4 class="text-sm font-medium text-green-400 mb-2">Nouveau client à créer:</h4>
        <div class="text-sm text-gray-300">
          <p><strong>Nom:</strong> {{ newCustomer.name }} <span v-if="newCustomer.first_name">{{ newCustomer.first_name }}</span></p>
          <p v-if="newCustomer.phone"><strong>Téléphone:</strong> {{ newCustomer.phone }}</p>
          <p v-if="newCustomer.email"><strong>Email:</strong> {{ newCustomer.email }}</p>
        </div>
      </div>
    </div>

    <!-- Client sélectionné -->
    <div v-if="selectedCustomer" class="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
      <div class="flex items-center justify-between">
        <div>
          <h4 class="text-sm font-medium text-blue-400 mb-1">Client sélectionné:</h4>
          <p class="font-medium text-white">{{ selectedCustomer.name }}</p>
          <p class="text-sm text-gray-400">{{ selectedCustomer.phone || 'Téléphone non renseigné' }}</p>
        </div>
        <button
          type="button"
          @click="clearSelection"
          class="text-red-400 hover:text-red-300 transition-colors"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { customerService } from '@/services/customerService';
import type { Customer } from '@/types';

interface Props {
  selectedCustomer?: Customer | null;
}

const props = withDefaults(defineProps<Props>(), {
  selectedCustomer: null
});

const emit = defineEmits<{
  customerSelected: [customer: Customer | null];
  newCustomer: [customerData: any];
}>();

// État local
const selectionMode = ref<'existing' | 'new'>('existing');
const searchQuery = ref('');
const customers = ref<Customer[]>([]);
const loadingCustomers = ref(false);
const selectedCustomer = ref<Customer | null>(pro00ps.selectedCustomer || null);
const searchTimeout = ref<NodeJS.Timeout | null>(null);

// Données du nouveau client
const newCustomer = ref({
  name: '',
  first_name: '',
  phone: '',
  email: '',
  nic_type: 'None',
  nic_number: ''
});

const newCustomerErrors = ref<Record<string, string>>({});

// Clients filtrés
const filteredCustomers = computed(() => {
  // N'afficher les clients que si une recherche est lancée
  if (!searchQuery.value.trim()) {
    return [];
  }
  
  // Les clients sont déjà filtrés par le backend, pas besoin de re-filtrer
  // On affiche tous les résultats retournés (jusqu'à 200)
  return customers.value;
});

// Recherche debounced
const debouncedSearch = () => {
  if (searchTimeout.value) clearTimeout(searchTimeout.value);
  searchTimeout.value = setTimeout(async () => {
    await loadCustomers();
    // Si aucun résultat et que la recherche contient des données, proposer de créer un nouveau client
    if (searchQuery.value.trim() && filteredCustomers.value.length === 0 && !loadingCustomers.value) {
      // Pré-remplir le formulaire de nouveau client avec les données de recherche
      const searchParts = searchQuery.value.trim().split(/\s+/);
      if (searchParts.length > 0) {
        newCustomer.value.name = searchParts[0];
        if (searchParts.length > 1) {
          newCustomer.value.first_name = searchParts.slice(1).join(' ');
        }
      }
    }
  }, 300);
};

// Charger les clients avec recherche
const loadCustomers = async () => {
  // Ne charger que si une recherche est en cours
  if (!searchQuery.value.trim()) {
    customers.value = [];
    return;
  }
  
  try {
    loadingCustomers.value = true;
    const response = await customerService.getCustomers({
      search: searchQuery.value
    });
    customers.value = response.data;
  } catch (error) {
    console.error('Erreur lors du chargement des clients:', error);
    customers.value = [];
  } finally {
    loadingCustomers.value = false;
  }
};

// Sélectionner un client
const selectCustomer = (customer: Customer) => {
  selectedCustomer.value = customer;
  emit('customerSelected', customer);
};

// Effacer la sélection
const clearSelection = () => {
  selectedCustomer.value = null;
  emit('customerSelected', null);
};

// Validation du nouveau client
const validateNewCustomerField = (field: string) => {
  newCustomerErrors.value[field] = '';

  if (field === 'name') {
    if (!newCustomer.value.name || newCustomer.value.name.trim().length === 0) {
      newCustomerErrors.value.name = 'Le nom est obligatoire';
    } else if (newCustomer.value.name.length > 100) {
      newCustomerErrors.value.name = 'Le nom ne peut pas dépasser 100 caractères';
    }
  }

  if (field === 'phone') {
    // Téléphone optionnel, pas de validation
  }

  if (field === 'email') {
    if (newCustomer.value.email && !isValidEmail(newCustomer.value.email)) {
      newCustomerErrors.value.email = 'Format d\'email invalide';
    }
  }
};

// Vérifier si le nouveau client est valide
const isNewCustomerValid = (): boolean => {
  return !!(
    newCustomer.value.name?.trim() &&
    (!newCustomer.value.email || isValidEmail(newCustomer.value.email))
  );
};

// Valider un email
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Créer un nouveau client
const createNewCustomer = async (): Promise<Customer> => {
  if (!isNewCustomerValid()) {
    throw new Error('Les données du nouveau client ne sont pas valides');
  }

  try {
    const customerData = {
      name: newCustomer.value.name.trim(),
      first_name: newCustomer.value.first_name?.trim() || undefined,
      phone: newCustomer.value.phone?.trim() || undefined,
      email: newCustomer.value.email?.trim() || undefined,
      nic_type: newCustomer.value.nic_type || 'None',
      nic_number: newCustomer.value.nic_number?.trim() || undefined
    };

    const customer = await customerService.createCustomer(customerData);
    
    // Sélectionner automatiquement le nouveau client
    selectedCustomer.value = customer;
    emit('customerSelected', customer);
    
    // Revenir au mode sélection existant
    selectionMode.value = 'existing';
    
    // Réinitialiser le formulaire de nouveau client
    newCustomer.value = {
      name: '',
      first_name: '',
      phone: '',
      email: '',
      nic_type: 'None',
      nic_number: ''
    };
    
    return customer;
  } catch (error) {
    console.error('Erreur lors de la création du client:', error);
    throw error;
  }
};

// Réinitialiser la sélection
const resetSelection = () => {
  selectedCustomer.value = null;
  searchQuery.value = '';
  customers.value = [];
  newCustomer.value = {
    name: '',
    first_name: '',
    phone: '',
    email: '',
    nic_type: 'None',
    nic_number: ''
  };
  newCustomerErrors.value = {};
  selectionMode.value = 'existing';
};

// Fonctions exposées
const getNewCustomerData = () => newCustomer.value;
const getSelectedCustomer = () => selectedCustomer.value;

// Watchers
watch(() => props.selectedCustomer, (customer) => {
  selectedCustomer.value = customer;
}, { immediate: true });

watch(selectionMode, () => {
  if (selectionMode.value === 'existing' && customers.value.length === 0) {
    loadCustomers();
  }
});

// Chargement initial (désactivé - charger uniquement lors de la recherche)
// onMounted(() => {
//   if (selectionMode.value === 'existing') {
//     loadCustomers();
//   }
// });

defineExpose({
  isNewCustomerValid,
  createNewCustomer,
  getNewCustomerData,
  getSelectedCustomer,
  resetSelection
});
</script>






