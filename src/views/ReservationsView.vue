<template>
  <div class="p-6">
    <!-- Sélecteur de nombre d'éléments par page -->
    <div class="mb-4 flex justify-end">
      <PageSizeSelector
        v-model="perPage"
        @update:modelValue="loadReservations"
      />
    </div>

    <BaseTable
      title="Réservations"
      subtitle="Gestion des réservations de voyage - Les réservations sont automatiquement assignées au voyage lors de leur création"
      :columns="columns"
      :data="reservations"
      :actions="actions"
      @add="openAddModal"
      @action="handleAction"
    >
      <template #number="{ value }">
        <span class="font-mono text-blue-400 font-medium">#{{ value || 'N/A' }}</span>
      </template>
      
      <template #customer_name="{ value, item }">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <span class="text-white text-sm font-medium">{{ item?.customer_name?.charAt(0) || '?' }}</span>
          </div>
          <div>
            <p class="font-medium text-white">{{ value || 'N/A' }}</p>
            <p class="text-xs text-gray-400">{{ item?.customer_phone || 'Téléphone non renseigné' }}</p>
          </div>
        </div>
      </template>
      
      <template #travel_number="{ value }">
        <span class="font-mono text-blue-400">#{{ value || 'N/A' }}</span>
      </template>
      
      <template #seat_number="{ value }">
        <span v-if="value && value !== 'N/A'" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          Siège {{ value }}
        </span>
        <span v-else class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          N/A
        </span>
      </template>
      
      <template #status="{ value }">
        <span v-if="value" :class="getStatusClass(value)">
          {{ getStatusLabel(value) }}
        </span>
        <span v-else class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          N/A
        </span>
      </template>
      
      <template #total_price="{ value }">
        <span class="text-green-400 font-medium">{{ formatCurrency(value) }}</span>
      </template>
    </BaseTable>
    
    <!-- Add/Edit Modal -->
    <BaseModal
      :show="showModal"
      :title="editingReservation ? 'Modifier la réservation' : 'Nouvelle réservation'"
      size="xl"
      :hide-footer="true"
      @close="closeModal"
    >
      <ReservationFormImproved
        ref="formRef"
        :reservation="editingReservation"
        @submit="saveReservation"
        @cancel="closeModal"
      />
    </BaseModal>
    
    <!-- Delete Modal -->
    <BaseModal
      :show="showDeleteModal"
      title="Supprimer la réservation"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @close="showDeleteModal = false"
      @confirm="confirmDelete"
    >
      <p class="text-gray-300">
        Êtes-vous sûr de vouloir supprimer cette réservation ? Cette action est irréversible.
      </p>
      <div v-if="deletingReservation" class="mt-4 p-3 bg-gray-800 rounded-lg">
        <p class="text-sm text-gray-400">
          <strong>Client:</strong> {{ deletingReservation.customer_name }}<br>
          <strong>Voyage:</strong> #{{ deletingReservation.travel_number }}
        </p>
      </div>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { PencilIcon, TrashIcon, PrinterIcon } from '@heroicons/vue/24/outline';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import ReservationFormImproved from '@/components/forms/ReservationFormImproved.vue';
import PageSizeSelector from '@/components/ui/PageSizeSelector.vue';
import { reservationService, printService } from '@/services';
import type { Reservation, TableColumn } from '@/types';

// État local
const reservations = ref<Reservation[]>([]);
const perPage = ref(50);
const showModal = ref(false);
const showDeleteModal = ref(false);
const editingReservation = ref<Reservation | undefined>();
const deletingReservation = ref<Reservation | undefined>();
const formRef = ref();

// Configuration des colonnes
const columns: TableColumn[] = [
  { key: 'number', label: 'Numéro', sortable: true },
  { key: 'customer_name', label: 'Client', sortable: true },
  { key: 'travel_number', label: 'Voyage', sortable: true },
  { key: 'seat_number', label: 'Siège', sortable: true },
  { key: 'status', label: 'Statut', sortable: true },
  { key: 'total_price', label: 'Prix Total', sortable: true },
  { key: 'created_at', label: 'Date de Réservation', sortable: true },
];

// Configuration des actions
const actions = [
  { name: 'print', label: 'Imprimer', icon: PrinterIcon, variant: 'primary' },
  { name: 'edit', label: 'Modifier', icon: PencilIcon, variant: 'secondary' },
  { name: 'delete', label: 'Supprimer', icon: TrashIcon, variant: 'danger' },
];


// Actions
const openAddModal = () => {
  editingReservation.value = undefined;
  showModal.value = true;
};

const openEditModal = (reservation: Reservation) => {
  editingReservation.value = reservation;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingReservation.value = undefined;
};

