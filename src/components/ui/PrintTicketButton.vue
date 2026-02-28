<template>
  <div class="flex items-center space-x-2">
    <!-- Bouton d'impression -->
    <button
      @click="handlePrint"
      :disabled="loading"
      :class="[
        'flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
        variant === 'primary' 
          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
          : 'bg-gray-700 hover:bg-gray-600 text-gray-300',
        loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      ]"
      :title="tooltip"
    >
      <PrinterIcon v-if="!loading" class="w-4 h-4" />
      <div v-else class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
      <span v-if="showLabel">{{ label }}</span>
    </button>

    <!-- Menu déroulant pour options d'impression -->
    <div v-if="showDropdown" class="relative">
      <button
        @click="showDropdownMenu = !showDropdownMenu"
        :disabled="loading"
        class="p-2 text-gray-400 hover:text-white transition-colors"
        title="Options d'impression"
      >
        <ChevronDownIcon class="w-4 h-4" />
      </button>

      <!-- Menu déroulant -->
      <div
        v-if="showDropdownMenu"
        class="absolute right-0 top-full mt-1 w-48 bg-gray-800 border border-gray-600 rounded-md shadow-lg z-10"
        @click.stop
      >
        <div class="py-1">
          <button
            @click="handlePrint('bus')"
            :disabled="loading"
            class="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 hover:text-white flex items-center space-x-2"
          >
            <BusIcon class="w-4 h-4" />
            <span>Ticket Bus</span>
          </button>
          
          <button
            @click="handlePrint('bonus')"
            :disabled="loading"
            class="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 hover:text-white flex items-center space-x-2"
          >
            <GiftIcon class="w-4 h-4" />
            <span>Ticket Bonus</span>
          </button>
          
          <button
            @click="handlePrint('fidelity')"
            :disabled="loading"
            class="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 hover:text-white flex items-center space-x-2"
          >
            <StarIcon class="w-4 h-4" />
            <span>Ticket Fidélité</span>
          </button>
          
          <hr class="my-1 border-gray-600">
          
          <button
            @click="handleDownload"
            :disabled="loading"
            class="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 hover:text-white flex items-center space-x-2"
          >
            <ArrowDownTrayIcon class="w-4 h-4" />
            <span>Télécharger PDF</span>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Notification de succès/erreur -->
  <div
    v-if="notification.show"
    :class="[
      'fixed top-4 right-4 p-4 rounded-md shadow-lg z-50 max-w-sm',
      notification.type === 'success' 
        ? 'bg-green-600 text-white' 
        : 'bg-red-600 text-white'
    ]"
  >
    <div class="flex items-center space-x-2">
      <CheckCircleIcon v-if="notification.type === 'success'" class="w-5 h-5" />
      <XCircleIcon v-else class="w-5 h-5" />
      <span class="text-sm font-medium">{{ notification.message }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { 
  PrinterIcon, 
  ChevronDownIcon,
  BusIcon,
  GiftIcon,
  StarIcon,
  ArrowDownTrayIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/vue/24/outline';
import { printService } from '@/services/printService';

interface Props {
  travelId: number;
  reservationNumber: number;
  variant?: 'primary' | 'secondary';
  label?: string;
  showLabel?: boolean;
  showDropdown?: boolean;
  tooltip?: string;
}

interface Emits {
  (e: 'print', ticketType: string): void;
  (e: 'download'): void;
  (e: 'error', error: string): void;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'secondary',
  label: 'Imprimer',
  showLabel: true,
  showDropdown: false,
  tooltip: 'Imprimer le ticket'
});

const emit = defineEmits<Emits>();

// État du composant
const loading = ref(false);
const showDropdownMenu = ref(false);
const notification = ref({
  show: false,
  type: 'success' as 'success' | 'error',
  message: ''
});

// Fermer le menu déroulant en cliquant ailleurs
document.addEventListener('click', () => {
  showDropdownMenu.value = false;
});

// Fonction d'impression
const handlePrint = async (ticketType: 'bus' | 'bonus' | 'fidelity' = 'bus') => {
  console.log('🖨️ [PrintTicketButton] handlePrint - Début');
  console.log('🖨️ [PrintTicketButton] handlePrint - Travel ID:', props.travelId);
  console.log('🖨️ [PrintTicketButton] handlePrint - Reservation Number:', props.reservationNumber);
  console.log('🖨️ [PrintTicketButton] handlePrint - Ticket Type:', ticketType);
  
  // Protection contre les clics multiples
  if (loading.value) {
    console.log('⚠️ [PrintTicketButton] handlePrint - Impression déjà en cours, ignoré');
    return;
  }
  
  loading.value = true;
  showDropdownMenu.value = false;
  
  try {
    const result = await printService.printCustomerTicket(
      props.travelId,
      props.reservationNumber,
      ticketType
    );
    
    if (result.success) {
      showNotification('success', 'Ticket imprimé avec succès');
      emit('print', ticketType);
    } else {
      throw new Error(result.message || 'Erreur lors de l\'impression');
    }
  } catch (error: any) {
    console.error('❌ [PrintTicketButton] handlePrint - Erreur:', error);
    showNotification('error', error.message || 'Erreur lors de l\'impression du ticket');
    emit('error', error.message || 'Erreur lors de l\'impression du ticket');
  } finally {
    loading.value = false;
  }
};

// Fonction de téléchargement
const handleDownload = async () => {
  console.log('📥 [PrintTicketButton] handleDownload - Début');
  
  loading.value = true;
  showDropdownMenu.value = false;
  
  try {
    await printService.downloadTicket(
      props.travelId,
      props.reservationNumber,
      'bus' // Type par défaut pour le téléchargement
    );
    
    showNotification('success', 'Ticket téléchargé avec succès');
    emit('download');
  } catch (error: any) {
    console.error('❌ [PrintTicketButton] handleDownload - Erreur:', error);
    showNotification('error', error.message || 'Erreur lors du téléchargement');
    emit('error', error.message || 'Erreur lors du téléchargement');
  } finally {
    loading.value = false;
  }
};

// Fonction pour afficher les notifications
const showNotification = (type: 'success' | 'error', message: string) => {
  notification.value = {
    show: true,
    type,
    message
  };
  
  // Masquer la notification après 3 secondes
  setTimeout(() => {
    notification.value.show = false;
  }, 3000);
};
</script>

<style scoped>
/* Animation pour la notification */
.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from,
.notification-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
