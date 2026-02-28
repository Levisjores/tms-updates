<template>
  <div class="edit-reservation-form">
    <div class="form-header">
      <h3 class="text-lg font-semibold text-white mb-2">
        ✏️ Modifier la Réservation #{{ reservation?.number }}
      </h3>
      <p class="text-sm text-gray-400 mb-4">
        Voyage #{{ travel?.number }} - {{ travel?.destination?.city }}
      </p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Informations du voyage (lecture seule) -->
      <div class="bg-gray-800 rounded-lg p-4">
        <h4 class="text-md font-medium text-white mb-3 flex items-center">
          <CalendarDaysIcon class="w-5 h-5 mr-2" />
          Informations du Voyage
        </h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-400">Destination</label>
            <p class="text-white">{{ travel?.destination?.city }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-400">Véhicule</label>
            <p class="text-white">{{ travel?.vehicle?.name }} ({{ travel?.vehicle?.reg_number }})</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-400">Date et heure</label>
            <p class="text-white">{{ formatDateTime(travel?.departure_at) }}</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-400">Siège actuel</label>
            <p class="text-white">Siège #{{ reservation?.seat_number }}</p>
          </div>
        </div>
      </div>

      <!-- Informations du client -->
      <div class="bg-gray-800 rounded-lg p-4">
        <h4 class="text-md font-medium text-white mb-3 flex items-center">
          <UserIcon class="w-5 h-5 mr-2" />
          Informations du Client
        </h4>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Nom -->
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Nom complet *</label>
            <input
              v-model="form.customer.name"
              type="text"
              required
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Nom du client"
            />
          </div>

          <!-- Prénom -->
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Prénom</label>
            <input
              v-model="form.customer.first_name"
              type="text"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Prénom du client"
            />
          </div>

          <!-- Téléphone -->
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Téléphone *</label>
            <input
              v-model="form.customer.phone"
              type="tel"
              required
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Numéro de téléphone"
            />
          </div>

          <!-- CNI -->
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Numéro CNI</label>
            <input
              v-model="form.customer.nic_number"
              type="text"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Numéro CNI"
            />
          </div>
        </div>
      </div>

      <!-- Détails de la réservation -->
      <div class="bg-gray-800 rounded-lg p-4">
        <h4 class="text-md font-medium text-white mb-3 flex items-center">
          <TicketIcon class="w-5 h-5 mr-2" />
          Détails de la Réservation
        </h4>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Type de réservation -->
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Type de réservation *</label>
            <select
              v-model="form.type"
              required
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Normal">Normal</option>
              <option value="Bonus">Bonus</option>
              <option value="Fidelity">Fidélité</option>
            </select>
          </div>

          <!-- Montant restant -->
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Montant restant (FCFA)</label>
            <input
              v-model.number="form.remaining"
              type="number"
              min="0"
              step="100"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Montant restant"
            />
          </div>

          <!-- Statut de remboursement -->
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Statut de remboursement</label>
            <select
              v-model="form.refund_status"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="None">Aucun</option>
              <option value="Pending">En cours</option>
              <option value="Processed">Effectué</option>
              <option value="Rejected">Refusé</option>
            </select>
          </div>

          <!-- Hôtesse -->
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-2">Hôtesse *</label>
            <select
              v-model="form.hostess_id"
              required
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Sélectionner une hôtesse</option>
              <option
                v-for="hostess in hostesses"
                :key="hostess.id"
                :value="hostess.id"
              >
                {{ hostess.name }} {{ hostess.first_name }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- Messages d'erreur -->
      <div v-if="errors.length > 0" class="bg-red-900/20 border border-red-500 rounded-lg p-4">
        <h4 class="text-red-400 font-medium mb-2">Erreurs de validation :</h4>
        <ul class="text-red-300 text-sm space-y-1">
          <li v-for="error in errors" :key="error">• {{ error }}</li>
        </ul>
      </div>

      <!-- Actions -->
      <div class="flex justify-end space-x-3 pt-4">
        <BaseButton
          type="button"
          variant="secondary"
          label="Annuler"
          @click="$emit('cancel')"
          :disabled="loading"
        />
        <BaseButton
          type="submit"
          variant="primary"
          label="Enregistrer les modifications"
          :loading="loading"
          :disabled="!isFormValid || !isFormDirty"
        />
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { 
  CalendarDaysIcon, 
  UserIcon, 
  TicketIcon 
} from '@heroicons/vue/24/outline';
import BaseButton from '@/components/ui/BaseButton.vue';
import { reservationService } from '@/services';
import type { Reservation, Travel, User } from '@/types';

interface Props {
  reservation: Reservation | null;
  travel: Travel | null;
  hostesses: User[];
}

interface Emits {
  (e: 'submit', data: any): void;
  (e: 'cancel'): void;
  (e: 'success', reservation: Reservation): void;
  (e: 'error', error: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// État du formulaire
const loading = ref(false);
const errors = ref<string[]>([]);

// Données du formulaire
const form = ref({
  type: 'Normal',
  remaining: 0,
  refund_status: '',
  hostess_id: '',
  customer: {
    id: null,
    name: '',
    first_name: '',
    phone: '',
    nic_number: ''
  }
});

// Données originales pour déterminer les changements
const originalForm = ref({
  type: 'Normal',
  remaining: 0,
  refund_status: '',
  hostess_id: '',
  customer: {
    id: null,
    name: '',
    first_name: '',
    phone: '',
    nic_number: ''
  }
});

// Validation du formulaire
const isFormValid = computed(() => {
  return form.value.customer.name.trim() !== '' &&
         form.value.customer.phone.trim() !== '' &&
         form.value.hostess_id !== '' &&
         form.value.type !== '';
});

// Vérifier si le formulaire a changé
const isFormDirty = computed(() => {
  return JSON.stringify(form.value) !== JSON.stringify(originalForm.value);
});

// Initialiser le formulaire avec les données de la réservation
const initializeForm = () => {
  if (props.reservation) {
    console.log('🔄 [EditReservationForm] Initialisation du formulaire:', props.reservation);
    
    const initialData = {
      type: props.reservation.type || 'Normal',
      remaining: props.reservation.remaining || 0,
      refund_status: props.reservation.refund_status || '',
      hostess_id: props.reservation.hostess_id?.toString() || '',
      customer: {
        id: props.reservation.customer?.id || null,
        name: props.reservation.customer?.name || '',
        first_name: props.reservation.customer?.first_name || '',
        phone: props.reservation.customer?.phone || '',
        nic_number: props.reservation.customer?.nic_number || ''
      }
    };
    
    form.value = initialData;
    // Sauvegarder les données originales pour détecter les changements
    originalForm.value = JSON.parse(JSON.stringify(initialData));
    
    console.log('✅ [EditReservationForm] Formulaire initialisé:', form.value);
  }
};

// Watcher pour réinitialiser le formulaire quand la réservation change
watch(() => props.reservation, () => {
  initializeForm();
}, { immediate: true, deep: true });

// Soumission du formulaire
const handleSubmit = async () => {
  if (!props.reservation || !props.travel) {
    emit('error', 'Données de réservation ou de voyage manquantes');
    return;
  }

  loading.value = true;
  errors.value = [];

  try {
    console.log('🔄 [EditReservationForm] Soumission du formulaire:', form.value);

    // Valider hostess_id et customer_id côté client avant envoi
    const hostessId = Number(form.value.hostess_id);
    const customerId = form.value.customer.id;

    const clientErrors: string[] = [];
    if (!Number.isFinite(hostessId) || hostessId <= 0) {
      clientErrors.push('Une hôtesse valide doit être sélectionnée');
    }
    if (customerId === null || customerId === undefined) {
      // backend may accept creating/updating nested customer, allow but warn
      console.warn('⚠️ [EditReservationForm] customer_id manquant, envoi du client complet');
    }

    if (clientErrors.length > 0) {
      errors.value = clientErrors;
      loading.value = false;
      emit('error', errors.value.join(', '));
      return;
    }

    // Préparer les données pour l'API
    const updateData = {
      type: form.value.type,
      remaining: form.value.remaining,
      refund_status: form.value.refund_status || null,
      hostess_id: hostessId,
      customer_id: customerId,
      customer: form.value.customer
    };

    console.log('📤 [EditReservationForm] Données envoyées:', updateData);

    // Appel à l'API d'édition
    const updatedReservation = await reservationService.updateReservation(
      props.travel.id,
      props.reservation.number,
      updateData
    );

    console.log('✅ [EditReservationForm] Réservation mise à jour:', updatedReservation);

    emit('success', updatedReservation);
    emit('submit', updatedReservation);

  } catch (error: any) {
    console.error('❌ [EditReservationForm] Erreur lors de la mise à jour:', error);

    // Traiter les erreurs de validation renvoyées par l'API
    if (error.response?.data) {
      const resp = error.response.data;
      // Prioriser erreurs de validation
      if (resp.errors) {
        errors.value = Object.values(resp.errors).flat() as string[];
      } else if (resp.message) {
        errors.value = [resp.message];
      } else {
        errors.value = [JSON.stringify(resp)];
      }
    } else {
      errors.value = [error.message || 'Erreur lors de la mise à jour de la réservation'];
    }

    emit('error', errors.value.join(', '));
  } finally {
    loading.value = false;
  }
};

// Formatage des dates
const formatDateTime = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Initialisation
onMounted(() => {
  initializeForm();
});
</script>

<style scoped>
.edit-reservation-form {
  max-width: 800px;
  margin: 0 auto;
}

.form-header {
  border-bottom: 1px solid #374151;
  padding-bottom: 1rem;
  margin-bottom: 1.5rem;
}

.form-header h3 {
  color: #f3f4f6;
  font-weight: 600;
}

.form-header p {
  color: #9ca3af;
}

input:focus,
select:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Animation pour les messages d'erreur */
.bg-red-900\/20 {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Style pour les sections du formulaire */
.bg-gray-800 {
  transition: border-color 0.2s ease;
}

.bg-gray-800:hover {
  border-color: #4b5563;
}
</style>
