<template>
  <div class="space-y-6">
    <!-- Numéro du voyage -->
    <div>
      <label for="number" class="block text-sm font-medium text-gray-300 mb-2">
        Numéro du voyage *
      </label>
      <input
        id="number"
        v-model="formData.number"
        type="number"
        required
        class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="Ex: 1001"
        :class="{ 'border-red-500': errors.number }"
      />
      <p v-if="errors.number" class="mt-1 text-sm text-red-400">{{ errors.number }}</p>
    </div>

    <!-- Date et heure de départ -->
    <div>
      <label for="departure_at" class="block text-sm font-medium text-gray-300 mb-2">
        Date et heure de départ *
      </label>
      <input
        id="departure_at"
        v-model="formData.departure_at"
        type="datetime-local"
        required
        class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        :class="{ 'border-red-500': errors.departure_at }"
      />
      <p v-if="errors.departure_at" class="mt-1 text-sm text-red-400">{{ errors.departure_at }}</p>
    </div>

    <!-- Destination -->
    <div>
      <label for="destination_id" class="block text-sm font-medium text-gray-300 mb-2">
        Destination *
      </label>
      <select
        id="destination_id"
        v-model="formData.destination_id"
        required
        class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        :class="{ 'border-red-500': errors.destination_id }"
      >
        <option value="" disabled>Sélectionner une destination</option>
        <option
          v-for="destination in destinations"
          :key="destination.id"
          :value="destination.id"
        >
          {{ destination.city }} ({{ destination.code }})
        </option>
      </select>
      <p v-if="errors.destination_id" class="mt-1 text-sm text-red-400">{{ errors.destination_id }}</p>
    </div>

    <!-- Véhicule -->
    <div>
      <label class="block text-sm font-medium text-gray-300 mb-2">
        Véhicule *
      </label>
      <VehicleSelector
        :selected-vehicle="selectedVehicle"
        @vehicle-selected="handleVehicleSelected"
      />
      <input
        v-model="formData.vehicle_id"
        type="hidden"
        required
      />
      <p v-if="errors.vehicle_id" class="mt-1 text-sm text-red-400">{{ errors.vehicle_id }}</p>
    </div>

    <!-- Conducteur -->
    <div>
      <label class="block text-sm font-medium text-gray-300 mb-2">
        Conducteur *
      </label>
      <DriverSelector
        :selected-driver="selectedDriver"
        @driver-selected="handleDriverSelected"
      />
      <input
        v-model="formData.driver_id"
        type="hidden"
        required
      />
      <p v-if="errors.driver_id" class="mt-1 text-sm text-red-400">{{ errors.driver_id }}</p>
    </div>

    <!-- Informations supplémentaires -->
    <div class="bg-gray-800 rounded-lg p-4">
      <h3 class="text-lg font-medium text-white mb-3">Informations du voyage</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-if="selectedDestination">
          <label class="block text-sm font-medium text-gray-400 mb-1">Destination sélectionnée</label>
          <p class="text-white">{{ selectedDestination.city }} ({{ selectedDestination.code }})</p>
          <p class="text-sm text-gray-400">
            Taux: {{ selectedDestination.classic_price }}FCFA (Classique) / {{ selectedDestination.vip_price }}FCFA (VIP)
          </p>
        </div>
        <div v-if="selectedVehicle">
          <label class="block text-sm font-medium text-gray-400 mb-1">Véhicule sélectionné</label>
          <p class="text-white">{{ selectedVehicle.full_name || selectedVehicle.name }}</p>
          <p class="text-sm text-gray-400">
            {{ selectedVehicle.seat_count }} places - {{ selectedVehicle.class_code }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useReferenceData } from '@/composables/useReferenceData';
import VehicleSelector from '@/components/ui/VehicleSelector.vue';
import DriverSelector from '@/components/ui/DriverSelector.vue';
import type { Travel, Destination, Vehicle, Driver } from '@/types';

interface Props {
  travel?: Travel | null;
  loading?: boolean;
}

interface Emits {
  (e: 'submit', data: any): void;
  (e: 'cancel'): void;
}

const props = withDefaults(defineProps<Props>(), {
  travel: null,
  loading: false
});

const emit = defineEmits<Emits>();

// Utiliser le composable pour les données de référence
const { 
  destinations, 
  vehicles, 
  drivers, 
  loadAllReferenceData 
} = useReferenceData();

// État du formulaire
const formData = ref({
  number: '',
  departure_at: '',
  destination_id: '',
  vehicle_id: '',
  driver_id: ''
});

