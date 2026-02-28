<template>
  <div class="p-6">
    <!-- Filtres avancés -->
    <div class="mb-6 bg-gray-800 p-4 rounded-lg">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 items-end">

        <!-- Date -->
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Date</label>
          <input
            v-model="filters.date"
            type="date"
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="loadHandling"
            placeholder="Toutes les dates"
          />
        </div>

        <!-- Recherche -->
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Recherche</label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Numéro, client..."
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            @input="debouncedSearch"
          />
        </div>

        <!-- Type -->
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Type</label>
          <select
            v-model="filters.type"
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="loadHandling"
          >
            <option value="">Tous les types</option>
            <option value="ACC">Accompagné (ACC)</option>
            <option value="NAC">Non Accompagné (NAC)</option>
          </select>
        </div>

        <!-- Statut -->
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Statut</label>
          <select
            v-model="filters.status"
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="loadHandling"
          >
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="in_progress">En cours</option>
            <option value="completed">Terminé</option>
            <option value="cancelled">Annulé</option>
          </select>
        </div>

        <!-- Voyage -->
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Voyage</label>
          <select
            v-model="filters.travel_id"
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="loadHandling"
          >
            <option value="">Tous les voyages</option>
            <option v-for="travel in availableTravels" :key="travel.id" :value="travel.id">
              #{{ travel.number }} - {{ travel.destination?.city }} - {{ formatTravelDate(travel.departure_at) }}
            </option>
          </select>
        </div>

        <!-- Actions -->
        <div class="flex gap-2 items-center">
          <button
            @click="printHandlingManifest"
            :disabled="!canPrintManifest"
            class="px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center gap-2"
            title="Imprimer le manifeste de manutention"
          >
            🖨️ Manifeste
          </button>
          <button
            @click="resetFilters"
            class="px-3 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors text-sm"
          >
            Reset
          </button>
          <button
            @click="loadHandling"
            class="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
            :disabled="loading"
          >
            {{ loading ? '⏳' : '🔄' }}
          </button>
          <div class="flex items-center gap-1 text-xs text-gray-400">
            <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Auto-refresh
          </div>
        </div>
      </div>

      <!-- Indicateurs de filtres actifs -->
      <div v-if="hasActiveFilters" class="mt-3 flex flex-wrap gap-2">
        <span class="text-xs text-gray-400">Filtres actifs:</span>
        <span v-if="filters.date" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-900 text-blue-200">
          📅 {{ formatDate(filters.date) }}
          <button @click="filters.date = ''" class="ml-1 hover:text-blue-100">×</button>
        </span>
        <span v-if="filters.search" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-900 text-green-200">
          🔍 {{ filters.search }}
          <button @click="filters.search = ''" class="ml-1 hover:text-green-100">×</button>
        </span>
        <span v-if="filters.type" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-900 text-purple-200">
          📦 {{ filters.type }}
          <button @click="filters.type = ''" class="ml-1 hover:text-purple-100">×</button>
        </span>
        <span v-if="filters.status" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-orange-900 text-orange-200">
          📊 {{ filters.status }}
          <button @click="filters.status = ''" class="ml-1 hover:text-orange-100">×</button>
        </span>
        <span v-if="filters.travel_id" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-900 text-red-200">
          🚍 Voyage #{{ getTravelNumber(filters.travel_id) }}
          <button @click="filters.travel_id = ''" class="ml-1 hover:text-red-100">×</button>
        </span>
      </div>
    </div>

    <!-- Statistiques rapides -->
    <div class="mb-4 flex gap-4">
      <div class="bg-blue-900/50 p-3 rounded-lg">
        <div class="text-2xl font-bold text-blue-400">{{ handlingData.length }}</div>
        <div class="text-sm text-blue-300">Total manutentions</div>
      </div>
      <div class="bg-green-900/50 p-3 rounded-lg">
        <div class="text-2xl font-bold text-green-400">
          {{ handlingData.filter(h => h.type === 'ACC').length }}
        </div>
        <div class="text-sm text-green-300">Accompagnées</div>
      </div>
      <div class="bg-orange-900/50 p-3 rounded-lg">
        <div class="text-2xl font-bold text-orange-400">
          {{ handlingData.filter(h => h.type === 'NAC').length }}
        </div>
        <div class="text-sm text-orange-300">Non Accompagnés</div>
      </div>
      <div class="bg-purple-900/50 p-3 rounded-lg">
        <div class="text-2xl font-bold text-purple-400">
          {{ handlingData.filter(h => !(h.travel_id || h.travel?.id)).length }}
        </div>
        <div class="text-sm text-purple-300">En attente</div>
      </div>
    </div>

    <!-- Sélecteur de nombre d'éléments par page -->
    <div class="mb-4 flex justify-end">
      <PageSizeSelector
        v-model="filters.per_page"
        @update:modelValue="loadHandling"
      />
    </div>

    <BaseTable
      title="Manutention du Jour"
      :subtitle="`Gestion des opérations de manutention - ${formatDate(today)} - ${handlingData.length} résultat(s)`"
      :columns="columns"
      :data="handlingData"
      :loading="loading"
      :actions="actions"
      :show-pagination="true"
      :items-per-page="50"
      @add="openAddModal"
      @action="handleAction"
    >
      <template #number="{ value }">
        <span class="font-mono text-blue-400">#{{ value }}</span>
      </template>

      <template #packages="{ value }">
        <div class="text-sm">
          <div v-if="parsePackages(value)" class="space-y-1">
            <div
              v-for="item in parsePackages(value).items"
              :key="item.designation"
              class="flex justify-between"
            >
              <span>{{ item.designation }}:</span>
              <span class="font-medium">{{ item.quantity }}</span>
            </div>
          </div>
          <div v-else class="text-gray-500">
            {{ value }}
          </div>
        </div>
      </template>

      <template #amount="{ value }">
        <span class="font-mono text-green-400">{{ formatCurrency(value) }}</span>
      </template>

      <template #type="{ value }">
        <span :class="getTypeClass(value)">
          {{ getTypeLabel(value) }}
        </span>
      </template>

      <template #sender="{ value }">
        <div v-if="value" class="text-sm">
          <div class="font-medium">{{ value.full_name || value.name }}</div>
          <div v-if="value.phone" class="text-gray-400">{{ value.phone }}</div>
        </div>
        <span v-else class="text-gray-500">N/A</span>
      </template>

      <template #receiver="{ value }">
        <div v-if="value" class="text-sm">
          <div class="font-medium">{{ value.full_name || value.name }}</div>
          <div v-if="value.phone" class="text-gray-400">{{ value.phone }}</div>
        </div>
        <span v-else class="text-gray-500">N/A</span>
      </template>

      <template #handler="{ value }">
        <div v-if="value" class="text-sm">
          <div class="font-medium">{{ value.name }}</div>
        </div>
        <span v-else class="text-gray-500">N/A</span>
      </template>

      <template #travel_number="{ item }">
        <span v-if="item.travel" class="font-mono text-blue-400">#{{ item.travel.number }}</span>
        <span v-else class="text-gray-500">Non assigné</span>
      </template>

      <template #created_at="{ value }">
        <span class="text-sm text-gray-300">{{ formatDateTime(value) }}</span>
      </template>
    </BaseTable>

    <!-- Add/Edit Modal -->
    <BaseModal
      :show="showModal"
      :title="editingOperation ? 'Modifier l\'opération' : 'Nouvelle opération de manutention'"
      size="xl"
      :confirm-text="editingOperation ? 'Modifier' : 'Créer'"
      @close="closeModal"
      @confirm="handleModalConfirm"
    >
      <HandlingForm
        ref="formRef"
        :operation="editingOperation"
        @submit="saveOperation"
      />
    </BaseModal>

    <!-- Delete Modal -->
    <BaseModal
      :show="showDeleteModal"
      title="Supprimer l'opération"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @close="showDeleteModal = false"
      @confirm="confirmDelete"
    >
      <p class="text-gray-300">
        Êtes-vous sûr de vouloir supprimer cette opération de manutention ?
      </p>
      <div v-if="deletingOperation" class="mt-4 p-3 bg-gray-800 rounded-lg">
        <p class="text-sm text-gray-400">
          <strong>Numéro:</strong> #{{ deletingOperation.number }}<br>
          <strong>Type:</strong> {{ getTypeLabel(deletingOperation.type) }}<br>
          <strong>Montant:</strong> {{ formatCurrency(deletingOperation.amount) }}
        </p>
      </div>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { PencilIcon, TrashIcon, PrinterIcon } from '@heroicons/vue/24/outline';
