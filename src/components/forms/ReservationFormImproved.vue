<template>
  <div class="space-y-6">
    <!-- Sélection du client -->
    <div>
      <h3 class="text-lg font-medium text-white mb-4">Client</h3>
      <CustomerSelector
        ref="customerSelectorRef"
        :initial-customer="reservation?.customer"
        @customer-selected="handleCustomerSelected"
        @new-customer-created="handleNewCustomerCreated"
      />
    </div>

    <!-- Sélection du voyage -->
    <div>
      <h3 class="text-lg font-medium text-white mb-4">Voyage</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Rechercher un voyage</label>
          <div class="relative">
            <input
              v-model="travelSearchQuery"
              type="text"
              placeholder="Numéro de voyage, destination..."
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              @input="debouncedTravelSearch"
            />
            <div class="absolute right-3 top-2.5">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div v-if="selectedTravel">
          <label class="block text-sm font-medium text-gray-300 mb-2">Voyage sélectionné</label>
          <div class="bg-blue-900/20 border border-blue-500 rounded-lg p-3">
            <p class="font-medium text-white">Voyage #{{ selectedTravel.number }}</p>
            <p class="text-sm text-gray-300">{{ selectedTravel.destination?.city }}</p>
            <p class="text-xs text-gray-400">
              {{ formatDateTime(selectedTravel.departure_at) }}
            </p>
            <div class="mt-2 pt-2 border-t border-gray-600">
              <p class="text-sm text-gray-300">
                <span class="font-medium">{{ selectedTravel.vehicle?.full_name || selectedTravel.vehicle?.name }}</span>
                ({{ selectedTravel.vehicle?.reg_number }})
              </p>
              <p class="text-xs text-gray-400">
                {{ selectedTravel.vehicle?.seat_count }} places - {{ getClassCodeLabel(selectedTravel.vehicle?.class_code) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Liste des voyages -->
      <div v-if="filteredTravels.length > 0" class="mt-4 max-h-48 overflow-y-auto border border-gray-600 rounded-md">
        <div
          v-for="travel in filteredTravels"
          :key="travel.id"
          class="p-3 border-b border-gray-700 last:border-b-0 hover:bg-gray-700 cursor-pointer"
          :class="{ 'bg-blue-600': selectedTravel?.id === travel.id }"
          @click="selectTravel(travel)"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="font-medium text-white">Voyage #{{ travel.number }}</p>
              <p class="text-sm text-gray-300">{{ travel.destination?.city }}</p>
              <p class="text-xs text-gray-400">
                {{ formatDateTime(travel.departure_at) }} - 
                {{ travel.vehicle?.full_name || travel.vehicle?.name }}
              </p>
            </div>
            <div v-if="selectedTravel?.id === travel.id" class="text-blue-400">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Détails de la réservation -->
    <div v-if="selectedTravel">
      <h3 class="text-lg font-medium text-white mb-4">Détails de la réservation</h3>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Siège (assigné automatiquement) -->
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Siège</label>
          <div class="w-full px-3 py-2 bg-gray-600 border border-gray-500 rounded-md text-gray-300">
            <div class="flex items-center space-x-2">
              <svg class="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Assigné automatiquement</span>
            </div>
          </div>
          <p class="text-xs text-gray-400 mt-1">
            {{ availableSeats.length }} siège{{ availableSeats.length > 1 ? 's' : '' }} disponible{{ availableSeats.length > 1 ? 's' : '' }} 
            sur {{ selectedTravel?.vehicle?.seat_count || 0 }} places
          </p>
          
          <!-- Barre de progression de l'occupation -->
          <div v-if="selectedTravel?.vehicle?.seat_count" class="mt-3">
            <p class="text-xs text-gray-400 mb-2">Occupation du véhicule:</p>
            <div class="w-full bg-gray-700 rounded-full h-3 mb-2">
              <div 
                class="h-3 rounded-full transition-all duration-300"
                :class="getOccupancyBarClass()"
                :style="{ width: getOccupancyPercentage() + '%' }"
              ></div>
            </div>
            <div class="flex justify-between items-center text-xs">
              <span class="text-gray-400">
                {{ getOccupiedSeats() }} / {{ selectedTravel.vehicle.seat_count }} sièges occupés
              </span>
              <span class="font-medium" :class="getOccupancyTextClass()">
                {{ Math.round(getOccupancyPercentage()) }}%
              </span>
            </div>
            <!-- Message d'alerte de surcharge -->
            <div 
              v-if="getOccupancyPercentage() >= 100" 
              class="mt-2 p-2 bg-red-900/50 border border-red-500 rounded-md"
            >
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                </svg>
                <p class="text-xs text-red-400 font-medium">
                  ⚠️ ATTENTION : Le véhicule est complet ! Impossible d'ajouter de nouvelles réservations.
                </p>
              </div>
            </div>
            <div 
              v-else-if="getOccupancyPercentage() >= 95" 
              class="mt-2 p-2 bg-orange-900/50 border border-orange-500 rounded-md"
            >
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
                <p class="text-xs text-orange-400 font-medium">
                  ⚠️ Le véhicule est presque complet ({{ Math.round(getOccupancyPercentage()) }}%).
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Type de réservation -->
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Type *</label>
          <select
            v-model="formData.type"
            required
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Normal">Normal</option>
            <option value="Fidelity">Fidélité</option>
            <option value="Bonus">Bonus</option>
          </select>
        </div>
      </div>

      <!-- Prix -->
      <div class="mt-4">
        <label class="block text-sm font-medium text-gray-300 mb-2">Prix</label>
        <div class="bg-gray-800 rounded-lg p-4">
          <div class="flex justify-between items-center">
            <span class="text-gray-300">Prix {{ getClassCodeLabel(selectedTravel.vehicle?.class_code) }}:</span>
            <span class="text-white font-medium">
              {{ formatCurrency(calculatedPrice) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Gestion du Paiement -->
      <div class="mt-6">
        <h3 class="text-lg font-medium text-white mb-4 flex items-center">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
          </svg>
          Remboursement
        </h3>
        
        <!-- Champ de remboursement -->
        <div class="bg-gray-800 rounded-lg p-4 mb-4">
          <div class="space-y-4">
            <!-- Champ de saisie du montant à rembourser -->
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">
                Montant à rembourser (FCFA)
              </label>
              <input
                v-model.number="formData.refundAmount"
                type="number"
                min="0"
                step="100"
                class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white text-lg font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Laisser vide si aucun remboursement"
              />
              <p class="text-xs text-gray-500 mt-1">
                Saisissez 0 ou laissez vide s'il n'y a pas de remboursement
              </p>
            </div>
          </div>
        </div>

        <!-- Statut du remboursement -->
        <div v-if="formData.refundAmount > 0" class="bg-gray-800 rounded-lg p-4 mb-4">
          <h4 class="text-md font-medium text-white mb-3 flex items-center">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Statut du Remboursement
          </h4>
          
          <div class="space-y-3">
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Statut initial</label>
              <select
                v-model="formData.refundStatus"
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="None">Aucun remboursement</option>
                <option value="Pending">En attente</option>
                <option value="Processed">Effectué</option>
                <option value="Rejected">Refusé</option>
              </select>
            </div>

            <!-- Commentaire pour le remboursement -->
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Commentaire (optionnel)</label>
              <textarea
                v-model="formData.refundComment"
                rows="2"
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ajoutez un commentaire sur le remboursement..."
              ></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Erreurs de validation -->
    <div v-if="errors.length > 0" class="bg-red-900/20 border border-red-500 rounded-lg p-4 mb-20">
      <h4 class="text-red-400 font-medium mb-2">Erreurs de validation:</h4>
      <ul class="text-red-300 text-sm space-y-1">
        <li v-for="error in errors" :key="error">• {{ error }}</li>
      </ul>
    </div>

    <!-- Espace pour les boutons fixes -->
    <div class="h-20"></div>
  </div>

  <!-- Boutons de validation - Fixés en bas -->
  <div class="sticky bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-700 px-6 py-4 flex justify-end space-x-3 z-10 shadow-lg">
    <button
      type="button"
      @click="handleCancel"
      class="px-6 py-2.5 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors font-medium"
    >
      Annuler
    </button>
    <button
      type="button"
      @click="handleSubmit"
      class="px-6 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
    >
      Créer la réservation
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import CustomerSelector from './CustomerSelector.vue';
import { travelService, reservationService } from '@/services';
import { useAuthStore } from '@/stores/auth';
import type { Reservation, Travel, Customer } from '@/types';

interface Props {
  reservation?: Reservation | null;
  travelId?: number;
}

interface Emits {
  (e: 'submit', data: any): void;
  (e: 'cancel'): void;
}

const props = withDefaults(defineProps<Props>(), {
  reservation: null,
  travelId: undefined
});

const emit = defineEmits<Emits>();

// Store d'authentification
const authStore = useAuthStore();

// Références
const customerSelectorRef = ref<InstanceType<typeof CustomerSelector> | null>(null);

// État du composant
const selectedCustomer = ref<Customer | null>(null);
const selectedTravel = ref<Travel | null>(null);
const travels = ref<Travel[]>([]);
const availableSeats = ref<number[]>([]);
const travelSearchQuery = ref('');
const searchTimeout = ref<NodeJS.Timeout | null>(null);

// Données du formulaire
const formData = ref({
  seat_number: null as number | null,
  type: 'Normal' as 'Normal' | 'Fidelity' | 'Bonus',
  refundAmount: 0 as number,
  refundStatus: '' as string,
  refundComment: '' as string
});

// Fonction helper pour l'affichage des classes
const getClassCodeLabel = (value: string | number | undefined) => {
  if (!value) return '';
  switch (String(value)) {
    case '1':
    case 'CLS':
      return 'CLS';
    case '2':
    case 'VIP':
      return 'VIP';
    case '3':
    case 'EXP':
      return 'EXP';
    default:
      return value;
  }
};

// Erreurs de validation
const errors = ref<string[]>([]);

// Voyages filtrés
const filteredTravels = computed(() => {
  if (!travelSearchQuery.value.trim()) {
    return travels.value.slice(0, 10);
  }
  
  const query = travelSearchQuery.value.toLowerCase();
  return travels.value.filter(travel => 
    travel.number.toString().includes(query) ||
    travel.destination?.city.toLowerCase().includes(query) ||
    travel.destination?.code.toLowerCase().includes(query)
  ).slice(0, 20);
});

// Prix calculé
const calculatedPrice = computed(() => {
  if (!selectedTravel.value?.destination) return 0;
  
  const destination = selectedTravel.value.destination;
  const vehicleClass = selectedTravel.value.vehicle?.class_code;
  
  // Vérifier si c'est VIP (peut être 'VIP' ou '2')
  const isVIP = vehicleClass === 'VIP' || vehicleClass === '2' || vehicleClass === 2;
  
  console.log('💰 [ReservationForm] Calcul du prix:', {
    vehicleClass,
    isVIP,
    classicPrice: destination.classic_price,
    vipPrice: destination.vip_price,
    finalPrice: isVIP ? destination.vip_price : destination.classic_price
  });
  
  return isVIP ? destination.vip_price : destination.classic_price;
});

// Le montant à rembourser est directement saisi par l'utilisateur
// Plus besoin de calcul automatique

// Charger les voyages
const loadTravels = async () => {
  try {
    const response = await travelService.getTravels();
    travels.value = response.data || [];
    
    // Si un travelId est fourni, sélectionner ce voyage
    if (props.travelId) {
      const travel = travels.value.find(t => t.id === props.travelId);
      if (travel) {
        selectTravel(travel);
      }
    }
  } catch (error) {
    // Erreur silencieuse
  }
};

// Générer les sièges disponibles
const generateAvailableSeats = (travel: Travel, occupiedSeats: number[] = []) => {
  if (!travel.vehicle?.seat_count) {
    availableSeats.value = [];
    return;
  }
  
  // Générer les sièges de 1 jusqu'au nombre de places du véhicule
  const totalSeats = travel.vehicle.seat_count;
  const allSeats = Array.from({ length: totalSeats }, (_, i) => i + 1);
  
  // Exclure les sièges occupés
  availableSeats.value = allSeats.filter(seat => !occupiedSeats.includes(seat));
};

// Charger les sièges occupés pour un voyage
const loadOccupiedSeats = async (travelId: number): Promise<number[]> => {
  try {
    // Récupérer les réservations du voyage
    const response = await reservationService.getTravelReservations(travelId);
    const reservations = response.data || [];
    
    // Extraire les numéros de sièges occupés
    return reservations
      .filter(reservation => reservation.seat_number)
      .map(reservation => reservation.seat_number as number);
  } catch (error) {
    // En cas d'erreur, retourner un tableau vide
    return [];
  }
};

// Charger les sièges disponibles (version API si nécessaire)
const loadAvailableSeats = async (travelId: number) => {
  try {
    // Si on a déjà le voyage sélectionné, utiliser ses données
    if (selectedTravel.value) {
      generateAvailableSeats(selectedTravel.value);
      return;
    }
    
    // Sinon, essayer de récupérer depuis l'API
    const seats = await reservationService.getAvailableSeats(travelId);
    availableSeats.value = seats;
  } catch (error) {
    // En cas d'erreur, générer les sièges basés sur le véhicule
    if (selectedTravel.value) {
      generateAvailableSeats(selectedTravel.value);
    } else {
      availableSeats.value = [];
    }
  }
};

// Recherche de voyage avec debounce
const debouncedTravelSearch = () => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value);
  }
  
  searchTimeout.value = setTimeout(() => {
    // La recherche est déjà réactive via computed
  }, 300);
};

// Sélectionner un voyage
const selectTravel = async (travel: Travel) => {
  selectedTravel.value = travel;
  
  try {
    // Charger les sièges occupés
    const occupiedSeats = await loadOccupiedSeats(travel.id);
    
    // Générer les sièges disponibles en excluant les sièges occupés
    generateAvailableSeats(travel, occupiedSeats);
  } catch (error) {
    // En cas d'erreur, générer tous les sièges comme disponibles
    generateAvailableSeats(travel);
  }
  
  // Réinitialiser le siège si ce voyage n'a pas ce siège disponible
  if (formData.value.seat_number && !availableSeats.value.includes(formData.value.seat_number)) {
    formData.value.seat_number = null;
  }
};

// Gérer la sélection de client
const handleCustomerSelected = (customer: Customer | null) => {
  selectedCustomer.value = customer;
};

// Gérer la création d'un nouveau client
const handleNewCustomerCreated = (customer: Customer) => {
  selectedCustomer.value = customer;
};

// Plus besoin de méthodes de gestion du paiement
// Le montant à rembourser est directement saisi par l'utilisateur

// Plus besoin de setQuickAmount

// Validation du formulaire
const validateForm = (): boolean => {
  errors.value = [];
  
  if (!selectedCustomer.value && !customerSelectorRef.value?.isNewCustomerValid()) {
    errors.value.push('Veuillez sélectionner ou créer un client');
  }
  
  if (!selectedTravel.value) {
    errors.value.push('Veuillez sélectionner un voyage');
  }
  
  if (!formData.value.type) {
    errors.value.push('Veuillez sélectionner un type de réservation');
  }
  
  // La validation du montant à rembourser n'est plus nécessaire car c'est optionnel
  
  return errors.value.length === 0;
};

// Soumettre le formulaire
const handleSubmit = async () => {
  console.log('🔄 [ReservationForm] handleSubmit - Début');
  
  if (!validateForm()) {
    console.error('❌ [ReservationForm] Validation échouée');
    return;
  }
  
  // empêcher la soumission si le véhicule est déjà complet
  if (availableSeats.value.length === 0) {
    alert('Le véhicule est complet, impossible d\'ajouter une réservation.');
    console.warn('🚫 [ReservationForm] Véhicule complet, soumission annulée');
    return;
  }
  
  try {
    let customer = selectedCustomer.value;
    
    // Si c'est un nouveau client, le créer d'abord
    if (!customer && customerSelectorRef.value?.isNewCustomerValid()) {
      console.log('🚀 Création d\'un nouveau client...');
      try {
        customer = await customerSelectorRef.value?.createNewCustomer();
        console.log('✅ Nouveau client créé:', customer);
      } catch (error) {
        console.error('❌ Erreur lors de la création du client:', error);
        errors.value.push('Erreur lors de la création du nouveau client');
        return;
      }
    }
    
    if (!customer) {
      console.error('❌ Aucun client sélectionné ou créé');
      errors.value.push('Erreur lors de la création/sélection du client');
      return;
    }
    
    // Vérifier que l'utilisateur est connecté
    if (!authStore.user?.id) {
      console.error('❌ Utilisateur non connecté');
      errors.value.push('Utilisateur non connecté');
      return;
    }

    // Vérifier qu'un voyage est sélectionné
    if (!selectedTravel.value) {
      errors.value.push('Veuillez sélectionner un voyage');
      return;
    }

    const reservationData = {
      travel_id: selectedTravel.value.id,
      customer_id: customer.id,
      hostess_id: authStore.user.id,
      type: formData.value.type || 'Normal',
      seat_number: formData.value.seat_number || null,
      remaining: formData.value.refundAmount || 0,
      refund_status: (formData.value.refundAmount > 0) ? (formData.value.refundStatus || 'Pending') : 'None',
      refund_comment: formData.value.refundComment
    };
    
    console.log('✅ [ReservationForm] ticketData préparé:', reservationData);
    emit('submit', reservationData);
  } catch (error) {
    console.error('❌ [ReservationForm] Erreur lors de la préparation des données:', error);
    errors.value.push('Erreur lors de la préparation des données');
  }
};

const handleCancel = () => {
  emit('cancel');
};

// Formater la date
const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Formater le prix
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0
  }).format(amount);
};