// Erreurs de validation
const errors = ref<Record<string, string>>({});

// Données sélectionnées
const selectedDestination = computed(() => {
  return destinations.value.find(d => d.id === Number(formData.value.destination_id));
});

const selectedVehicle = ref<Vehicle | null>(null);
const selectedDriver = ref<Driver | null>(null);

// Gérer la sélection de véhicule
const handleVehicleSelected = (vehicle: Vehicle | null) => {
  selectedVehicle.value = vehicle;
  formData.value.vehicle_id = vehicle ? String(vehicle.id) : '';
};

// Gérer la sélection de chauffeur
const handleDriverSelected = (driver: Driver | null) => {
  selectedDriver.value = driver;
  formData.value.driver_id = driver ? String(driver.id) : '';
};

// Charger les données de référence
onMounted(async () => {
  try {
    await loadAllReferenceData();
  } catch (error) {
    // Erreur silencieuse
  }
});

// Fonction pour formater la date pour l'input datetime-local
const formatDateForInput = (dateString: string | null | undefined) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().slice(0, 16);
  } catch (error) {
    console.error('❌ Erreur formatage date:', error);
    return '';
  }
};

// Fonction pour convertir en string de manière sûre
const safeToString = (value: any): string => {
  if (value === null || value === undefined) return '';
  return String(value);
};

// Initialiser le formulaire si un voyage est fourni
watch(() => props.travel, async (newTravel) => {
  console.log('🔍 Debug TravelForm - Données reçues:', newTravel);
  
  if (newTravel) {
    console.log('🔍 Propriétés du voyage:', {
      number: newTravel.number,
      departure_at: newTravel.departure_at,
      destination_id: newTravel.destination_id,
      vehicle_id: newTravel.vehicle_id,
      driver_id: newTravel.driver_id
    });
    
    formData.value = {
      number: safeToString(newTravel.number),
      departure_at: formatDateForInput(newTravel.departure_at),
      destination_id: safeToString(newTravel.destination_id),
      vehicle_id: safeToString(newTravel.vehicle_id),
      driver_id: safeToString(newTravel.driver_id)
    };
    
    // Charger les véhicules et chauffeurs pour initialiser les sélecteurs
    await loadAllReferenceData();
    
    // Initialiser les sélections
    if (newTravel.vehicle_id) {
      const vehicle = vehicles.value.find(v => v.id === Number(newTravel.vehicle_id));
      if (vehicle) {
        selectedVehicle.value = vehicle;
      }
    }
    
    if (newTravel.driver_id) {
      const driver = drivers.value.find(d => d.id === Number(newTravel.driver_id));
      if (driver) {
        selectedDriver.value = driver;
      }
    }
    
    console.log('✅ Formulaire initialisé avec:', formData.value);
  } else {
    // Réinitialiser le formulaire
    formData.value = {
      number: '',
      departure_at: '',
      destination_id: '',
      vehicle_id: '',
      driver_id: ''
    };
    selectedVehicle.value = null;
    selectedDriver.value = null;
  }
  // Nettoyer les erreurs
  errors.value = {};
}, { immediate: true });

// Validation du formulaire
const validateForm = () => {
  errors.value = {};

  if (!formData.value.number) {
    errors.value.number = 'Le numéro du voyage est requis';
  } else if (isNaN(Number(formData.value.number)) || Number(formData.value.number) <= 0) {
    errors.value.number = 'Le numéro doit être un nombre positif';
  }

  if (!formData.value.departure_at) {
    errors.value.departure_at = 'La date de départ est requise';
  }
  // Suppression de la contrainte d'heure supérieure à l'heure système pour permettre les modifications en cas d'incident

  if (!formData.value.destination_id) {
    errors.value.destination_id = 'La destination est requise';
  }

  if (!formData.value.vehicle_id) {
    errors.value.vehicle_id = 'Le véhicule est requis';
  }

  if (!formData.value.driver_id) {
    errors.value.driver_id = 'Le conducteur est requis';
  }

  return Object.keys(errors.value).length === 0;
};

// Soumettre le formulaire
const submitForm = () => {
  if (validateForm()) {
    const data = {
      number: Number(formData.value.number),
      departure_at: formData.value.departure_at,
      destination_id: Number(formData.value.destination_id),
      vehicle_id: Number(formData.value.vehicle_id),
      driver_id: Number(formData.value.driver_id)
    };
    emit('submit', data);
  }
};

// Exposer la fonction de soumission
defineExpose({
  submitForm,
  validateForm
});
</script>