import { useAuthStore } from '@/stores/auth';
import { useNotificationStore } from '@/stores/notification';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import HandlingForm from '@/components/forms/HandlingForm.vue';
import PageSizeSelector from '@/components/ui/PageSizeSelector.vue';
import { handlingService } from '@/services/handlingService';
import { printService } from '@/services';
import api from '@/services/api';
import type { Handling, TableColumn, HandlingFilters } from '@/types';

// Stores
const authStore = useAuthStore();
const notificationStore = useNotificationStore();

// État local
const handlingData = ref<Handling[]>([]);
const availableTravels = ref<Travel[]>([]);
const loading = ref(false);
const showModal = ref(false);
const showDeleteModal = ref(false);
const editingOperation = ref<Handling | undefined>();
const deletingOperation = ref<Handling | undefined>();
const selectedTravelId = ref<number | null>(null);
const formRef = ref<{ handleSubmit: () => void } | null>(null);

// Date du jour
const today = new Date().toISOString().split('T')[0];

// Filtres et recherche
const filters = ref<HandlingFilters & {
  date: string;
  status: string;
  travel_id: string;
}>({
  search: '',
  type: '',
  date: today, // Par défaut aujourd'hui
  status: '',
  travel_id: '',
  page: 1,
  per_page: 50
});

