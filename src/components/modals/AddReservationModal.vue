<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="handleBackdropClick">
    <div class="bg-gray-900 rounded-lg shadow-xl w-11/12 max-w-4xl h-5/6 flex flex-col" @click.stop>
      <!-- Header du modal -->
      <div class="bg-gray-800 px-6 py-4 rounded-t-lg border-b border-gray-700 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
            <TicketIcon class="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 class="text-xl font-bold text-white">Nouvelle Réservation</h2>
            <p class="text-sm text-gray-400">Voyage #{{ travelNumber }} - {{ destinationName }}</p>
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
      <div class="flex-1 overflow-y-auto">
        <div class="p-6">
          <!-- Onglets -->
          <div class="flex space-x-1 mb-6 bg-gray-800 p-1 rounded-lg">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="activeTab = tab.id"
              :class="[
                'flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md transition-colors',
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              ]"
            >
              <component :is="tab.icon" class="w-4 h-4" />
              <span>{{ tab.label }}</span>
            </button>
          </div>

          <!-- Onglet Client -->
          <div v-if="activeTab === 'customer'" class="space-y-6">
            <h3 class="text-lg font-semibold text-white mb-4">Informations Client</h3>
            
            <!-- Recherche de client existant -->
            <div class="bg-gray-800 rounded-lg p-4">
              <label class="block text-sm font-medium text-white mb-2">
                Rechercher un client existant
              </label>
              <div class="relative">
                <input
                  v-model="customerSearch"
                  type="text"
                  placeholder="Nom, prénom, téléphone ou NIC..."
                  class="w-full bg-gray-700 text-white px-4 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  @input="searchCustomers"
                />
                <div v-if="customerSearchLoading" class="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                </div>
              </div>
              
              <!-- Résultats de recherche -->
              <div v-if="searchResults.length > 0" class="mt-3 max-h-48 overflow-y-auto">
                <div
                  v-for="customer in searchResults"
                  :key="customer.id"
                  @click="selectCustomer(customer)"
                  class="p-3 bg-gray-700 rounded cursor-pointer hover:bg-gray-600 transition-colors mb-2"
                >
                  <div class="flex justify-between items-center">
                    <div>
                      <p class="text-white font-medium">{{ customer.full_name || customer.name }}</p>
                      <p class="text-gray-400 text-sm">{{ customer.phone || 'Pas de téléphone' }}</p>
                    </div>
                    <div class="text-right">
                      <p class="text-gray-400 text-sm">{{ customer.nic_type || 'Pas de NIC' }}</p>
                      <p class="text-gray-500 text-xs">{{ customer.nic_number || '' }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Séparateur -->
            <div class="flex items-center">
              <div class="flex-1 border-t border-gray-600"></div>
              <span class="px-4 text-gray-400 text-sm">OU</span>
              <div class="flex-1 border-t border-gray-600"></div>
            </div>

            <!-- Formulaire nouveau client -->
            <div class="bg-gray-800 rounded-lg p-4">
              <h4 class="text-md font-medium text-white mb-4">Créer un nouveau client</h4>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Nom -->
                <div>
                  <label class="block text-sm font-medium text-white mb-2">Nom *</label>
                  <input
                    v-model="newCustomer.name"
                    type="text"
                    required
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                    placeholder="Nom de famille"
                  />
                </div>

                <!-- Prénom -->
                <div>
                  <label class="block text-sm font-medium text-white mb-2">Prénom</label>
                  <input
                    v-model="newCustomer.first_name"
                    type="text"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                    placeholder="Prénom"
                  />
                </div>

                <!-- Téléphone -->
                <div>
                  <label class="block text-sm font-medium text-white mb-2">Téléphone</label>
                  <input
                    v-model="newCustomer.phone"
                    type="tel"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                    placeholder="123456789"
                  />
                </div>

                <!-- Type de NIC -->
                <div>
                  <label class="block text-sm font-medium text-white mb-2">Type de pièce d'identité</label>
                  <select
                    v-model="newCustomer.nic_type"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Sélectionner</option>
                    <option value="NIC">NIC</option>
                    <option value="Recipe">Recipe</option>
                    <option value="Passeport">Passeport</option>
                  </select>
                </div>

                <!-- Numéro NIC -->
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-white mb-2">Numéro de pièce d'identité</label>
                  <input
                    v-model="newCustomer.nic_number"
                    type="text"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                    placeholder="Numéro de la pièce d'identité"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Onglet Réservation -->
          <div v-else-if="activeTab === 'reservation'" class="space-y-6">
            <h3 class="text-lg font-semibold text-white mb-4">Détails de la Réservation</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Informations voyage -->
              <div class="bg-gray-800 rounded-lg p-4">
                <h4 class="text-md font-medium text-white mb-4 flex items-center">
                  <CalendarDaysIcon class="w-5 h-5 mr-2" />
                  Informations voyage
                </h4>
                
                <div class="space-y-3">
                  <div>
                    <label class="block text-sm font-medium text-gray-400">Destination</label>
                    <p class="text-white">{{ destinationName }}</p>
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-400">Véhicule</label>
                    <p class="text-white">{{ vehicleName }}</p>
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-400">Date et heure</label>
                    <p class="text-white">{{ formatDateTime(departureDate) }}</p>
                  </div>
                  
                  <div>
                    <label class="block text-sm font-medium text-gray-400">Places disponibles</label>
                    <p class="text-white">{{ availableSeats }} / {{ totalSeats }}</p>
                  </div>
                </div>
              </div>

              <!-- Configuration réservation -->
              <div class="bg-gray-800 rounded-lg p-4">
                <h4 class="text-md font-medium text-white mb-4">Configuration</h4>
                
                <div class="space-y-4">
                  <!-- Type de réservation -->
                  <div>
                    <label class="block text-sm font-medium text-white mb-2">Type de réservation *</label>
                    <select
                      v-model="reservationForm.type"
                      required
                      class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="">Sélectionner</option>
                      <option value="Normal">Normal</option>
                      <option value="Fidelity">Fidélité</option>
                      <option value="Bonus">Bonus</option>
                    </select>
                  </div>

                  <!-- Montant payé -->
                  <div>
                    <label class="block text-sm font-medium text-white mb-2">Montant payé (FCFA) *</label>
                    <input
                      v-model.number="reservationForm.remaining"
                      type="number"
                      required
                      min="0"
                      class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                      placeholder="0"
                    />
                  </div>

                  <!-- Statut de remboursement -->
                  <div>
                    <label class="block text-sm font-medium text-white mb-2">Statut de remboursement</label>
                    <select
                      v-model="reservationForm.refund_status"
                      class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="">Aucun</option>
                      <option value="pending">En attente</option>
                      <option value="approved">Approuvé</option>
                      <option value="rejected">Rejeté</option>
                      <option value="completed">Terminé</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Onglet Récapitulatif -->
          <div v-else-if="activeTab === 'summary'" class="space-y-6">
            <h3 class="text-lg font-semibold text-white mb-4">Récapitulatif</h3>
            
            <div class="bg-gray-800 rounded-lg p-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Client -->
                <div>
                  <h4 class="text-md font-medium text-white mb-3">Client</h4>
                  <div class="bg-gray-700 rounded p-3">
                    <p class="text-white font-medium">{{ selectedCustomer?.full_name || selectedCustomer?.name || 'Aucun client sélectionné' }}</p>
                    <p class="text-gray-400 text-sm">{{ selectedCustomer?.phone || 'Pas de téléphone' }}</p>
                    <p class="text-gray-400 text-sm">{{ selectedCustomer?.nic_type }}: {{ selectedCustomer?.nic_number || 'Non renseigné' }}</p>
                  </div>
                </div>

                <!-- Réservation -->
                <div>
                  <h4 class="text-md font-medium text-white mb-3">Réservation</h4>
                  <div class="bg-gray-700 rounded p-3">
                    <p class="text-white">Type: <span class="text-blue-400">{{ reservationForm.type || 'Non sélectionné' }}</span></p>
                    <p class="text-white">Montant: <span class="text-green-400">{{ formatCurrency(reservationForm.remaining || 0) }}</span></p>
                    <p class="text-white">Siège: <span class="text-yellow-400">Auto-assigné</span></p>
                    <p class="text-white">Numéro: <span class="text-purple-400">Auto-généré</span></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer avec actions -->
      <div class="bg-gray-800 px-6 py-4 border-t border-gray-700">
        <div class="flex justify-between">
          <div class="flex space-x-3">
            <BaseButton 
              v-if="activeTab !== 'customer'"
              @click="previousTab"
              variant="secondary"
              label="Précédent"
            />
          </div>
          
          <div class="flex space-x-3">
            <BaseButton 
              @click="$emit('close')"
              variant="secondary"
              label="Annuler"
            />
            <BaseButton 
              v-if="activeTab !== 'summary'"
              @click="nextTab"
              variant="primary"
              :disabled="!canProceed"
              :label="activeTab === 'reservation' ? 'Récapitulatif' : 'Suivant'"
            />
            <BaseButton 
              v-else
              @click="createReservation"
              variant="success"
              :disabled="!canCreateReservation"
              :loading="creating"
              label="Créer la réservation"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { 
  TicketIcon,
  XMarkIcon, 
  CalendarDaysIcon,
  UserIcon
} from '@heroicons/vue/24/outline';
import BaseButton from '@/components/ui/BaseButton.vue';
import type { Customer, User, Travel } from '@/types';
import customerService from '@/services/customerService';
import reservationService from '@/services/reservationService';

interface Props {
  isOpen: boolean;
  travel: Travel | null;
  currentUser: User | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  close: [];
  created: [reservation: any];
}>();

// État du modal
const activeTab = ref('customer');
const creating = ref(false);

// Onglets
const tabs = [
  { id: 'customer', label: 'Client', icon: UserIcon },
  { id: 'reservation', label: 'Réservation', icon: TicketIcon },
  { id: 'summary', label: 'Récapitulatif', icon: CalendarDaysIcon }
];

// Recherche de clients
const customerSearch = ref('');
const searchResults = ref<Customer[]>([]);
const customerSearchLoading = ref(false);
const selectedCustomer = ref<Customer | null>(null);

// Nouveau client
const newCustomer = ref<CustomerCreateData>({
  name: '',
  first_name: '',
  phone: '',
  nic_type: '',
  nic_number: ''
});

// Formulaire de réservation
const reservationForm = ref({
  type: '' as 'Normal' | 'Fidelity' | 'Bonus' | '',
  remaining: 0,
  refund_status: ''
});

// Computed properties
const travelNumber = computed(() => props.travel?.number || 'N/A');
const destinationName = computed(() => props.travel?.destination?.city || 'N/A');
const vehicleName = computed(() => props.travel?.vehicle?.full_name || props.travel?.vehicle?.name || 'N/A');
const departureDate = computed(() => props.travel?.departure_at || '');
const totalSeats = computed(() => props.travel?.vehicle?.seat_count || 0);
const availableSeats = computed(() => {
  const occupied = props.travel?.reservation_count || 0;
  return Math.max(0, totalSeats.value - occupied);
});

const canProceed = computed(() => {
  if (activeTab.value === 'customer') {
    return selectedCustomer.value !== null || (newCustomer.value.name && newCustomer.value.name.trim() !== '');
  }
  if (activeTab.value === 'reservation') {
    return reservationForm.value.type && reservationForm.value.remaining > 0;
  }
  return false;
});

const canCreateReservation = computed(() => {
  return selectedCustomer.value !== null && 
         reservationForm.value.type && 
         reservationForm.value.remaining >= 0;
});

// Méthodes
const searchCustomers = async () => {
  if (customerSearch.value.length < 2) {
    searchResults.value = [];
    return;
  }

  customerSearchLoading.value = true;
  try {
    const results = await customerService.searchCustomers(customerSearch.value);
    searchResults.value = results;
  } catch (error) {
    
    searchResults.value = [];
  } finally {
    customerSearchLoading.value = false;
  }
};

const selectCustomer = (customer: Customer) => {
  selectedCustomer.value = customer;
  customerSearch.value = '';
  searchResults.value = [];
};

const nextTab = () => {
  const currentIndex = tabs.findIndex(tab => tab.id === activeTab.value);
  if (currentIndex < tabs.length - 1) {
    activeTab.value = tabs[currentIndex + 1].id;
  }
};

const previousTab = () => {
  const currentIndex = tabs.findIndex(tab => tab.id === activeTab.value);
  if (currentIndex > 0) {
    activeTab.value = tabs[currentIndex - 1].id;
  }
};

const createReservation = async () => {
  if (!canCreateReservation.value || !props.travel || !props.currentUser) {
    return;
  }

  creating.value = true;
  try {
    let customer: Customer;

    // Créer ou utiliser le client
    if (selectedCustomer.value) {
      customer = selectedCustomer.value;
    } else {
      // Créer un nouveau client
      customer = await customerService.createCustomer(newCustomer.value);
    }

    // Créer la réservation
    const reservationData = {
      customer_id: customer.id,
      travel_id: props.travel.id,
      hostess_id: props.currentUser.id,
      remaining: reservationForm.value.remaining,
      type: reservationForm.value.type as 'Normal' | 'Fidelity' | 'Bonus',
      refund_status: reservationForm.value.refund_status || undefined
    };

    const reservation = await reservationService.createReservation(props.travel.id, reservationData);
    
    
    
    emit('created', reservation);
    emit('close');
  } catch (error) {
    
    // Ici on pourrait afficher un message d'erreur à l'utilisateur
  } finally {
    creating.value = false;
  }
};

const handleBackdropClick = () => {
  emit('close');
};

const formatDateTime = (datetime: string) => {
  if (!datetime) return 'N/A';
  return new Date(datetime).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Reset du modal quand il se ferme
watch(() => props.isOpen, (isOpen) => {
  if (!isOpen) {
    activeTab.value = 'customer';
    selectedCustomer.value = null;
    customerSearch.value = '';
    searchResults.value = [];
    newCustomer.value = {
      name: '',
      first_name: '',
      phone: '',
      nic_type: '',
      nic_number: ''
    };
    reservationForm.value = {
      type: '',
      remaining: 0,
      refund_status: ''
    };
  }
});
</script>
