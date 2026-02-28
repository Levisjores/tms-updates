<template>
  <div class="p-6">
    <BaseTable
      title="Tickets de Fidélité"
      subtitle="Gestion des tickets de fidélité des clients"
      :columns="columns"
      :data="fidelityTickets"
      :actions="actions"
      @add="openAddModal"
      @action="handleAction"
    >
      <template #customer="{ value, item }">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
            <span class="text-white text-sm font-medium">{{ item?.customer?.name?.charAt(0) || '?' }}</span>
          </div>
          <div>
            <p class="font-medium text-white">{{ item?.customer?.name || 'N/A' }}</p>
            <p class="text-xs text-gray-400">{{ item?.customer?.phone || 'Téléphone non renseigné' }}</p>
          </div>
        </div>
      </template>

      <template #travel_number="{ value }">
        <span class="font-mono text-purple-400">#{{ value || 'N/A' }}</span>
      </template>

      <template #remaining_amount="{ value }">
        <span class="text-green-400 font-medium">{{ formatCurrency(value || 0) }}</span>
      </template>

      <template #status="{ value }">
        <span :class="getStatusClass(value)">
          {{ getStatusLabel(value) }}
        </span>
      </template>

      <template #created_at="{ value }">
        <span class="text-gray-300">{{ formatDate(value) }}</span>
      </template>
    </BaseTable>

    <!-- Add/Edit Modal -->
    <BaseModal
      :show="showModal"
      :title="editingTicket ? 'Modifier le ticket de fidélité' : 'Nouveau ticket de fidélité'"
      @close="closeModal"
      @confirm="handleModalConfirm"
    >
      <FidelityTicketForm
        ref="formRef"
        :ticket="editingTicket"
        :travel-id="selectedTravelId"
        @submit="saveTicket"
      />
    </BaseModal>

    <!-- Delete Modal -->
    <BaseModal
      :show="showDeleteModal"
      title="Supprimer le ticket de fidélité"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @close="showDeleteModal = false"
      @confirm="confirmDelete"
    >
      <p class="text-gray-300">
        Êtes-vous sûr de vouloir supprimer ce ticket de fidélité ?
      </p>
      <div v-if="deletingTicket" class="mt-4 p-3 bg-gray-800 rounded-lg">
        <p class="text-sm text-gray-400">
          <strong>Client:</strong> {{ deletingTicket.customer?.name }}<br>
          <strong>Voyage:</strong> #{{ deletingTicket.travel?.number }}<br>
          <strong>Montant restant:</strong> {{ formatCurrency(deletingTicket.remaining_amount || 0) }}
        </p>
      </div>
      <p class="text-red-400 text-sm mt-2">Cette action est irréversible.</p>
    </BaseModal>

    <!-- Notifications -->
    <div class="fixed bottom-4 right-4 z-50 space-y-2">
      <NotificationToast
        v-for="notification in notifications"
        :key="notification.id"
        :type="notification.type"
        :title="notification.title"
        :message="notification.message"
        :duration="notification.duration"
        @close="removeNotification(notification.id)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { PencilIcon, TrashIcon, EyeIcon } from '@heroicons/vue/24/outline';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import FidelityTicketForm from '@/components/forms/FidelityTicketForm.vue';
import NotificationToast from '@/components/ui/NotificationToast.vue';
import { fidelityTicketService } from '@/services/fidelityTicketService';
import { useNotifications } from '@/composables/useNotifications';
import type { FidelityTicket, TableColumn } from '@/types';

const { notifications, success, error: notifyError, removeNotification } = useNotifications();

// État local
const fidelityTickets = ref<FidelityTicket[]>([]);
const loading = ref(false);

// Modals
const showModal = ref(false);
const showDeleteModal = ref(false);
const editingTicket = ref<FidelityTicket | undefined>();
const deletingTicket = ref<FidelityTicket | undefined>();
const formRef = ref();

// ID du voyage sélectionné (à partir de la route ou du contexte)
const selectedTravelId = ref<number>(1); // TODO: Récupérer depuis la route ou le contexte

// Configuration des colonnes
const columns: TableColumn[] = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'customer', label: 'Client', sortable: true },
  { key: 'travel_number', label: 'Voyage', sortable: true, width: 'w-20' },
  { key: 'remaining_amount', label: 'Montant Restant', sortable: true, width: 'w-32' },
  { key: 'status', label: 'Statut', sortable: true, width: 'w-24' },
  { key: 'created_at', label: 'Date de Création', sortable: true, width: 'w-32' },
];

// Configuration des actions
const actions = [
  { name: 'view', label: 'Voir', icon: EyeIcon },
  { name: 'edit', label: 'Modifier', icon: PencilIcon },
  { name: 'delete', label: 'Supprimer', icon: TrashIcon, variant: 'danger' as const },
];