// Timers
let searchTimeout: NodeJS.Timeout;
let refreshInterval: NodeJS.Timeout;

// Configuration des colonnes
const columns: TableColumn[] = [
  { key: 'number', label: 'N°', sortable: true, width: '80px' },
  { key: 'packages', label: 'Colis', sortable: false },
  { key: 'amount', label: 'Montant', sortable: true, width: '120px' },
  { key: 'type', label: 'Type', sortable: true, width: '100px' },
  { key: 'sender', label: 'Expéditeur', sortable: false },
  { key: 'receiver', label: 'Destinataire', sortable: false },
  { key: 'handler', label: 'Gestionnaire', sortable: false },
  { key: 'travel_number', label: 'Voyage', sortable: true, width: '100px' },
  { key: 'created_at', label: 'Date', sortable: true, width: '120px' },
];

// Configuration des actions selon les permissions
const allActions = [
  { name: 'edit', label: 'Modifier', icon: PencilIcon, variant: 'primary', permission: 'handling.edit' },
  { name: 'print', label: 'Imprimer ticket', icon: PrinterIcon, variant: 'secondary' },
  { name: 'delete', label: 'Supprimer', icon: TrashIcon, variant: 'danger', permission: 'handling.delete' },
];

// Actions filtrées selon les rôles
const actions = computed(() => {
  return allActions.filter(action => {
    // Si pas de permission requise, toujours afficher
    if (!action.permission) return true;

    // Pour les actions nécessitant des permissions, seuls Super Admin, Admin et Chief peuvent modifier/supprimer
    if (action.permission === 'handling.edit' || action.permission === 'handling.delete') {
      return authStore.hasAnyRole(['Super Admin', 'Admin', 'Chief']);
    }

    // Par défaut, afficher l'action
    return true;
  });
});

// Fonctions utilitaires
const parsePackages = (packagesJson: string) => {
  try {
    return JSON.parse(packagesJson);
  } catch {
    return null;
  }
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0
  }).format(amount);
};

const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    filters.value.page = 1; // Reset to first page when searching
    loadHandling();
  }, 500);
};

// Chargement des données
const loadHandling = async () => {
  loading.value = true;
  try {
    // Charger toutes les manutentions avec les filtres
    // Par défaut, filtrer sur la date du jour, sauf si une autre date est explicitement sélectionnée
    const selectedDate = filters.value.date && filters.value.date !== '' ? filters.value.date : today;
    const response = await handlingService.getAllHandling({
      search: filters.value.search,
      type: filters.value.type,
      date: selectedDate,
      status: filters.value.status,
      travel_id: filters.value.travel_id ? parseInt(filters.value.travel_id) : undefined
    });
    handlingData.value = response.data || [];
  } catch (error) {
    console.error('Erreur lors du chargement des manutentions:', error);
    notificationStore.addNotification({
      type: 'error',
      title: 'Erreur',
      message: 'Impossible de charger les données de manutention'
    });
  } finally {
    loading.value = false;
  }
};

