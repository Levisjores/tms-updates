<template>
  <div class="p-6">
    <BaseTable
      title="Véhicules"
      subtitle="Gestion de la flotte de véhicules"
      :columns="columns"
      :data="vehicles"
      :actions="actions"
      @add="openAddModal"
      @action="handleAction"
    >
      <template #class_code="{ value }">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
              :class="getClassCodeStyle(value)">
          {{ getClassCodeLabel(value) }}
        </span>
      </template>
      
      <template #seat_count="{ value }">
        <span class="text-gray-300">{{ formatNumber(value) }} places</span>
      </template>
    </BaseTable>
    
    <!-- Add/Edit Modal -->
    <BaseModal
      :show="showModal"
      :title="editingVehicle ? 'Modifier le véhicule' : 'Nouveau véhicule'"
      @close="closeModal"
      @confirm="saveVehicle"
    >
      <VehicleForm
        ref="formRef"
        :vehicle="editingVehicle"
        @submit="saveVehicle"
      />
    </BaseModal>
    
    <!-- Delete Modal -->
    <BaseModal
      :show="showDeleteModal"
      title="Supprimer le véhicule"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @close="showDeleteModal = false"
      @confirm="confirmDelete"
    >
      <p class="text-gray-300">
        Êtes-vous sûr de vouloir supprimer le véhicule 
        <strong class="text-white">{{ deletingVehicle?.name }}</strong> 
        ({{ deletingVehicle?.reg_number }}) ?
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
import VehicleForm from '@/components/forms/VehicleForm.vue';
import { useTravelStore } from '@/stores/travel';
import type { Vehicle, TableColumn } from '@/types';

const travelStore = useTravelStore();

const showModal = ref(false);
const showDeleteModal = ref(false);
const editingVehicle = ref<Vehicle | undefined>();
const deletingVehicle = ref<Vehicle | undefined>();
const formRef = ref();

const vehicles = computed(() => travelStore.vehicles);

// Fonctions helper pour l'affichage des classes
const getClassCodeLabel = (value: string | number) => {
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

const getClassCodeStyle = (value: string | number) => {
  switch (String(value)) {
    case '1':
    case 'CLS':
      return 'bg-blue-900 text-blue-300 border border-blue-700';
    case '2':
    case 'VIP':
      return 'bg-purple-900 text-purple-300 border border-purple-700';
    case '3':
    case 'EXP':
      return 'bg-green-900 text-green-300 border border-green-700';
    default:
      return 'bg-gray-900 text-gray-300 border border-gray-700';
  }
};

const columns: TableColumn[] = [
  { key: 'name', label: 'Nom', sortable: true },
  { key: 'reg_number', label: 'Immatriculation', sortable: true, width: 'w-32' },
  { key: 'seat_count', label: 'Sièges', sortable: true, width: 'w-20' },
  { key: 'class_code', label: 'Classe', sortable: true, width: 'w-24' },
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
  editingVehicle.value = undefined;
  showModal.value = true;
};

const openEditModal = (vehicle: Vehicle) => {
  editingVehicle.value = vehicle;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingVehicle.value = undefined;
};

const openDeleteModal = (vehicle: Vehicle) => {
  deletingVehicle.value = vehicle;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (deletingVehicle.value) {
    try {
      await travelStore.deleteVehicle(deletingVehicle.value.id);
      showDeleteModal.value = false;
      deletingVehicle.value = undefined;
    } catch (error) {
      
      alert('Erreur lors de la suppression du véhicule');
    }
  }
};

const saveVehicle = async (formData?: any) => {
  try {
    // Si les données ne sont pas fournies, les récupérer depuis le formulaire
    let dataToSave = formData;
    if (!dataToSave && formRef.value) {
      console.log('📝 [VehiclesView] saveVehicle - Récupération des données depuis le formulaire');
      dataToSave = formRef.value.getFormData();
    }
    
    console.log('💾 [VehiclesView] saveVehicle - Données du formulaire:', dataToSave);
    console.log('💾 [VehiclesView] saveVehicle - Mode édition:', !!editingVehicle.value);
    console.log('💾 [VehiclesView] saveVehicle - ID véhicule:', editingVehicle.value?.id);
    
    if (!dataToSave) {
      throw new Error('Aucune donnée du formulaire disponible');
    }
    
    if (editingVehicle.value) {
      console.log('✏️ [VehiclesView] saveVehicle - Mode UPDATE');
      await travelStore.updateVehicle(editingVehicle.value.id, dataToSave);
    } else {
      console.log('➕ [VehiclesView] saveVehicle - Mode CREATE');
      await travelStore.addVehicle(dataToSave);
    }
    
    console.log('✅ [VehiclesView] saveVehicle - Succès, fermeture du modal');
    closeModal();
  } catch (error) {
    console.error('❌ [VehiclesView] saveVehicle - Erreur:', error);
    alert('Erreur lors de la sauvegarde du véhicule');
  }
};

const handleAction = ({ action, item }: { action: string; item: Vehicle }) => {
  switch (action) {
    case 'edit':
      openEditModal(item);
      break;
    case 'delete':
      openDeleteModal(item);
      break;
  }
};

// Charger les données au montage du composant
onMounted(async () => {
  try {
    await travelStore.fetchVehicles();
  } catch (error) {
    
  }
});

// Fonctions utilitaires
const formatNumber = (value: number) => {
  return new Intl.NumberFormat('fr-FR').format(value);
};

const formatVehicleName = (vehicle: any) => {
  return `${vehicle.name} (${vehicle.reg_number})`;
};
</script>