// Fonctions pour la barre de progression d'occupation
const getOccupiedSeats = () => {
  if (!selectedTravel.value?.vehicle?.seat_count) return 0;
  return selectedTravel.value.vehicle.seat_count - availableSeats.value.length;
};

const getOccupancyPercentage = () => {
  if (!selectedTravel.value?.vehicle?.seat_count) return 0;
  const occupied = getOccupiedSeats();
  const total = selectedTravel.value.vehicle.seat_count;
  return (occupied / total) * 100;
};

const getOccupancyBarClass = () => {
  const percentage = getOccupancyPercentage();
  if (percentage < 50) return 'bg-green-500';
  if (percentage < 80) return 'bg-yellow-500';
  if (percentage < 95) return 'bg-orange-500';
  return 'bg-red-500';
};

const getOccupancyTextClass = () => {
  const percentage = getOccupancyPercentage();
  if (percentage < 50) return 'text-green-400';
  if (percentage < 80) return 'text-yellow-400';
  if (percentage < 95) return 'text-orange-400';
  return 'text-red-400';
};

// Initialiser le formulaire
const initializeForm = () => {
  if (props.reservation) {
    selectedCustomer.value = props.reservation.customer || null;
    // TODO: Charger le voyage correspondant
    formData.value = {
      seat_number: props.reservation.seat_number,
      type: props.reservation.type,
      refundAmount: 0,
      refundStatus: '',
      refundComment: ''
    };
  }
};

// Initialiser
onMounted(async () => {
  await loadTravels();
  initializeForm();
});

// Exposer la fonction de soumission
defineExpose({
  submit: handleSubmit,
  validate: validateForm
});
</script>