// Charger les tickets de fidélité
const loadFidelityTickets = async () => {
  try {
    loading.value = true;
    console.log('🎫 [FIDELITY_TICKETS] Chargement des tickets pour le voyage:', selectedTravelId.value);
    
    const response = await fidelityTicketService.getTravelFidelityTickets(selectedTravelId.value);
    fidelityTickets.value = response.data;
    
    console.log('✅ [FIDELITY_TICKETS] Tickets chargés:', fidelityTickets.value.length);
  } catch (err: any) {
    console.error('❌ [FIDELITY_TICKETS] Erreur lors du chargement:', err);
    notifyError('Erreur de chargement', err.message || 'Erreur lors du chargement des tickets');
  } finally {
    loading.value = false;
  }
};

// Formater la date
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Formater la devise
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF'
  }).format(amount);
};

// Classes de statut
const getStatusClass = (status: string) => {
  const classes = {
    'active': 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800',
    'used': 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800',
    'expired': 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800',
    'pending': 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800'
  };
  return classes[status as keyof typeof classes] || classes['pending'];
};

// Labels de statut
const getStatusLabel = (status: string) => {
  const labels = {
    'active': 'Actif',
    'used': 'Utilisé',
    'expired': 'Expiré',
    'pending': 'En attente'
  };
  return labels[status as keyof typeof labels] || status;
};

// Actions des modals
const openAddModal = () => {
  editingTicket.value = undefined;
  showModal.value = true;
};

const openEditModal = (ticket: FidelityTicket) => {
  editingTicket.value = ticket;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingTicket.value = undefined;
  if (formRef.value) {
    formRef.value.resetForm();
  }
};

const openDeleteModal = (ticket: FidelityTicket) => {
  deletingTicket.value = ticket;
  showDeleteModal.value = true;
};

// Gestion de la confirmation du modal
const handleModalConfirm = async () => {
  if (formRef.value && formRef.value.handleSubmit) {
    await formRef.value.handleSubmit();
  }
};

// Actions CRUD
const saveTicket = async (formData: any) => {
  try {
    console.log('🔍 [FIDELITY_TICKETS] Données reçues du formulaire:', formData);
    
    if (editingTicket.value) {
      console.log('✏️ [FIDELITY_TICKETS] Mise à jour du ticket:', editingTicket.value.id);
      await fidelityTicketService.updateFidelityTicket(selectedTravelId.value, {
        id: editingTicket.value.id,
        ...formData
      });
      success('Ticket mis à jour', 'Le ticket de fidélité a été modifié avec succès.');
    } else {
      console.log('➕ [FIDELITY_TICKETS] Création d\'un nouveau ticket');
      await fidelityTicketService.createFidelityTicket(selectedTravelId.value, formData);
      success('Nouveau ticket créé', 'Le ticket de fidélité a été ajouté avec succès.');
    }
    
    closeModal();
    await loadFidelityTickets(); // Recharger la liste
  } catch (err: any) {
    console.error('❌ [FIDELITY_TICKETS] Erreur lors de la sauvegarde:', err);
    
    // Si c'est une erreur de validation, l'afficher dans le formulaire
    if (err.response?.status === 422 && err.response?.data?.errors) {
      if (formRef.value && formRef.value.setServerValidationErrors) {
        formRef.value.setServerValidationErrors(err.response.data.errors);
      }
      notifyError('Erreur de validation', 'Veuillez corriger les erreurs dans le formulaire');
    } else {
      notifyError('Erreur de sauvegarde', err.message || 'Erreur lors de la sauvegarde du ticket');
    }
  }
};

const confirmDelete = async () => {
  if (deletingTicket.value) {
    try {
      console.log('🗑️ [FIDELITY_TICKETS] Suppression du ticket:', deletingTicket.value.id);
      
      await fidelityTicketService.deleteFidelityTicket(selectedTravelId.value, deletingTicket.value.id);
      success('Ticket supprimé', 'Le ticket de fidélité a été supprimé avec succès.');
      
      showDeleteModal.value = false;
      deletingTicket.value = undefined;
      await loadFidelityTickets(); // Recharger la liste
    } catch (err: any) {
      console.error('❌ [FIDELITY_TICKETS] Erreur lors de la suppression:', err);
      notifyError('Erreur de suppression', err.message || 'Erreur lors de la suppression du ticket');
    }
  }
};

// Gestionnaire d'actions
const handleAction = ({ action, item }: { action: string; item: FidelityTicket }) => {
  switch (action) {
    case 'view':
      console.log('👁️ [FIDELITY_TICKETS] Visualisation du ticket:', item.id);
      // TODO: Implémenter la visualisation détaillée
      break;
    case 'edit':
      openEditModal(item);
      break;
    case 'delete':
      openDeleteModal(item);
      break;
  }
};

onMounted(async () => {
  console.log('🎫 [FIDELITY_TICKETS] Initialisation de la vue tickets de fidélité');
  await loadFidelityTickets();
});
</script>















