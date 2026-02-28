<template>
  <div class="p-6">
    <BaseTable
      title="Destinations"
      subtitle="Gestion des villes et tarifs de transport"
      :columns="columns"
      :data="destinations"
      :actions="actions"
      @add="openAddModal"
      @action="handleAction"
    >
      <template #classic_price="{ value }">
        <span class="text-green-400 font-medium">{{ formatCurrency(value) }}</span>
      </template>
      
      <template #vip_price="{ value }">
        <span v-if="value > 0" class="text-purple-400 font-medium">{{ formatCurrency(value) }}</span>
        <span v-else class="text-gray-500">-</span>
      </template>
      
      <template #toll="{ value }">
        <span v-if="value > 0" class="text-orange-400">{{ formatCurrency(value) }}</span>
        <span v-else class="text-gray-500">-</span>
      </template>
    </BaseTable>
    
    <!-- Add/Edit Modal -->
    <BaseModal
      :show="showModal"
      :title="editingDestination ? 'Modifier la destination' : 'Nouvelle destination'"
      @close="closeModal"
      @confirm="saveDestination"
    >
      <DestinationForm
        ref="formRef"
        :destination="editingDestination"
        @submit="saveDestination"
      />
    </BaseModal>
    
    <!-- Delete Modal -->
    <BaseModal
      :show="showDeleteModal"
      title="Supprimer la destination"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @close="showDeleteModal = false"
      @confirm="confirmDelete"
    >
      <p class="text-gray-300">
        Êtes-vous sûr de vouloir supprimer la destination 
        <strong class="text-white">{{ deletingDestination?.city }}</strong> ?
      </p>
      <p class="text-red-400 text-sm mt-2">Cette action est irréversible.</p>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { PencilIcon, TrashIcon } from '@heroicons/vue/24/outline';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import DestinationForm from '@/components/forms/DestinationForm.vue';
import { useTravelStore } from '@/stores/travel';
import type { Destination, TableColumn } from '@/types';

const travelStore = useTravelStore();

const showModal = ref(false);
const showDeleteModal = ref(false);
const editingDestination = ref<Destination | undefined>();
const deletingDestination = ref<Destination | undefined>();
const formRef = ref();

const destinations = computed(() => travelStore.destinations);

const columns: TableColumn[] = [
  { key: 'code', label: 'Code', sortable: true, width: 'w-20' },
  { key: 'city', label: 'Ville', sortable: true },
  { key: 'phone', label: 'Téléphone', width: 'w-32' },
  { key: 'toll', label: 'Peage', width: 'w-24' },
  { key: 'classic_price', label: 'Tarif classique', sortable: true, width: 'w-32' },
  { key: 'vip_price', label: 'Tarif VIP', sortable: true, width: 'w-32' },
];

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

const openAddModal = () => {
  editingDestination.value = undefined;
  showModal.value = true;
};

const openEditModal = (destination: Destination) => {
  editingDestination.value = destination;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingDestination.value = undefined;
};

const openDeleteModal = (destination: Destination) => {
  deletingDestination.value = destination;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (deletingDestination.value) {
    try {
      await travelStore.deleteDestination(deletingDestination.value.id);
      showDeleteModal.value = false;
      deletingDestination.value = undefined;
    } catch (error) {
      
      alert('Erreur lors de la suppression de la destination');
    }
  }
};

const saveDestination = async (formData?: any) => {
  try {
    // Si les données ne sont pas fournies, les récupérer depuis le formulaire
    let dataToSave = formData;
    if (!dataToSave && formRef.value) {
      console.log('📝 [DestinationsView] saveDestination - Récupération des données depuis le formulaire');
      dataToSave = formRef.value.getFormData();
    }
    
    console.log('💾 [DestinationsView] saveDestination - Données du formulaire:', dataToSave);
    console.log('💾 [DestinationsView] saveDestination - Mode édition:', !!editingDestination.value);
    console.log('💾 [DestinationsView] saveDestination - ID destination:', editingDestination.value?.id);
    
    if (!dataToSave) {
      throw new Error('Aucune donnée du formulaire disponible');
    }
    
    if (editingDestination.value) {
      console.log('✏️ [DestinationsView] saveDestination - Mode UPDATE');
      await travelStore.updateDestination(editingDestination.value.id, dataToSave);
    } else {
      console.log('➕ [DestinationsView] saveDestination - Mode CREATE');
      await travelStore.addDestination(dataToSave);
    }
    
    console.log('✅ [DestinationsView] saveDestination - Succès, fermeture du modal');
    closeModal();
  } catch (error) {
    console.error('❌ [DestinationsView] saveDestination - Erreur:', error);
    alert('Erreur lors de la sauvegarde de la destination');
  }
};

const handleAction = ({ action, item }: { action: string; item: Destination }) => {
  switch (action) {
    case 'edit':
      openEditModal(item);
      break;
    case 'delete':
      openDeleteModal(item);
      break;
  }
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Charger les données au montage du composant
onMounted(async () => {
  console.log('🔍 [DestinationsView] onMounted - Début du chargement');
  try {
    console.log('🔄 [DestinationsView] onMounted - Appel de fetchDestinations...');
    await travelStore.fetchDestinations();
    console.log('✅ [DestinationsView] onMounted - Destinations chargées:', destinations.value.length);
    console.log('✅ [DestinationsView] onMounted - Destinations:', destinations.value);
  } catch (error) {
    console.error('❌ [DestinationsView] onMounted - Erreur:', error);
  }
  console.log('🏁 [DestinationsView] onMounted - Terminé');
});
</script>