// Fonctions utilitaires pour les filtres
const hasActiveFilters = computed(() => {
  return filters.value.search ||
         filters.value.type ||
         (filters.value.date && filters.value.date !== today) ||
         filters.value.status ||
         filters.value.travel_id;
});

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const formatDateTime = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatTravelDate = (dateString: string | undefined): string => {
  if (!dateString) return 'Date non définie';
  
  try {
    const date = new Date(dateString);
    
    // Vérifier que la date est valide
    if (isNaN(date.getTime())) {
      return 'Date invalide';
    }
    
    // Formater en français : "25/12/2024 à 14:30"
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${day}/${month}/${year} à ${hours}:${minutes}`;
  } catch (error) {
    console.error('Erreur lors du formatage de la date:', error);
    return 'Date invalide';
  }
};

const getTravelNumber = (travelId: string) => {
  if (!travelId) return '';
  const travel = availableTravels.value.find(t => t.id.toString() === travelId);
  return travel?.number || travelId;
};

const loadAvailableTravels = async () => {
  try {
    const response = await travelService.getTravels({ per_page: 200 });
    availableTravels.value = response.data || [];
  } catch (error) {
    console.error('Erreur lors du chargement des voyages:', error);
  }
};

// Gestion des filtres
const resetFilters = () => {
  filters.value = {
    search: '',
    type: '',
    date: today,
    status: '',
    travel_id: '',
    page: 1,
    per_page: 50
  };
  loadHandling();
};

// Actions
const openAddModal = () => {
  editingOperation.value = undefined;
  selectedTravelId.value = null; // TODO: Sélectionner un voyage
  showModal.value = true;
};

const openEditModal = (operation: Handling) => {
  editingOperation.value = operation;
  selectedTravelId.value = operation.travel_id || operation.travel?.id || null;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingOperation.value = undefined;
  selectedTravelId.value = null;
};

const openDeleteModal = (operation: Handling) => {
  deletingOperation.value = operation;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (!deletingOperation.value) return;

  try {
    // Obtenir le travel_id (utiliser travel_id direct ou travel.id comme fallback)
    const travelId = deletingOperation.value.travel_id || deletingOperation.value.travel?.id;
    
    // Utiliser la méthode appropriée selon si la manutention a un voyage ou non
    if (travelId) {
      await handlingService.deleteHandling(travelId, deletingOperation.value.id);
    } else {
      // Supprimer une manutention sans voyage assigné
      await handlingService.deleteHandlingWithoutTravel(deletingOperation.value.number);
    }
    
    notificationStore.addNotification({
      type: 'success',
      title: 'Succès',
      message: 'Opération de manutention supprimée avec succès'
    });
    showDeleteModal.value = false;
    deletingOperation.value = undefined;
    loadHandling(); // Recharger les données
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    notificationStore.addNotification({
      type: 'error',
      title: 'Erreur',
      message: 'Impossible de supprimer l\'opération de manutention'
    });
  }
};

const saveOperation = async (formData: any) => {
  console.log('💾 [SAVE] Début de la sauvegarde avec les données:', formData);

  try {
    // S'assurer que handler_id est défini et valide
    if (!formData.handler_id || formData.handler_id === 0) {
      formData.handler_id = authStore.user?.id;
    }

    if (editingOperation.value) {
      // Modification
      const updateData = {
        id: editingOperation.value.id,
        ...formData
      };

      console.log('🔄 [UPDATE] Données de mise à jour:', updateData);

      // Utiliser la route appropriée selon le nouveau voyage sélectionné
      if (formData.travel_id) {
        // Modification avec un voyage sélectionné
        await handlingService.updateHandling(
          formData.travel_id,
          updateData
        );
      } else {
        // Modification sans voyage (utilise les routes dédiées)
        await handlingService.updateHandlingWithoutTravel(
          editingOperation.value.number,
          updateData
        );
      }

      notificationStore.addNotification({
        type: 'success',
        title: 'Succès',
        message: 'Opération de manutention modifiée avec succès'
      });
    } else {
      // Création
      if (formData.withoutTravel) {
        // Création sans voyage
        await handlingService.createHandlingWithoutTravel(formData);
        notificationStore.addNotification({
          type: 'success',
          title: 'Succès',
          message: 'Opération de manutention créée (sans voyage assigné)'
        });
      } else {
        // Création avec voyage
        if (!formData.travel_id) {
          throw new Error('Veuillez sélectionner un voyage');
        }
        await handlingService.createHandling(formData.travel_id, formData);
        notificationStore.addNotification({
          type: 'success',
          title: 'Succès',
          message: 'Opération de manutention créée avec succès'
        });
      }
    }
    closeModal();
    loadHandling(); // Recharger les données
  } catch (error: any) {
    console.error('Erreur lors de la sauvegarde:', error);
    notificationStore.addNotification({
      type: 'error',
      title: 'Erreur',
      message: error.message || 'Impossible de sauvegarder l\'opération de manutention'
    });
  }
};

// Impression des tickets de manutention
const printHandlingTicket = async (handling: Handling) => {
  console.log('🖨️ Impression du ticket de manutention:', handling);

  try {
    // Obtenir le travel_id (utiliser travel_id direct ou travel.id comme fallback)
    // Peut être null pour les manutentions sans voyage
    const travelId = handling.travel_id || handling.travel?.id || null;

    // Ouvrir le ticket de manutention - imprimer seulement ce numéro spécifique
    // Le service gère maintenant les manutentions sans voyage (travelId = null)
    await printService.openTicket(travelId, 'handling', {
      numbers: handling.number.toString()
    });

    console.log('✅ [printHandlingTicket] Service appelé avec succès');

    notificationStore.addNotification({
      type: 'success',
      title: 'Succès',
      message: `Ticket de manutention #${handling.number} ouvert`
    });

  } catch (error: any) {
    console.error('❌ [printHandlingTicket] Erreur:', error);
    notificationStore.addNotification({
      type: 'error',
      title: 'Erreur',
      message: `Impossible d'imprimer le ticket: ${error.message || 'Erreur inconnue'}`
    });
  }
};