const openDeleteModal = (reservation: Reservation) => {
  deletingReservation.value = reservation;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (deletingReservation.value) {
    try {
      // Supprimer la réservation via l'API
      if (deletingReservation.value.travel_id) {
        await reservationService.deleteReservation(
          deletingReservation.value.travel_id,
          deletingReservation.value.number
        );
      }
      
      const index = reservations.value.findIndex(r => r.id === deletingReservation.value!.id);
      if (index !== -1) {
        reservations.value.splice(index, 1);
      }
      showDeleteModal.value = false;
      deletingReservation.value = undefined;
    } catch (error) {
      console.error('Erreur lors de la suppression de la réservation:', error);
      alert('Erreur lors de la suppression de la réservation');
    }
  }
};

const saveReservation = async (formData: any) => {
  try {
    if (!formData.travel_id) {
      alert('Veuillez sélectionner un voyage');
      return;
    }

    if (editingReservation.value && editingReservation.value.travel_id) {
      // Mise à jour d'une réservation existante
      const updatedReservation = await reservationService.updateReservation(
        editingReservation.value.travel_id,
        editingReservation.value.number,
        formData
      );
      
      const index = reservations.value.findIndex(r => r.id === editingReservation.value!.id);
      if (index !== -1) {
        reservations.value[index] = updatedReservation;
      }
    } else {
      // Création d'une nouvelle réservation
      const newReservation = await reservationService.createReservation(
        formData.travel_id,
        formData
      );
      reservations.value.push(newReservation);
    }
    
    await loadReservations();
    closeModal();
  } catch (error: any) {
    console.error('Erreur lors de la sauvegarde de la réservation:', error);
    alert(error.response?.data?.message || 'Erreur lors de la sauvegarde de la réservation');
  }
};

const handleAction = ({ action, item }: { action: string; item: Reservation }) => {
  switch (action) {
    case 'print':
      printReservationTicket(item);
      break;
    case 'edit':
      openEditModal(item);
      break;
    case 'delete':
      openDeleteModal(item);
      break;
  }
};

// Fonctions utilitaires
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0,
  }).format(amount);
};

const getStatusClass = (status: string | number) => {
  const statusStr = String(status).toLowerCase();
  const classes: Record<string, string> = {
    active: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800',
    confirmed: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800',
    delayed: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800',
    pending: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800',
    cancelled: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800',
    expired: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800',
  };
  return classes[statusStr] || classes.pending;
};

const getStatusLabel = (status: string | number) => {
  const statusStr = String(status).toLowerCase();
  const labels: Record<string, string> = {
    active: 'Active',
    confirmed: 'Confirmée',
    delayed: 'Reportée',
    pending: 'En attente',
    cancelled: 'Annulée',
    expired: 'Expirée',
  };
  return labels[statusStr] || 'Inconnu';};

// Fonction pour imprimer le ticket d'une réservation depiuis l'onglet réservation
const printReservationTicket = async (reservation: Reservation) => {
  try {
    // Vérifier que nous avons les informations nécessaires
    if (!reservation.travel_id || !reservation.number) {
      alert('Impossible d\'imprimer: informations de réservation manquantes');
      return;
    }

    console.log('🖨️ Impression du ticket de réservation:', {
      travelId: reservation.travel_id,
      reservationNumber: reservation.number
    });

    // Utiliser le service d'impression pour générer et ouvrir le ticket
    await printService.openTicket(
      reservation.travel_id,
      'bus',
      {
        format: 'A4',
        orientation: 'portrait',
        numbers: String(reservation.number) // Envoyer le numéro de la réservation
      }
    );

    console.log('✅ Ticket de réservation #' + reservation.number + ' imprimé');
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'impression du ticket:', error);
    alert('Erreur lors de l\'impression du ticket: ' + (error.message || 'Erreur inconnue'));
  }
};

// Fonction de transformation des réservations
const transformReservation = (reservation: any): Reservation => {
  // Calculer le nom complet du client
  const customerName = reservation.customer 
    ? `${reservation.customer.name || ''} ${reservation.customer.first_name || ''}`.trim() || 'N/A'
    : 'N/A';
  
  // Récupérer le numéro de voyage
  const travelNumber = reservation.travel?.number || reservation.travel_id || 'N/A';
  
  // Récupérer le numéro de réservation
  const reservationNumber = reservation.number || reservation.id || 'N/A';
  
  // Récupérer le numéro de siège
  const seatNumber = reservation.seat_number || 'N/A';
  
  // Récupérer le statut (mapping depuis l'API)
  const status = reservation.status || 'Active';
  
  // Calculer le prix total (remaining pour les réservations normales)
  const totalPrice = reservation.remaining || 0;
  
  return {
    ...reservation,
    customer_name: customerName,
    customer_phone: reservation.customer?.phone || 'N/A',
    travel_number: travelNumber,
    number: reservationNumber,
    seat_number: seatNumber,
    status: status,
    total_price: totalPrice,
  };
};

// Fonction de chargement des réservations
const loadReservations = async () => {
  try {
    const response = await reservationService.getAllReservations({ per_page: perPage.value });
    // Transformer les données pour mapper les relations
    reservations.value = (response.data || []).map(transformReservation);
  } catch (error) {
    console.error('Erreur lors du chargement des réservations:', error);
    reservations.value = [];
  }
};

// Charger les données au montage du composant
onMounted(async () => {
  await loadReservations();
});
</script>

