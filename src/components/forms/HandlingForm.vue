<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- Sélection du voyage -->
    <div class="bg-gray-800 p-4 rounded-lg">
      <h3 class="text-lg font-medium text-white mb-3">Sélection du voyage</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            Voyage
            <span class="text-xs text-gray-400">(optionnel)</span>
            <span v-if="operation" class="text-xs text-orange-400">(modification possible)</span>
          </label>
          <select
            v-model="formData.travel_id"
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Sélectionner un voyage</option>
            <option v-for="travel in availableTravels" :key="travel.id" :value="travel.id">
              #{{ travel.number }} - {{ travel.destination?.city }} - {{ formatTravelDate(travel.departure_at) }}
            </option>
          </select>

          <!-- Message d'aide si voyage requis mais non sélectionné -->
          <div v-if="!operation && (!formData.travel_id || formData.travel_id === 0)"
               class="mt-1 p-2 bg-orange-900/30 border border-orange-600 rounded-md">
            <p class="text-orange-300 text-sm">
              ℹ️ Vous pouvez créer une opération sans voyage, ou en sélectionner un.
            </p>
          </div>

          <p v-if="operation" class="text-xs text-gray-400 mt-1">
            ⚠️ Changer de voyage peut affecter les réservations liées
          </p>
        </div>
      </div>
    </div>

    <!-- Type de manutention -->
    <div class="bg-gray-800 p-4 rounded-lg">
      <h3 class="text-lg font-medium text-white mb-3">Type de manutention</h3>
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Type *</label>
        <select
          v-model="formData.type"
          required
          class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="ACC">Accompagné (ACC) - Colis avec réservation existante</option>
          <option value="NAC">Non Accompagné (NAC) - Colis sans réservation</option>
        </select>

        <!-- Message d'aide si type non sélectionné -->
        <div v-if="!formData.type"
             class="mt-1 p-2 bg-red-900/30 border border-red-600 rounded-md">
          <p class="text-red-300 text-sm">
            ⚠️ Veuillez sélectionner un type de manutention.
          </p>
        </div>
        <p class="text-xs text-gray-400 mt-1">
          ACC : Pour les passagers ayant une réservation<br>
          NAC : Pour créer une nouvelle opération de manutention
        </p>
      </div>
    </div>

    <!-- Colis et contenu -->
    <div class="bg-gray-800 p-4 rounded-lg">
      <h3 class="text-lg font-medium text-white mb-3">Colis et contenu</h3>
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Colis *</label>
          <div class="space-y-2">
            <div
              v-for="(pkg, index) in packagesList"
              :key="index"
              class="flex gap-2 items-center"
            >
              <input
                v-model="pkg.designation"
                type="text"
                placeholder="Désignation (ex: Sac, Boîte, Enveloppe)"
                class="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                v-model.number="pkg.quantity"
                type="number"
                min="1"
                placeholder="Qté"
                class="w-20 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                @click="removePackage(index)"
                class="px-2 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                :disabled="packagesList.length === 1"
              >
                ×
              </button>
            </div>
          </div>
          <button
            type="button"
            @click="addPackage"
            class="mt-2 px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
          >
            + Ajouter un colis
          </button>

          <!-- Message d'aide si aucun colis valide -->
          <div v-if="!packagesList.some(pkg => pkg.designation.trim() && pkg.quantity > 0)"
               class="mt-2 p-2 bg-yellow-900/30 border border-yellow-600 rounded-md">
            <p class="text-yellow-300 text-sm">
              ⚠️ Veuillez définir au moins un colis avec une désignation et une quantité valide.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Clients (Expéditeur/Destinataire) -->
    <div class="bg-gray-800 p-4 rounded-lg">
      <h3 class="text-lg font-medium text-white mb-3">Clients</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Expéditeur (uniquement pour NAC) -->
        <div v-if="formData.type === 'NAC'">
          <h4 class="text-md font-medium text-gray-300 mb-3">Expéditeur</h4>

          <!-- Sélecteur avec recherche et création -->
          <div class="relative">
            <label class="block text-sm font-medium text-gray-400 mb-1">Rechercher ou créer un client</label>
            <input
              v-model="senderSearchQuery"
              @input="debouncedSenderSearch"
              @focus="showSenderDropdown = true"
              @blur="hideSenderDropdown"
              type="text"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Rechercher par nom ou téléphone..."
            />

            <!-- Dropdown des résultats -->
            <div
              v-if="showSenderDropdown && (filteredSenderCustomers.length > 0 || senderSearchQuery.trim())"
              class="absolute z-10 w-full mt-1 bg-gray-700 border border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto"
            >
              <!-- Résultats de recherche -->
              <div
                v-for="customer in filteredSenderCustomers"
                :key="customer.id"
                @mousedown="selectSenderCustomer(customer)"
                class="px-3 py-2 hover:bg-gray-600 cursor-pointer border-b border-gray-600 last:border-b-0"
              >
                <div class="font-medium">{{ customer.full_name || customer.name }}</div>
                <div class="text-sm text-gray-400">{{ customer.phone }}</div>
              </div>

              <!-- Option de création -->
              <div
                v-if="senderSearchQuery.trim() && !filteredSenderCustomers.some(c => c.full_name === senderSearchQuery || c.name === senderSearchQuery)"
                @mousedown="createNewSender"
                class="px-3 py-2 hover:bg-green-600 cursor-pointer border-t border-gray-600 bg-green-700"
              >
                <div class="flex items-center">
                  <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
                  </svg>
                  Créer "{{ senderSearchQuery }}"
                </div>
              </div>
            </div>
          </div>

          <!-- Client sélectionné -->
          <div v-if="selectedSenderCustomer" class="mt-3 p-3 bg-blue-900/30 border border-blue-600 rounded-lg">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium text-blue-300">{{ selectedSenderCustomer.full_name || selectedSenderCustomer.name }}</div>
                <div class="text-sm text-blue-400">{{ selectedSenderCustomer.phone }}</div>
              </div>
              <button
                @click="clearSender"
                class="text-blue-400 hover:text-blue-300"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Message d'aide si expéditeur non défini (uniquement pour NAC) -->
          <div v-else-if="formData.type === 'NAC' && (!formData.sender?.name?.trim() || !formData.sender?.phone?.trim())"
               class="mt-3 p-2 bg-red-900/30 border border-red-600 rounded-md">
            <p class="text-red-300 text-sm">
              ⚠️ Veuillez définir un expéditeur avec nom et téléphone.
            </p>
          </div>
          
          <!-- Message d'information pour ACC -->
          <div v-if="formData.type === 'ACC'" class="mt-3 p-2 bg-blue-900/30 border border-blue-600 rounded-md">
            <p class="text-blue-300 text-sm">
              ℹ️ Pour les colis accompagnés, l'expéditeur est automatiquement le client voyageur de la réservation.
            </p>
          </div>

          <!-- Informations du nouveau client (si création) -->
          <div v-if="isCreatingSender" class="mt-3 space-y-3">
            <div class="text-sm text-green-400 mb-2">Création d'un nouveau client</div>
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-1">Nom *</label>
              <input
                v-model="formData.sender.name"
                type="text"
                required
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Nom du client"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-1">Prénom</label>
              <input
                v-model="formData.sender.first_name"
                type="text"
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Prénom du client"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-1">Téléphone *</label>
              <input
                v-model="formData.sender.phone"
                type="tel"
                required
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Numéro de téléphone"
              />
            </div>
          </div>
        </div>

        <!-- Destinataire -->
        <div>
          <h4 class="text-md font-medium text-gray-300 mb-3">Destinataire</h4>

          <!-- Sélecteur avec recherche et création -->
          <div class="relative">
            <label class="block text-sm font-medium text-gray-400 mb-1">Rechercher ou créer un client</label>
            <input
              v-model="receiverSearchQuery"
              @input="debouncedReceiverSearch"
              @focus="showReceiverDropdown = true"
              @blur="hideReceiverDropdown"
              type="text"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Rechercher par nom ou téléphone..."
            />

            <!-- Dropdown des résultats -->
            <div
              v-if="showReceiverDropdown && (filteredReceiverCustomers.length > 0 || receiverSearchQuery.trim())"
              class="absolute z-10 w-full mt-1 bg-gray-700 border border-gray-600 rounded-md shadow-lg max-h-48 overflow-y-auto"
            >
              <!-- Résultats de recherche -->
              <div
                v-for="customer in filteredReceiverCustomers"
                :key="customer.id"
                @mousedown="selectReceiverCustomer(customer)"
                class="px-3 py-2 hover:bg-gray-600 cursor-pointer border-b border-gray-600 last:border-b-0"
              >
                <div class="font-medium">{{ customer.full_name || customer.name }}</div>
                <div class="text-sm text-gray-400">{{ customer.phone }}</div>
              </div>

              <!-- Option de création -->
              <div
                v-if="receiverSearchQuery.trim() && !filteredReceiverCustomers.some(c => c.full_name === receiverSearchQuery || c.name === receiverSearchQuery)"
                @mousedown="createNewReceiver"
                class="px-3 py-2 hover:bg-green-600 cursor-pointer border-t border-gray-600 bg-green-700"
              >
                <div class="flex items-center">
                  <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
                  </svg>
                  Créer "{{ receiverSearchQuery }}"
                </div>
              </div>
            </div>
          </div>

          <!-- Client sélectionné -->
          <div v-if="selectedReceiverCustomer" class="mt-3 p-3 bg-blue-900/30 border border-blue-600 rounded-lg">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium text-blue-300">{{ selectedReceiverCustomer.full_name || selectedReceiverCustomer.name }}</div>
                <div class="text-sm text-blue-400">{{ selectedReceiverCustomer.phone }}</div>
              </div>
              <button
                @click="clearReceiver"
                class="text-blue-400 hover:text-blue-300"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Message d'aide si destinataire non défini -->
          <div v-else-if="!formData.receiver?.name?.trim() || !formData.receiver?.phone?.trim()"
               class="mt-3 p-2 bg-red-900/30 border border-red-600 rounded-md">
            <p class="text-red-300 text-sm">
              ⚠️ Veuillez définir un destinataire avec nom et téléphone.
            </p>
          </div>

          <!-- Informations du nouveau client (si création) -->
          <div v-if="isCreatingReceiver" class="mt-3 space-y-3">
            <div class="text-sm text-green-400 mb-2">Création d'un nouveau client</div>
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-1">Nom *</label>
              <input
                v-model="formData.receiver.name"
                type="text"
                required
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Nom du client"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-1">Prénom</label>
              <input
                v-model="formData.receiver.first_name"
                type="text"
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Prénom du client"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-1">Téléphone *</label>
              <input
                v-model="formData.receiver.phone"
                type="tel"
                required
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Numéro de téléphone"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Montant et gestionnaire -->
    <div class="bg-gray-800 p-4 rounded-lg">
      <h3 class="text-lg font-medium text-white mb-3">Informations financières</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Montant (FCFA) *</label>
          <input
            v-model.number="formData.amount"
            type="number"
            min="0"
            step="100"
            required
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="1500"
          />

          <!-- Message d'aide si montant invalide -->
          <div v-if="formData.amount <= 0"
               class="mt-1 p-2 bg-red-900/30 border border-red-600 rounded-md">
            <p class="text-red-300 text-sm">
              ⚠️ Veuillez saisir un montant valide supérieur à 0.
            </p>
          </div>
        </div>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { travelService } from '@/services/travelService';
