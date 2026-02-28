<template>
  <div class="payment-form">
    <div class="form-header">
      <h3 class="text-lg font-semibold text-white mb-2">
        💰 Gestion du Paiement - Réservation #{{ reservation?.number }}
      </h3>
      <p class="text-sm text-gray-400 mb-4">
        {{ reservation?.customer?.name }} - Voyage #{{ travel?.number }} vers {{ travel?.destination?.city }}
      </p>
    </div>

    <!-- Informations de la réservation -->
    <div class="bg-gray-800 rounded-lg p-4 mb-6">
      <h4 class="text-md font-medium text-white mb-3 flex items-center">
        <TicketIcon class="w-5 h-5 mr-2" />
        Détails de la Réservation
      </h4>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-400">Type de réservation</label>
          <p class="text-white font-medium">{{ getReservationTypeLabel(reservation?.type) }}</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-400">Classe du véhicule</label>
          <p class="text-white font-medium">{{ travel?.vehicle?.class_code }}</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-400">Siège</label>
          <p class="text-white font-medium">Siège #{{ reservation?.seat_number }}</p>
        </div>
      </div>
    </div>

    <!-- Calcul du tarif -->
    <div class="bg-blue-900/20 border border-blue-500 rounded-lg p-4 mb-6">
      <h4 class="text-md font-medium text-white mb-3 flex items-center">
        <CalculatorIcon class="w-5 h-5 mr-2" />
        Calcul du Tarif
      </h4>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-400">Destination</label>
          <p class="text-white font-medium">{{ travel?.destination?.city }}</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-400">Tarif applicable</label>
          <p class="text-green-400 font-bold text-lg">
            {{ formatCurrency(calculatedPrice) }} FCFA
          </p>
          <p class="text-xs text-gray-400">
            {{ getPriceTypeLabel() }}
          </p>
        </div>
      </div>
    </div>

    <!-- Saisie du montant remis -->
    <div class="bg-gray-800 rounded-lg p-4 mb-6">
      <h4 class="text-md font-medium text-white mb-3 flex items-center">
        <BanknotesIcon class="w-5 h-5 mr-2" />
        Montant Remis par le Client
      </h4>
      
      <div class="space-y-4">
        <!-- Champ de saisie du montant -->
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">
            Montant remis (FCFA) *
          </label>
          <input
            v-model.number="amountPaid"
            type="number"
            min="0"
            step="100"
            required
            class="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white text-lg font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Entrez le montant remis"
            @input="calculateRefund"
          />
        </div>

        <!-- Boutons de montants rapides -->
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">Montants rapides</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="quickAmount in quickAmounts"
              :key="quickAmount"
              @click="setQuickAmount(quickAmount)"
              class="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md text-sm transition-colors"
            >
              {{ formatCurrency(quickAmount) }}
            </button>
            <button
              @click="setQuickAmount(calculatedPrice)"
              class="px-3 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors col-span-3"
            >
              Montant exact ({{ formatCurrency(calculatedPrice) }})
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Calcul du remboursement -->
    <div v-if="amountPaid > 0" class="bg-gray-800 rounded-lg p-4 mb-6">
      <h4 class="text-md font-medium text-white mb-3 flex items-center">
        <ArrowPathIcon class="w-5 h-5 mr-2" />
        Calcul du Remboursement
      </h4>
      
      <div class="space-y-3">
        <!-- Montant remis -->
        <div class="flex justify-between items-center py-2 border-b border-gray-600">
          <span class="text-gray-400">Montant remis :</span>
          <span class="text-white font-medium">{{ formatCurrency(amountPaid) }} FCFA</span>
        </div>
        
        <!-- Tarif du voyage -->
        <div class="flex justify-between items-center py-2 border-b border-gray-600">
          <span class="text-gray-400">Tarif du voyage :</span>
          <span class="text-white font-medium">{{ formatCurrency(calculatedPrice) }} FCFA</span>
        </div>
        
        <!-- Remboursement -->
        <div class="flex justify-between items-center py-3 bg-gray-700 rounded-md px-3">
          <span class="text-lg font-medium" :class="refundAmount >= 0 ? 'text-green-400' : 'text-red-400'">
            {{ refundAmount >= 0 ? 'Remboursement :' : 'Montant insuffisant :' }}
          </span>
          <span class="text-xl font-bold" :class="refundAmount >= 0 ? 'text-green-400' : 'text-red-400'">
            {{ formatCurrency(Math.abs(refundAmount)) }} FCFA
          </span>
        </div>

        <!-- Message d'alerte si montant insuffisant -->
        <div v-if="refundAmount < 0" class="bg-red-900/20 border border-red-500 rounded-md p-3">
          <div class="flex items-center">
            <ExclamationTriangleIcon class="w-5 h-5 text-red-400 mr-2" />
            <span class="text-red-400 text-sm">
              Le client doit encore {{ formatCurrency(Math.abs(refundAmount)) }} FCFA
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Statut du remboursement -->
    <div v-if="amountPaid > 0" class="bg-gray-800 rounded-lg p-4 mb-6">
      <h4 class="text-md font-medium text-white mb-3 flex items-center">
        <ClockIcon class="w-5 h-5 mr-2" />
        Statut du Remboursement
      </h4>
      
      <div class="space-y-3">
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">Statut actuel</label>
          <select
            v-model="refundStatus"
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Aucun remboursement</option>
            <option value="Pending">En attente</option>
            <option value="Processed">Effectué</option>
            <option value="Rejected">Refusé</option>
          </select>
        </div>

        <!-- Commentaire pour le remboursement -->
        <div>
          <label class="block text-sm font-medium text-gray-400 mb-2">Commentaire (optionnel)</label>
          <textarea
            v-model="refundComment"
            rows="2"
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Ajoutez un commentaire sur le remboursement..."
          ></textarea>
        </div>
      </div>
    </div>

    <!-- Messages d'erreur -->
    <div v-if="errors.length > 0" class="bg-red-900/20 border border-red-500 rounded-lg p-4 mb-6">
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
        type="button"
        variant="primary"
        :label="refundAmount >= 0 ? 'Enregistrer le paiement' : 'Marquer comme partiel'"
        @click="handleSubmit"
        :loading="loading"
        :disabled="!isFormValid"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { 
  TicketIcon,
  CalculatorIcon,
  BanknotesIcon,
  ArrowPathIcon,
  ClockIcon,
  ExclamationTriangleIcon
} from '@heroicons/vue/24/outline';
import BaseButton from '@/components/ui/BaseButton.vue';
import { reservationService } from '@/services';
import type { Reservation, Travel } from '@/types';

