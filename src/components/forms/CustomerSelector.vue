<template>
  <div class="space-y-4">
    <!-- Mode de sélection -->
    <div class="flex gap-4 mb-4">
      <label class="flex items-center">
        <input
          v-model="selectionMode"
          type="radio"
          value="existing"
          class="mr-2 text-blue-500"
        />
        <span class="text-gray-300">Client existant</span>
      </label>
      <label class="flex items-center">
        <input
          v-model="selectionMode"
          type="radio"
          value="new"
          class="mr-2 text-blue-500"
        />
        <span class="text-gray-300">Nouveau client</span>
      </label>
    </div>

    <!-- Sélection de client existant -->
    <div v-if="selectionMode === 'existing'" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Rechercher un client</label>
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Nom, téléphone ou email..."
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            @input="debouncedSearch"
          />
          <div class="absolute right-3 top-2.5">
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Liste des clients -->
      <div v-if="filteredCustomers.length > 0" class="max-h-48 overflow-y-auto border border-gray-600 rounded-md">
        <div
          v-for="customer in filteredCustomers"
          :key="customer.id"
          class="p-3 border-b border-gray-700 last:border-b-0 hover:bg-gray-700 cursor-pointer"
          :class="{ 'bg-blue-600': selectedCustomer?.id === customer.id }"
          @click="selectCustomer(customer)"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span class="text-white text-sm font-medium">{{ customer.name?.charAt(0) || '?' }}</span>
              </div>
              <div>
                <p class="font-medium text-white">{{ customer.full_name || customer.name }}</p>
                <p class="text-xs text-gray-400">{{ customer.phone || 'Téléphone non renseigné' }}</p>
              </div>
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
      <div v-else-if="searchQuery && !loading" class="text-center py-4 text-gray-400">
        <p>Aucun client trouvé pour "{{ searchQuery }}"</p>
        <button
          @click="selectionMode = 'new'"
          class="mt-2 text-blue-400 hover:text-blue-300 underline"
        >
          Créer un nouveau client
        </button>
      </div>

      <!-- Message si pas de recherche -->
      <div v-else-if="!searchQuery" class="text-center py-4 text-gray-400">
        <p>Tapez pour rechercher un client</p>
      </div>
    </div>

    <!-- Formulaire de nouveau client -->
    <div v-else class="space-y-4">
      <div class="bg-gray-800 rounded-lg p-4">
        <h3 class="text-lg font-medium text-white mb-4">Informations du nouveau client</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Nom *</label>
            <input
              v-model="newCustomer.name"
              type="text"
              required
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              :class="{ 'border-red-500': !newCustomer.name.trim() }"
              placeholder="Nom de famille"
            />
            <p v-if="!newCustomer.name.trim()" class="mt-1 text-sm text-red-400">Le nom est requis</p>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Prénom</label>
            <input
              v-model="newCustomer.first_name"
              type="text"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Prénom"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Téléphone</label>
            <input
              v-model="newCustomer.phone"
              type="tel"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+237 123 456 789"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Type de pièce d'identité</label>
            <select
              v-model="newCustomer.nic_type"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="None">Aucune</option>
              <option value="NIC">Carte d'identité</option>
              <option value="Recipe">Reçu</option>
              <option value="Passeport">Passeport</option>
            </select>
          </div>
        </div>

        <div v-if="newCustomer.nic_type && newCustomer.nic_type !== 'None'" class="mt-4">
          <label class="block text-sm font-medium text-gray-300 mb-2">Numéro de pièce d'identité</label>
          <input
            v-model="newCustomer.nic_number"
            type="text"
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Numéro de la pièce"
          />
        </div>
      </div>
    </div>

    <!-- Client sélectionné -->
    <div v-if="selectedCustomer || (selectionMode === 'new' && isNewCustomerValid)" class="bg-green-900/20 border border-green-500 rounded-lg p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <p class="font-medium text-white">
              {{ selectionMode === 'new' ? `${newCustomer.first_name || ''} ${newCustomer.name}`.trim() : selectedCustomer?.full_name || selectedCustomer?.name }}
            </p>
            <p class="text-sm text-gray-300">
              {{ selectionMode === 'new' ? newCustomer.phone : selectedCustomer?.phone }}
            </p>
          </div>
        </div>
        <span class="text-green-400 text-sm font-medium">
          {{ selectionMode === 'new' ? 'Nouveau client' : 'Client existant' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { customerService } from '@/services';
import type { Customer } from '@/types';

interface Props {
  initialCustomer?: Customer | null;
}

interface Emits {
  (e: 'customer-selected', customer: Customer | null): void;
  (e: 'new-customer-created', customer: Customer): void;
}

const props = withDefaults(defineProps<Props>(), {
  initialCustomer: null
});

const emit = defineEmits<Emits>();

// État du composant
const selectionMode = ref<'existing' | 'new'>('existing');
const searchQuery = ref('');
const customers = ref<Customer[]>([]);
const selectedCustomer = ref<Customer | null>(null);
const loading = ref(false);
const searchTimeout = ref<NodeJS.Timeout | null>(null);

// Nouveau client
const newCustomer = ref({
  name: '',
  first_name: '',
  phone: '',
  nic_type: 'None' as 'None' | 'NIC' | 'Recipe' | 'Passeport',
  nic_number: ''
});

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

// Validation du nouveau client
const isNewCustomerValid = computed(() => {
  const hasName = newCustomer.value.name.trim();
  
  console.log('🔍 Validation détaillée:', {
    hasName,
    phone: newCustomer.value.phone,
    nicType: newCustomer.value.nic_type,
    nicNumber: newCustomer.value.nic_number,
    isValid: hasName
  });
  
  return hasName;
});

// Charger les clients avec recherche
const loadCustomers = async () => {
  // Ne charger que si une recherche est en cours
  if (!searchQuery.value.trim()) {
    customers.value = [];
    return;
  }
  
  try {
    loading.value = true;
    const response = await customerService.getCustomers({
      search: searchQuery.value
    });
    customers.value = response.data || [];
  } catch (error) {
    console.error('Erreur lors du chargement des clients:', error);
    customers.value = [];
  } finally {
    loading.value = false;
  }
};

// Recherche avec debounce
const debouncedSearch = () => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value);
  }
  
  searchTimeout.value = setTimeout(async () => {
    await loadCustomers();
  }, 300);
};

