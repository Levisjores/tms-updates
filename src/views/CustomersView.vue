<template>
  <div class="p-6">
    <!-- toolbar : recherche et pagination -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-4 space-y-2 md:space-y-0">
      <div class="flex items-center space-x-2">
        <input
          v-model="searchQuery"
          @input="onSearchChange"
          type="text"
          placeholder="Recherche..."
          class="input w-full md:w-64"
        />
        <select v-model.number="perPage" @change="onPerPageChange" class="input w-24">
          <option :value="50">50</option>
          <option :value="100">100</option>
          <option :value="200">200</option>
          <option :value="500">500</option>
        </select>
        <span class="text-gray-400 text-sm">/ page</span>
      </div>
    </div>

    <BaseTable
      title="Clients"
      subtitle="Gestion de la base de données clients"
      :columns="columns"
      :data="customers"
      :actions="actions"
      @add="openAddModal"
      @action="handleAction"
    >
      <template #name="{ value, item }">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span class="text-white font-medium">{{ value?.charAt(0) || '?' }}</span>
          </div>
          <div>
            <p class="font-medium text-white">{{ value || 'N/A' }}</p>
            <p class="text-xs text-gray-400">ID: {{ item?.id || 'N/A' }}</p>
          </div>
        </div>
      </template>
      
      <template #phone="{ value }">
        <span class="font-mono">{{ value || 'Non renseigné' }}</span>
      </template>
      
      <template #status="{ value }">
        <span :class="getStatusClass(value)">
          {{ getStatusLabel(value) }}
        </span>
      </template>
      
      <template #total_reservations="{ value }">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {{ value || 0 }} réservation{{ (value || 0) > 1 ? 's' : '' }}
        </span>
      </template>
    </BaseTable>

    <!-- no results message -->
    <div v-if="!loading && searchQuery && customers.length === 0" class="text-center py-4 text-gray-400">
      <p>Aucun client trouvé pour "{{ searchQuery }}".</p>
    </div>

    <!-- notice when search may be truncated -->
    <p v-if="searchQuery && customers.length >= perPage" class="text-sm text-gray-400 mt-2">
      Résultats limités à {{ perPage }} éléments. Affinez votre recherche pour voir d'autres résultats.
    </p>
    
    <!-- Add/Edit Modal -->
    <BaseModal
      :show="showModal"
      :title="editingCustomer ? 'Modifier le client' : 'Nouveau client'"
      @close="closeModal"
      @confirm="saveCustomer"
    >
      <CustomerForm
        ref="formRef"
        :customer="editingCustomer"
        @submit="saveCustomer"
      />
    </BaseModal>
    
    <!-- Delete Modal -->
    <BaseModal
      :show="showDeleteModal"
      title="Supprimer le client"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @close="showDeleteModal = false"
      @confirm="confirmDelete"
    >
      <p class="text-gray-300">
        Êtes-vous sûr de vouloir supprimer ce client ? Cette action supprimera également toutes ses réservations.
      </p>
      <div v-if="deletingCustomer" class="mt-4 p-3 bg-gray-800 rounded-lg">
        <p class="text-sm text-gray-400">
          <strong>Nom:</strong> {{ deletingCustomer.name }}<br>
          <strong>Téléphone:</strong> {{ deletingCustomer.phone || 'Non renseigné' }}
        </p>
      </div>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { PencilIcon, TrashIcon } from '@heroicons/vue/24/outline';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import CustomerForm from '@/components/forms/CustomerForm.vue';
import { customerService } from '@/services/customerService';
import type { Customer, TableColumn } from '@/types';

// État local
const customers = ref<Customer[]>([]);
const showModal = ref(false);
const showDeleteModal = ref(false);
const editingCustomer = ref<Customer | undefined>();
const deletingCustomer = ref<Customer | undefined>();
const formRef = ref();
const loading = ref(false);

// nouveaux contrôles UI
const searchQuery = ref('');
const perPage = ref(200);
const searchTimeout = ref<NodeJS.Timeout | null>(null);