import { customerService } from '@/services/customerService';
import type { Handling, HandlingCreateData, Travel, HandlingPackage, Customer } from '@/types';

interface Props {
  operation?: Handling;
  travelId?: number;
}

interface Emits {
  (e: 'submit', data: HandlingCreateData): void;
  (e: 'cancel'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const authStore = useAuthStore();

// État du formulaire
const availableTravels = ref<Travel[]>([]);
const availableCustomers = ref<Customer[]>([]);
const packagesList = ref<HandlingPackage[]>([{ designation: '', quantity: 1 }]);

// Recherche et sélection de clients
const senderSearchQuery = ref('');
const receiverSearchQuery = ref('');
const showSenderDropdown = ref(false);
const showReceiverDropdown = ref(false);
const selectedSenderCustomer = ref<Customer | null>(null);
const selectedReceiverCustomer = ref<Customer | null>(null);
const isCreatingSender = ref(false);
const isCreatingReceiver = ref(false);

// Timers pour la recherche debounced
let senderSearchTimeout: NodeJS.Timeout;
let receiverSearchTimeout: NodeJS.Timeout;

const formData = ref<HandlingCreateData>({
  travel_id: props.travelId || undefined,
  packages: '',
  amount: 0,
  type: 'ACC',
  sender_id: undefined,
  receiver_id: undefined,
  handler_id: authStore.user?.id || 0,
  sender: {
    name: '',
    first_name: '',
    phone: ''
  },
  receiver: {
    name: '',
    first_name: '',
    phone: ''
  }
});

// Watcher pour réinitialiser l'expéditeur quand on change de type
watch(() => formData.value.type, (newType) => {
  if (newType === 'ACC') {
    // Pour ACC, on efface les données expéditeur
    clearSender();
  }
});

// Charger les voyages disponibles (pour la création)
const loadAvailableTravels = async () => {
  try {
    // Charger les voyages récents (derniers 100) pour éviter de charger tous les 9874 voyages
    const response = await travelService.getTravels({ per_page: 100 });
    availableTravels.value = response.data || [];
    console.log('Voyages chargés:', availableTravels.value.length);
  } catch (error) {
    console.error('Erreur lors du chargement des voyages:', error);
  }
};

// Charger les clients disponibles, éventuellement en fournissant une recherche
const loadAvailableCustomers = async (search: string = '') => {
  try {
    const filters: any = {};
    if (search.trim()) {
      filters.search = search.trim();
      // per_page will be géré par le service (500 si recherche)
    }
    const response = await customerService.getCustomers(filters);
    availableCustomers.value = response.data || [];
  } catch (error) {
    console.error('Erreur lors du chargement des clients:', error);
    availableCustomers.value = [];
  }
};

// Gestion des colis
const addPackage = () => {
  packagesList.value.push({ designation: '', quantity: 1 });
};

const removePackage = (index: number) => {
  if (packagesList.value.length > 1) {
    packagesList.value.splice(index, 1);
  }
};

// Computed pour les clients filtrés
const filteredSenderCustomers = computed(() => {
  if (!senderSearchQuery.value.trim()) {
    // montrer quelques clients récents pour aider à la saisie
    return availableCustomers.value.slice(0, 10);
  }
  // si une recherche est en cours, les résultats viennent déjà du backend
  return availableCustomers.value;
});

const filteredReceiverCustomers = computed(() => {
  if (!receiverSearchQuery.value.trim()) {
    return availableCustomers.value.slice(0, 10);
  }
  return availableCustomers.value;
});

// Gestion de la recherche debounced
const debouncedSenderSearch = () => {
  clearTimeout(senderSearchTimeout);
  senderSearchTimeout = setTimeout(async () => {
    // interroger l'API pour la recherche
    await loadAvailableCustomers(senderSearchQuery.value);
    showSenderDropdown.value = true;
  }, 300);
};

const debouncedReceiverSearch = () => {
  clearTimeout(receiverSearchTimeout);
  receiverSearchTimeout = setTimeout(async () => {
    await loadAvailableCustomers(receiverSearchQuery.value);
    showReceiverDropdown.value = true;
  }, 300);
};

// Gestion des dropdowns
const hideSenderDropdown = () => {
  setTimeout(() => {
    showSenderDropdown.value = false;
  }, 200);
};

const hideReceiverDropdown = () => {
  setTimeout(() => {
    showReceiverDropdown.value = false;
  }, 200);
};

// Sélection d'un client existant
const selectSenderCustomer = (customer: Customer) => {
  selectedSenderCustomer.value = customer;
  senderSearchQuery.value = customer.full_name || customer.name;
  showSenderDropdown.value = false;
  isCreatingSender.value = false;

  // Mettre à jour formData
  formData.value.sender_id = customer.id;
  formData.value.sender = {
    name: customer.name,
    first_name: customer.first_name || '',
    phone: customer.phone || ''
  };
};

const selectReceiverCustomer = (customer: Customer) => {
  selectedReceiverCustomer.value = customer;
  receiverSearchQuery.value = customer.full_name || customer.name;
  showReceiverDropdown.value = false;
  isCreatingReceiver.value = false;

  // Mettre à jour formData
  formData.value.receiver_id = customer.id;
  formData.value.receiver = {
    name: customer.name,
    first_name: customer.first_name || '',
    phone: customer.phone || ''
  };
};

// Création d'un nouveau client
const createNewSender = () => {
  selectedSenderCustomer.value = null;
  showSenderDropdown.value = false;
  isCreatingSender.value = true;

  // Pré-remplir avec la recherche
  formData.value.sender_id = undefined;
  formData.value.sender = {
    name: senderSearchQuery.value,
    first_name: '',
    phone: ''
  };
};

const createNewReceiver = () => {
  selectedReceiverCustomer.value = null;
  showReceiverDropdown.value = false;
  isCreatingReceiver.value = true;

  // Pré-remplir avec la recherche
  formData.value.receiver_id = undefined;
  formData.value.receiver = {
    name: receiverSearchQuery.value,
    first_name: '',
    phone: ''
  };
};

// Effacement des sélections
const clearSender = () => {
  selectedSenderCustomer.value = null;
  senderSearchQuery.value = '';
  isCreatingSender.value = false;
  formData.value.sender_id = undefined;
  formData.value.sender = { name: '', first_name: '', phone: '' };
};

const clearReceiver = () => {
  selectedReceiverCustomer.value = null;
  receiverSearchQuery.value = '';
  isCreatingReceiver.value = false;
  formData.value.receiver_id = undefined;
  formData.value.receiver = { name: '', first_name: '', phone: '' };
};

// Générer le JSON des packages
const generatePackagesJson = (): string => {
  const validPackages = packagesList.value.filter(pkg =>
    pkg.designation.trim() && pkg.quantity > 0
  );

  console.log('📦 [PACKAGES] Génération JSON:', {
    totalPackages: packagesList.value.length,
    validPackages: validPackages.length,
    validPackagesList: validPackages
  });

  if (validPackages.length === 0) {
    console.warn('⚠️ [PACKAGES] Aucun colis valide trouvé!');
    return '';
  }

  const result = JSON.stringify({
    items: validPackages,
    count: validPackages.reduce((sum, pkg) => sum + pkg.quantity, 0)
  });

  console.log('📦 [PACKAGES] JSON généré:', result);
  return result;
};

// Validation du formulaire
const isFormValid = computed(() => {
  const data = formData.value;

  // Vérifications de base - le voyage est maintenant optionnel
  const hasValidTravel = true; // Toujours valide car le voyage est optionnel
  const hasValidAmount = data.amount > 0;
  const hasValidType = data.type && data.type.trim() !== '';
  // Pour ACC, l'expéditeur n'est pas requis (c'est le client de la réservation)
  // Pour NAC, l'expéditeur est requis
  const hasValidSender = data.type === 'ACC' ? true : (data.sender?.name?.trim() && data.sender?.phone?.trim());
  const hasValidReceiver = data.receiver?.name?.trim() && data.receiver?.phone?.trim();
  const hasValidPackages = packagesList.value.some(pkg => pkg.designation.trim() && pkg.quantity > 0);

  // Debug logs pour diagnostiquer
  console.log('🔍 [VALIDATION] Détails validation:', {
    hasValidTravel: 'TOUJOURS_VALIDE(voyage_optionnel)',
    hasValidAmount,
    hasValidType,
    hasValidSender,
    hasValidReceiver,
    hasValidPackages,
    type: data.type,
    travel_id: data.travel_id,
    packagesCount: packagesList.value.length,
    packagesList: packagesList.value
  });

  return hasValidTravel && hasValidAmount && hasValidType && hasValidSender && hasValidReceiver && hasValidPackages;
});

// Initialiser le formulaire avec les données de l'opération (en mode édition)
watch(() => props.operation, (newOperation) => {
  if (newOperation) {
    // Mode édition
    formData.value = {
      travel_id: newOperation.travel_id,
      packages: newOperation.packages,
      amount: newOperation.amount,
      type: newOperation.type,
      sender_id: newOperation.sender_id,
      receiver_id: newOperation.receiver_id,
      handler_id: newOperation.handler_id,
      sender: newOperation.sender ? {
        name: newOperation.sender.name,
        first_name: newOperation.sender.first_name || '',
        phone: newOperation.sender.phone || ''
      } : { name: '', first_name: '', phone: '' },
      receiver: newOperation.receiver ? {
        name: newOperation.receiver.name,
        first_name: newOperation.receiver.first_name || '',
        phone: newOperation.receiver.phone || ''
      } : { name: '', first_name: '', phone: '' }
    };

    // Initialiser la recherche et sélection de clients
    if (newOperation.sender) {
      selectedSenderCustomer.value = newOperation.sender;
      senderSearchQuery.value = newOperation.sender.full_name || newOperation.sender.name;
      isCreatingSender.value = false;
    }

    if (newOperation.receiver) {
      selectedReceiverCustomer.value = newOperation.receiver;
      receiverSearchQuery.value = newOperation.receiver.full_name || newOperation.receiver.name;
      isCreatingReceiver.value = false;
    }

    // Charger les packages depuis le JSON
    try {
      const parsedPackages = JSON.parse(newOperation.packages);
      packagesList.value = parsedPackages.items || [{ designation: '', quantity: 1 }];
    } catch {
      packagesList.value = [{ designation: '', quantity: 1 }];
    }
  } else {
    // Mode création
    formData.value = {
      travel_id: props.travelId || 0,
      packages: '',
      amount: 0,
      type: 'ACC',
      sender_id: undefined,
      receiver_id: undefined,
      handler_id: authStore.user?.id || 0,
      sender: { name: '', first_name: '', phone: '' },
      receiver: { name: '', first_name: '', phone: '' }
    };
    packagesList.value = [{ designation: '', quantity: 1 }];

    // Reset des états de recherche
    senderSearchQuery.value = '';
    receiverSearchQuery.value = '';
    selectedSenderCustomer.value = null;
    selectedReceiverCustomer.value = null;
    isCreatingSender.value = false;
    isCreatingReceiver.value = false;
  }
}, { immediate: true });

// Soumission du formulaire
const handleSubmit = () => {
  console.log('🔄 [FORM] Soumission du formulaire démarrée');

  // Forcer la réévaluation de la validation pour les logs de debug
  const validationResult = isFormValid.value;
  console.log('🔍 [FORM] Formulaire valide:', validationResult);
  console.log('📋 [FORM] Données du formulaire:', formData.value);

  // Générer et vérifier les packages
  const packagesJson = generatePackagesJson();
  console.log('📦 [FORM] Packages générés:', packagesJson);
  console.log('📦 [FORM] Packages parsés:', JSON.parse(packagesJson || 'null'));

  if (!validationResult) {
    console.warn('⚠️ [FORM] Formulaire invalide, annulation de la soumission');
    console.warn('⚠️ [FORM] Vérifiez que tous les champs requis sont remplis et qu\'au moins un colis est défini');
    return;
  }

  const submitData: HandlingCreateData = {
    ...formData.value,
    packages: generatePackagesJson()
  };

  // Pour les colis accompagnés (ACC), ne pas envoyer les données expéditeur
  // car l'expéditeur sera automatiquement le client de la réservation
  if (submitData.type === 'ACC') {
    delete submitData.sender;
    delete submitData.sender_id;
  }

  // Ajouter un flag pour indiquer si c'est sans voyage
  submitData.withoutTravel = !submitData.travel_id;

  // Ne pas envoyer travel_id si c'est une création sans voyage
  if (submitData.withoutTravel) {
    delete submitData.travel_id;
  }

  console.log('📦 [FORM] Données à soumettre:', submitData);
  console.log('📦 [FORM] Mode:', submitData.withoutTravel ? 'Sans voyage' : 'Avec voyage');

  emit('submit', submitData);
};

// Exposer la méthode handleSubmit pour l'appel externe
defineExpose({
  handleSubmit
});

// Charger les données au montage
onMounted(() => {
  // charger la liste initiale sans filtre pour avoir quelques suggestions
  loadAvailableCustomers();
  loadAvailableTravels();
});

// Formater la date de départ du voyage
const formatTravelDate = (dateString: string | undefined): string => {
  if (!dateString) return 'Date non définie';
  
  try {
    const date = new Date(dateString);
    
    // Vérifier que la date est valide
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }
    
    // Formater en français : "25/12/2024 à 14:30"
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${day}/${month}/${year} à ${hours}:${minutes}`;
  } catch (error) {
    console.error('Erreur lors du formatage de la date:', error);
    return 'Date invalide';
  }
};

// Nettoyer les timers au démontage
onUnmounted(() => {
  if (senderSearchTimeout) {
    clearTimeout(senderSearchTimeout);
  }
  if (receiverSearchTimeout) {
    clearTimeout(receiverSearchTimeout);
  }
});
</script>

