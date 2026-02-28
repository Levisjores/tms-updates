<template>
  <div class="p-6">
    <!-- Barre de recherche personnalisée -->
    <div class="mb-6">
      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Rechercher un chauffeur (nom, prénom, permis)..."
          class="w-full px-4 py-3 pl-12 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          @input="debouncedSearch"
        />
        <div class="absolute left-4 top-3.5">
          <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <button v-if="searchQuery" @click="clearSearch" class="absolute right-4 top-3.5 text-gray-400 hover:text-gray-300">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <p v-if="searchQuery" class="mt-2 text-sm text-gray-400">
        {{ drivers.length }} résultat{{ drivers.length > 1 ? 's' : '' }} trouvé{{ drivers.length > 1 ? 's' : '' }}
      </p>
    </div>

    <!-- Sélecteur de nombre d'éléments par page -->
    <div class="mb-4 flex justify-end">
      <PageSizeSelector
        v-model="perPage"
        @update:modelValue="loadDrivers"
      />
    </div>

    <BaseTable
      title="Chauffeurs"
      subtitle="Gestion des conducteurs"
      :columns="columns"
      :data="drivers"
      :actions="actions"
      :searchable="false"
      @add="openAddModal"
      @action="handleAction"
    >
      <template #name="{ item }">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center">
            <span class="text-white font-medium">{{ item.name?.charAt(0) || '?' }}</span>
          </div>
          <div>
            <p class="font-medium text-white">{{ item.full_name || `${item.name} ${item.first_name || ''}`.trim() }}</p>
            <p class="text-xs text-gray-400">ID: {{ item.id }}</p>
          </div>
        </div>
      </template>
      
      <template #license_number="{ value }">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {{ value }}
        </span>
      </template>
      
      <template #created_at="{ value }">
        <span class="text-gray-300">{{ formatDate(value) }}</span>
      </template>
    </BaseTable>
    
    <!-- Add/Edit Modal -->
    <BaseModal
      :show="showModal"
      :title="editingDriver ? 'Modifier le chauffeur' : 'Nouveau chauffeur'"
      @close="closeModal"
      @confirm="handleModalConfirm"
    >
      <DriverForm
        ref="formRef"
        :driver="editingDriver"
        @submit="saveDriver"
      />
    </BaseModal>
    
    <!-- Delete Modal -->
    <BaseModal
      :show="showDeleteModal"
      title="Supprimer le chauffeur"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @close="showDeleteModal = false"
      @confirm="confirmDelete"
    >
      <p class="text-gray-300">
        Êtes-vous sûr de vouloir supprimer le chauffeur 
        <strong class="text-white">{{ deletingDriver?.full_name || `${deletingDriver?.name} ${deletingDriver?.first_name || ''}`.trim() }}</strong> ?
      </p>
      <p class="text-red-400 text-sm mt-2">Cette action est irréversible.</p>
    </BaseModal>

    <!-- Notifications Toast -->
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
import { PencilIcon, TrashIcon } from '@heroicons/vue/24/outline';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import DriverForm from '@/components/forms/DriverForm.vue';
import PageSizeSelector from '@/components/ui/PageSizeSelector.vue';
import NotificationToast from '@/components/ui/NotificationToast.vue';
import { driverService } from '@/services/driverService';
import { useNotifications } from '@/composables/useNotifications';
import type { Driver, TableColumn } from '@/types';

// Système de notifications
const { notifications, success, error: notifyError, removeNotification } = useNotifications();

// État réactif
const drivers = ref<Driver[]>([]);
const loading = ref(false);
const searchQuery = ref('');
const perPage = ref(100);
const searchTimeout = ref<NodeJS.Timeout | null>(null);

// États des modales
const showModal = ref(false);
const showDeleteModal = ref(false);
const editingDriver = ref<Driver | undefined>();
const deletingDriver = ref<Driver | undefined>();
const formRef = ref();

// Configuration des colonnes
const columns: TableColumn[] = [
  { key: 'name', label: 'Nom complet', sortable: true },
  { key: 'license_number', label: 'Numéro de permis', sortable: true },
  { key: 'created_at', label: 'Date d\'ajout', sortable: true },
];

// Actions disponibles
const actions = [
  {
    name: 'edit',
    label: 'Modifier',
    icon: PencilIcon,
  },
  {
    name: 'delete',
    label: 'Supprimer',
    icon: TrashIcon,
    variant: 'danger' as const,
  },
];