// Impression du manifeste de manutention
const printHandlingManifest = async () => {
  try {
    console.log('🖨️ Impression du manifeste de manutention');

    // Déterminer le travel_id à utiliser
    let travelId: number | null = null;

    // Si un filtre de voyage est actif, l'utiliser
    if (filters.value.travel_id) {
      travelId = parseInt(filters.value.travel_id);
    } else {
      // Sinon, chercher le premier voyage présent dans les données affichées
      const firstHandlingWithTravel = handlingData.value.find(
        (h) => h.travel_id || h.travel?.id
      );

      if (firstHandlingWithTravel) {
        travelId = firstHandlingWithTravel.travel_id || firstHandlingWithTravel.travel?.id || null;
      }
    }

    if (!travelId) {
      notificationStore.addNotification({
        type: 'warning',
        title: 'Attention',
        message: 'Aucun voyage trouvé. Veuillez filtrer par voyage ou assigner un voyage aux manutentions.'
      });
      return;
    }

    // Télécharger le PDF en blob
    const params = new URLSearchParams();
    params.append('format', 'A4');
    params.append('orientation', 'portrait');
    
    const url = `/travels/${travelId}/slip/handling?${params.toString()}`;
    const response = await api.get(url, { responseType: 'blob' });

    // Créer un blob et une URL temporaire
    const blob = new Blob([response.data], { type: 'application/pdf' });
    
    if (blob.size === 0) {
      throw new Error('Le PDF généré est vide');
    }
    
    const blobUrl = URL.createObjectURL(blob);
    
    // Ouvrir dans une nouvelle fenêtre et déclencher l'impression
    const printWindow = window.open(blobUrl, '_blank', 'width=800,height=600');
    
    if (printWindow) {
      let printTriggered = false;
      
      printWindow.onload = () => {
        if (printTriggered) {
          console.log('⚠️ [printHandlingManifest] Impression déjà déclenchée, ignoré');
          return;
        }
        
        printTriggered = true;
        try {
          // Déclencher l'impression directement
          printWindow.print();
          console.log('✅ [printHandlingManifest] Impression lancée automatiquement');
        } catch (printError) {
          console.error('❌ [printHandlingManifest] Erreur lors du lancement de l\'impression:', printError);
          notificationStore.addNotification({
            type: 'error',
            title: 'Erreur',
            message: 'Erreur lors du lancement de l\'impression. Le PDF est ouvert dans une nouvelle fenêtre.'
          });
        }
      };
      
      printWindow.onerror = (error) => {
        console.error('❌ [printHandlingManifest] Erreur lors de l\'ouverture de la fenêtre:', error);
        notificationStore.addNotification({
          type: 'error',
          title: 'Erreur',
          message: 'Erreur lors de l\'ouverture de la fenêtre d\'impression.'
        });
      };
      
      // Nettoyer l'URL après 5 secondes
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
        console.log('🧹 [printHandlingManifest] URL nettoyée');
      }, 5000);
      
    } else {
      // Fallback si les popups sont bloqués
      console.warn('⚠️ [printHandlingManifest] Popup bloqué, téléchargement du PDF');
      
      // Créer un lien de téléchargement
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `manifeste_manutention_${travelId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(blobUrl);
      notificationStore.addNotification({
        type: 'warning',
        title: 'Popup bloqué',
        message: 'Les popups sont bloqués. Le PDF a été téléchargé.'
      });
      return;
    }

    console.log('✅ [printHandlingManifest] Manifeste envoyé à l\'imprimante avec succès');

    notificationStore.addNotification({
      type: 'success',
      title: 'Succès',
      message: 'Manifeste de manutention envoyé à l\'imprimante'
    });

  } catch (error: any) {
    console.error('❌ [printHandlingManifest] Erreur:', error);
    notificationStore.addNotification({
      type: 'error',
      title: 'Erreur',
      message: `Impossible d'imprimer le manifeste: ${error.message || 'Erreur inconnue'}`
    });
  }
};