// Configuration des colonnes
const columns: TableColumn[] = [
  { key: 'name', label: 'Nom', sortable: true },
  { key: 'phone', label: 'Téléphone', sortable: true },
  { key: 'status', label: 'Statut', sortable: true },
  { key: 'total_reservations', label: 'Réservations', sortable: true },
  { key: 'created_at', label: 'Date d\'inscription', sortable: true },
];

// Configuration des actions
const actions = [
  { name: 'edit', label: 'Modifier', icon: PencilIcon, variant: 'primary' },
  { name: 'delete', label: 'Supprimer', icon: TrashIcon, variant: 'danger' },
];

// Actions
const openAddModal = () => {
  editingCustomer.value = undefined;
  showModal.value = true;
};

const openEditModal = (customer: Customer) => {
  editingCustomer.value = customer;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingCustomer.value = undefined;
};

const openDeleteModal = (customer: Customer) => {
  deletingCustomer.value = customer;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (deletingCustomer.value) {
    try {
      await customerService.deleteCustomer(deletingCustomer.value.id);
      const index = customers.value.findIndex(c => c.id === deletingCustomer.value!.id);
      if (index !== -1) {
        customers.value.splice(index, 1);
      }
      showDeleteModal.value = false;
      deletingCustomer.value = undefined;
    } catch (error) {
      console.error('Erreur lors de la suppression du client:', error);
      alert('Erreur lors de la suppression du client');
    }
  }
};

const saveCustomer = async (formData: any) => {
  try {
    if (editingCustomer.value) {
      // Mettre à jour un client existant
      const updateData = {
        id: editingCustomer.value.id,
        ...formData
      };
      const updatedCustomer = await customerService.updateCustomer(updateData);
      const index = customers.value.findIndex(c => c.id === editingCustomer.value!.id);
      if (index !== -1) {
        customers.value[index] = updatedCustomer;
      }
    } else {
      // Créer un nouveau client
      const newCustomer = await customerService.createCustomer(formData);
      customers.value.unshift(newCustomer);
    }
    closeModal();
  } catch (error) {
    console.error('Erreur lors de la sauvegarde du client:', error);
    alert('Erreur lors de la sauvegarde du client');
  }
};

const handleAction = ({ action, item }: { action: string; item: Customer }) => {
  switch (action) {
    case 'edit':
      openEditModal(item);
      break;
    case 'delete':
      openDeleteModal(item);
      break;
  }
};

// Fonctions utilitaires
const getStatusClass = (status: string) => {
  const classes = {
    active: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800',
    inactive: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800',
    blocked: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800',
  };
  return classes[status as keyof typeof classes] || classes.inactive;
};

const getStatusLabel = (status: string) => {
  const labels = {
    active: 'Actif',
    inactive: 'Inactif',
    blocked: 'Bloqué',
  };
  return labels[status as keyof typeof labels] || 'Inconnu';
};

// Fonction pour charger les clients (peut accepter filtre et pagination)
const loadCustomers = async () => {
  try {
    loading.value = true;
    const filters: any = {};
    if (searchQuery.value.trim()) {
      filters.search = searchQuery.value.trim();
    }
    if (perPage.value) {
      filters.per_page = perPage.value;
    }
    const response = await customerService.getCustomers(filters);
    customers.value = response.data;
  } catch (error) {
    console.error('Erreur lors du chargement des clients:', error);
    alert('Erreur lors du chargement des clients');
  } finally {
    loading.value = false;
  }
};

// gestion des changements de recherche / pagination avec debounce
const onSearchChange = () => {
  if (searchTimeout.value) clearTimeout(searchTimeout.value);
  searchTimeout.value = setTimeout(() => {
    loadCustomers();
  }, 300);
};

const onPerPageChange = () => {
  // recharge immédiatement au changement de page
  loadCustomers();
};

// Charger les données au montage du composant
onMounted(async () => {
  await loadCustomers();
});
</script>