// Fonctions de gestion des données
const loadDrivers = async (search?: string) => {
  loading.value = true;
  
  try {
    const response = await driverService.getDrivers({
      search: search || undefined,
      per_page: perPage.value
    });
    drivers.value = response.data;
    
    console.log('🚗 [DRIVERS] Chauffeurs chargés:', drivers.value.length);
  } catch (err: any) {
    console.error('❌ [DRIVERS] Erreur lors du chargement:', err);
    drivers.value = [];
    notifyError('Erreur de chargement', 'Impossible de charger les chauffeurs');
  } finally {
    loading.value = false;
  }
};

// Recherche avec debounce
const debouncedSearch = () => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value);
  }
  
  searchTimeout.value = setTimeout(async () => {
    await loadDrivers(searchQuery.value);
  }, 500);
};

// Effacer la recherche
const clearSearch = () => {
  searchQuery.value = '';
  loadDrivers();
};

// Formatage des dates
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Gestion des modales
const openAddModal = () => {
  editingDriver.value = undefined;
  showModal.value = true;
};

const openEditModal = (driver: Driver) => {
  editingDriver.value = driver;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingDriver.value = undefined;
  if (formRef.value) {
    formRef.value.resetForm();
  }
};

const openDeleteModal = (driver: Driver) => {
  deletingDriver.value = driver;
  showDeleteModal.value = true;
};

// Gestion de la confirmation du modal
const handleModalConfirm = async () => {
  if (formRef.value && formRef.value.handleSubmit) {
    await formRef.value.handleSubmit();
  }
};

// Actions CRUD
const saveDriver = async (formData: any) => {
  try {
    console.log('🔍 [DRIVERS] Données reçues du formulaire:', formData);
    console.log('🔍 [DRIVERS] Type des données:', typeof formData);
    console.log('🔍 [DRIVERS] Clés des données:', Object.keys(formData || {}));
    
    // Vérifier que les données sont valides
    if (!formData || !formData.name || !formData.license_number) {
      console.error('❌ [DRIVERS] Données du formulaire invalides:', formData);
      notifyError('Erreur de données', 'Les données du formulaire sont incomplètes');
      return;
    }
    
    if (editingDriver.value) {
      console.log('✏️ [DRIVERS] Mise à jour du chauffeur:', editingDriver.value.id);
      await driverService.updateDriver({
        id: editingDriver.value.id,
        ...formData
      });
      success('Chauffeur mis à jour', 'Le chauffeur a été modifié avec succès.');
    } else {
      console.log('➕ [DRIVERS] Création d\'un nouveau chauffeur');
      await driverService.createDriver(formData);
      success('Nouveau chauffeur créé', 'Le chauffeur a été ajouté avec succès.');
    }
    
    closeModal();
    await loadDrivers(); // Recharger la liste
  } catch (err: any) {
    console.error('❌ [DRIVERS] Erreur lors de la sauvegarde:', err);
    
    // Si c'est une erreur de validation, l'afficher dans le formulaire
    if (err.response?.status === 422 && err.response?.data?.errors) {
      if (formRef.value && formRef.value.setServerValidationErrors) {
        formRef.value.setServerValidationErrors(err.response.data.errors);
      }
      notifyError('Erreur de validation', 'Veuillez corriger les erreurs dans le formulaire');
    } else {
      notifyError('Erreur de sauvegarde', err.message || 'Erreur lors de la sauvegarde du chauffeur');
    }
  }
};

const confirmDelete = async () => {
  if (deletingDriver.value) {
    try {
      console.log('🗑️ [DRIVERS] Suppression du chauffeur:', deletingDriver.value.id);
      await driverService.deleteDriver(deletingDriver.value.id);
      
      success('Chauffeur supprimé', 'Le chauffeur a été supprimé avec succès.');
      
      showDeleteModal.value = false;
      deletingDriver.value = undefined;
      await loadDrivers(); // Recharger la liste
    } catch (err: any) {
      console.error('❌ [DRIVERS] Erreur lors de la suppression:', err);
      notifyError('Erreur de suppression', err.message || 'Erreur lors de la suppression du chauffeur');
    }
  }
};

// Gestion des actions de la table
const handleAction = ({ action, item }: { action: string; item: Driver }) => {
  switch (action) {
    case 'edit':
      openEditModal(item);
      break;
    case 'delete':
      openDeleteModal(item);
      break;
  }
};

// Initialisation
onMounted(async () => {
  console.log('🚗 [DRIVERS] Initialisation de la vue chauffeurs');
  await loadDrivers();
});
</script>