interface Props {
  reservation: Reservation | null;
  travel: Travel | null;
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
const amountPaid = ref<number>(0);
const refundStatus = ref<string>('');
const refundComment = ref<string>('');

// Montants rapides
const quickAmounts = ref([1000, 2000, 5000, 10000, 20000]);

// Calculs
const calculatedPrice = computed(() => {
  if (!props.travel?.destination || !props.travel?.vehicle) {
    return 0;
  }

  const destination = props.travel.destination;
  const vehicle = props.travel.vehicle;
  
  // Déterminer le tarif selon la classe du véhicule
  if (vehicle.class_code === 'VIP') {
    return destination.vip_price || 0;
  } else {
    return destination.classic_price || 0;
  }
});

const refundAmount = computed(() => {
  return amountPaid.value - calculatedPrice.value;
});

// Validation du formulaire
const isFormValid = computed(() => {
  return amountPaid.value > 0 && amountPaid.value >= calculatedPrice.value;
});

// Initialiser le formulaire
const initializeForm = () => {
  if (props.reservation) {
    console.log('💰 [PaymentForm] Initialisation du formulaire:', props.reservation);
    
    // Initialiser avec le montant à rembourser actuel (remaining)
    amountPaid.value = props.reservation.remaining || 0;
    refundStatus.value = props.reservation.refund_status || '';
    
    console.log('💰 [PaymentForm] Montant à rembourser (remaining):', amountPaid.value);
    console.log('💰 [PaymentForm] Statut remboursement:', refundStatus.value);
  }
};

// Watcher pour réinitialiser le formulaire
watch(() => props.reservation, () => {
  initializeForm();
}, { immediate: true, deep: true });

// Calculer le remboursement
const calculateRefund = () => {
  console.log('💰 [PaymentForm] Calcul du remboursement:', {
    amountPaid: amountPaid.value,
    calculatedPrice: calculatedPrice.value,
    refundAmount: refundAmount.value
  });
};

// Définir un montant rapide
const setQuickAmount = (amount: number) => {
  amountPaid.value = amount;
  calculateRefund();
};

// Soumission du formulaire
const handleSubmit = async () => {
  if (!props.reservation || !props.travel) {
    emit('error', 'Données de réservation ou de voyage manquantes');
    return;
  }

  loading.value = true;
  errors.value = [];

  try {
    console.log('💰 [PaymentForm] Soumission du formulaire:', {
      amountPaid: amountPaid.value,
      refundStatus: refundStatus.value,
      refundComment: refundComment.value
    });

    // Préparer les données pour l'API
    const paymentData = {
      amount_paid: amountPaid.value,
      remaining: refundAmount.value > 0 ? refundAmount.value : 0, // Montant à rembourser si positif, sinon 0
      refund_status: refundStatus.value || (refundAmount.value > 0 ? 'Pending' : ''),
      refund_comment: refundComment.value,
      payment_date: new Date().toISOString()
    };

    console.log('💰 [PaymentForm] Données envoyées:', paymentData);

    // Appel à l'API de mise à jour
    const updatedReservation = await reservationService.updateReservation(
      props.travel.id,
      props.reservation.number,
      paymentData
    );

    console.log('✅ [PaymentForm] Réservation mise à jour:', updatedReservation);

    emit('success', updatedReservation);
    emit('submit', updatedReservation);

  } catch (error: any) {
    console.error('❌ [PaymentForm] Erreur lors de la mise à jour:', error);
    
    // Traiter les erreurs de validation
    if (error.response?.data?.errors) {
      const validationErrors = error.response.data.errors;
      errors.value = Object.values(validationErrors).flat() as string[];
    } else {
      errors.value = [error.message || 'Erreur lors de l\'enregistrement du paiement'];
    }
    
    emit('error', errors.value.join(', '));
  } finally {
    loading.value = false;
  }
};

// Utilitaires
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR').format(amount);
};

const getReservationTypeLabel = (type: string) => {
  const labels = {
    'Normal': 'Normal',
    'Bonus': 'Bonus',
    'Fidelity': 'Fidélité'
  };
  return labels[type as keyof typeof labels] || type;
};

const getPriceTypeLabel = () => {
  if (!props.travel?.vehicle) return '';
  
  if (props.travel.vehicle.class_code === 'VIP') {
    return 'Tarif VIP';
  } else {
    return 'Tarif Classique';
  }
};

// Initialisation
onMounted(() => {
  initializeForm();
});
</script>

<style scoped>
.payment-form {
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
select:focus,
textarea:focus {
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

/* Style pour les boutons de montants rapides */
button:hover {
  transform: translateY(-1px);
  transition: transform 0.2s ease;
}

/* Style pour les calculs */
.bg-blue-900\/20 {
  background: linear-gradient(135deg, rgba(30, 58, 138, 0.2) 0%, rgba(30, 58, 138, 0.1) 100%);
}
</style>