// Computed pour vérifier si on peut imprimer le manifeste
const canPrintManifest = computed(() => {
  // Vérifier si au moins une manutention a un voyage assigné
  return handlingData.value.some((h) => h.travel_id || h.travel?.id) || !!filters.value.travel_id;
});

// Gestion de la confirmation du modal
const handleModalConfirm = async () => {
  console.log('🎯 [MODAL] Bouton de confirmation cliqué');

  // Attendre un tick pour s'assurer que le composant est monté
  await nextTick();

  console.log('🔍 [MODAL] Vérification de formRef:', formRef.value);

  if (formRef.value && typeof formRef.value.handleSubmit === 'function') {
    try {
      console.log('✅ [MODAL] Appel de handleSubmit');
      // Utiliser la méthode handleSubmit du composant HandlingForm
      formRef.value.handleSubmit();
    } catch (error) {
      console.error('❌ [MODAL] Erreur lors de la soumission du formulaire:', error);
    }
  } else {
    console.error('❌ [MODAL] Méthode handleSubmit non disponible sur le formulaire', formRef.value);
  }
};

const handleAction = ({ action, item }: { action: string; item: Handling }) => {
  switch (action) {
    case 'edit':
      openEditModal(item);
      break;
    case 'print':
      printHandlingTicket(item);
      break;
    case 'delete':
      openDeleteModal(item);
      break;
  }
};

// Fonctions utilitaires
const getTypeClass = (type: string) => {
  const classes = {
    ACC: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800',
    NAC: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800',
  };
  return classes[type as keyof typeof classes] || classes.ACC;
};

const getTypeLabel = (type: string) => {
  const labels = {
    ACC: 'Accompagné',
    NAC: 'Non Accompagné',
  };
  return labels[type as keyof typeof labels] || 'Inconnu';
};

// Fonctions de rafraîchissement automatique
const startAutoRefresh = () => {
  // Rafraîchir automatiquement toutes les 30 secondes
  refreshInterval = setInterval(() => {
    if (!loading.value && !showModal.value && !showDeleteModal.value) {
      console.log('🔄 Rafraîchissement automatique des manutentions');
      loadHandling();
    }
  }, 30000); // 30 secondes
};

const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
};

// Charger les données au montage du composant
onMounted(async () => {
  await loadAvailableTravels(); // Charger les voyages d'abord
  loadHandling(); // Puis charger les manutentions
  startAutoRefresh(); // Démarrer le rafraîchissement automatique
});

// Nettoyer les timers au démontage
onUnmounted(() => {
  stopAutoRefresh();
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
});
</script>