// Sélectionner un client
const selectCustomer = (customer: Customer) => {
  selectedCustomer.value = customer;
  emit('customer-selected', customer);
};

// Créer un nouveau client
const createNewCustomer = async () => {
  console.log('🔍 Validation nouveau client:', {
    isNewCustomerValid: isNewCustomerValid.value,
    newCustomerData: newCustomer.value
  });
  
  if (!isNewCustomerValid.value) {
    console.error('❌ Nouveau client non valide');
    return null;
  }
  
  try {
    const customerData = {
      name: newCustomer.value.name.trim(),
      first_name: newCustomer.value.first_name?.trim() || undefined,
      phone: newCustomer.value.phone.trim(),
      nic_type: newCustomer.value.nic_type,
      nic_number: newCustomer.value.nic_number?.trim() || undefined
    };
    
    console.log('📤 Données envoyées pour création client:', customerData);
    
    const createdCustomer = await customerService.createCustomer(customerData);
    
    console.log('✅ Client créé avec succès:', createdCustomer);
    
    emit('new-customer-created', createdCustomer);
    return createdCustomer;
  } catch (error) {
    console.error('❌ Erreur lors de la création du client:', error);
    throw error;
  }
};

// Initialiser (ne plus charger automatiquement les clients)
// onMounted(() => {
//   loadCustomers();
// });

// Initialiser avec un client existant
watch(() => props.initialCustomer, (customer) => {
  if (customer) {
    selectedCustomer.value = customer;
    selectionMode.value = 'existing';
  }
}, { immediate: true });

// Émettre les changements
watch([selectedCustomer, selectionMode], () => {
  if (selectionMode.value === 'existing') {
    emit('customer-selected', selectedCustomer.value);
  }
});

// Exposer les méthodes
defineExpose({
  createNewCustomer,
  getSelectedCustomer: () => selectionMode.value === 'new' ? null : selectedCustomer.value,
  getNewCustomerData: () => selectionMode.value === 'new' ? newCustomer.value : null,
  isNewCustomerValid: () => isNewCustomerValid.value
});
</script>
