<template>
  <div class="p-6">
    <!-- Sélecteur de nombre d'éléments par page -->
    <div class="mb-4 flex justify-end">
      <PageSizeSelector
        v-model="perPage"
        @update:modelValue="loadUsers"
      />
    </div>

    <BaseTable
      title="Utilisateurs"
      subtitle="Gestion des comptes utilisateurs et permissions"
      :columns="columns"
      :data="users"
      :actions="actions"
      @add="openAddModal"
      @action="handleAction"
    >
      <template #name="{ value, item }">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
            <span class="text-white font-medium">{{ value?.charAt(0) || '?' }}</span>
          </div>
          <div>
            <p class="font-medium text-white">{{ value || 'N/A' }}</p>
            <p class="text-xs text-gray-400">ID: {{ item?.id || 'N/A' }}</p>
          </div>
        </div>
      </template>
      
      <template #email="{ value }">
        <span class="text-blue-400">{{ value || 'Non renseigné' }}</span>
      </template>
      
      <template #role="{ value, item }">
        <span :class="getRoleClass(item?.role?.name || value)">
          {{ getRoleLabel(item?.role?.name || value) }}
        </span>
      </template>
      
      <template #status="{ value }">
        <span :class="getStatusClass(value)">
          {{ getStatusLabel(value) }}
        </span>
      </template>
      
      <template #last_login_at="{ value, item }">
        <span class="text-sm text-gray-400">
          {{ item?.last_login_at ? formatDate(item.last_login_at) : 'Jamais connecté' }}
        </span>
      </template>
      
      <template #created_at="{ value }">
        <span class="text-sm text-gray-400">
          {{ formatDate(value) }}
        </span>
      </template>
    </BaseTable>
    
    <!-- Add/Edit Modal -->
    <BaseModal
      :show="showModal"
      :title="editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'"
      @close="closeModal"
      @confirm="handleModalConfirm"
    >
      <UserForm
        ref="formRef"
        :user="editingUser"
        @submit="saveUser"
      />
    </BaseModal>
    
    <!-- Delete Modal -->
    <BaseModal
      :show="showDeleteModal"
      title="Supprimer l'utilisateur"
      confirm-text="Supprimer"
      confirm-variant="danger"
      @close="showDeleteModal = false"
      @confirm="confirmDelete"
    >
      <p class="text-gray-300">
        Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.
      </p>
      <div v-if="deletingUser" class="mt-4 p-3 bg-gray-800 rounded-lg">
        <p class="text-sm text-gray-400">
          <strong>Nom:</strong> {{ deletingUser.name }}<br>
          <strong>Email:</strong> {{ deletingUser.email }}<br>
          <strong>Rôle:</strong> {{ getRoleLabel(deletingUser.role) }}
        </p>
      </div>
    </BaseModal>
    
    <!-- Reset Password Modal -->
    <ResetUserPasswordModal
      :show="showResetPasswordModal"
      :user="resettingPasswordUser"
      @close="closeResetPasswordModal"
      @success="handlePasswordResetSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { PencilIcon, TrashIcon, KeyIcon } from '@heroicons/vue/24/outline';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import UserForm from '@/components/forms/UserForm.vue';
import PageSizeSelector from '@/components/ui/PageSizeSelector.vue';
import ResetUserPasswordModal from '@/components/modals/ResetUserPasswordModal.vue';
import { userService, type User, type UserCreateData, type UserUpdateData } from '@/services/userService';
import type { TableColumn } from '@/types';
import { useNotificationStore } from '@/stores/notification';

// Store de notification
const notificationStore = useNotificationStore();

// État local
const users = ref<User[]>([]);
const perPage = ref(50);
const showModal = ref(false);
const showDeleteModal = ref(false);
const showResetPasswordModal = ref(false);
const editingUser = ref<User | undefined>();
const deletingUser = ref<User | undefined>();
const resettingPasswordUser = ref<User | undefined>();
const formRef = ref();
const loading = ref(false);

// Configuration des colonnes
const columns: TableColumn[] = [
  { key: 'name', label: 'Nom', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Rôle', sortable: true },
  { key: 'status', label: 'Statut', sortable: true },
  { key: 'last_login_at', label: 'Dernière connexion', sortable: true },
  { key: 'created_at', label: 'Date de création', sortable: true },
];

// Configuration des actions
const actions = [
  { name: 'edit', label: 'Modifier', icon: PencilIcon, variant: 'primary' },
  { name: 'resetPassword', label: 'Réinitialiser mot de passe', icon: KeyIcon, variant: 'warning' },
  { name: 'delete', label: 'Supprimer', icon: TrashIcon, variant: 'danger' },
];

// Charger les utilisateurs
const loadUsers = async () => {
  try {
    loading.value = true;
    console.log('🔄 [UsersView] Chargement des utilisateurs...');

    const response = await userService.getUsers({ per_page: perPage.value });
    users.value = response.data;

    console.log('✅ [UsersView] Utilisateurs chargés:', users.value.length);
  } catch (error) {
    console.error('❌ [UsersView] Erreur lors du chargement des utilisateurs:', error);
    notificationStore.showError('Erreur lors du chargement des utilisateurs');
  } finally {
    loading.value = false;
  }
};

// Actions
const openAddModal = () => {
  editingUser.value = undefined;
  showModal.value = true;
};

const openEditModal = (user: User) => {
  editingUser.value = user;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingUser.value = undefined;
};

const openDeleteModal = (user: User) => {
  deletingUser.value = user;
  showDeleteModal.value = true;
};

const confirmDelete = async () => {
  if (deletingUser.value) {
    try {
      loading.value = true;
      console.log('🗑️ [UsersView] Suppression de l\'utilisateur:', deletingUser.value.id);
      
      await userService.deleteUser(deletingUser.value.id);
      
      // Retirer l'utilisateur de la liste locale
      const index = users.value.findIndex(u => u.id === deletingUser.value!.id);
      if (index !== -1) {
        users.value.splice(index, 1);
      }
      
      showDeleteModal.value = false;
      deletingUser.value = undefined;
      
      notificationStore.showSuccess('Utilisateur supprimé avec succès');
      console.log('✅ [UsersView] Utilisateur supprimé avec succès');
    } catch (error) {
      console.error('❌ [UsersView] Erreur lors de la suppression:', error);
      notificationStore.showError('Erreur lors de la suppression de l\'utilisateur');
    } finally {
      loading.value = false;
    }
  }
};

// Gérer la confirmation de la modal
const handleModalConfirm = () => {
  // Déclencher la soumission du formulaire
  if (formRef.value) {
    formRef.value.submitForm();
  }
};

const saveUser = async (formData: any) => {
  try {
    loading.value = true;

    if (editingUser.value) {
      // Modification d'un utilisateur existant
      console.log('✏️ [UsersView] Modification de l\'utilisateur:', editingUser.value.id);

      const updateData: UserUpdateData = {
        name: formData.name,
        first_name: formData.first_name,
        email: formData.email,
        city: formData.city,
        role_id: formData.role_id,
      };

      const updatedUser = await userService.updateUser(editingUser.value.id, updateData);

      // Mettre à jour la liste locale
      const index = users.value.findIndex(u => u.id === editingUser.value!.id);
      if (index !== -1) {
        users.value[index] = updatedUser;
      }

      notificationStore.showSuccess('Utilisateur modifié avec succès');
      console.log('✅ [UsersView] Utilisateur modifié avec succès');
    } else {
      // Création d'un nouvel utilisateur
      console.log('➕ [UsersView] Création d\'un nouvel utilisateur');

      const createData: UserCreateData = {
        name: formData.name,
        first_name: formData.first_name,
        email: formData.email,
        password: formData.password || 'password',
        city: formData.city,
        role_id: formData.role_id,
      };

      const newUser = await userService.createUser(createData);
      users.value.push(newUser);

      // Afficher le mot de passe généré si applicable
      if (formData.generatedPassword) {
        notificationStore.showSuccess(`Utilisateur créé avec succès. Mot de passe généré: ${formData.generatedPassword}`, 10000);
      } else {
        notificationStore.showSuccess('Utilisateur créé avec succès');
      }

      console.log('✅ [UsersView] Utilisateur créé avec succès');
    }

    closeModal();
  } catch (error) {
    console.error('❌ [UsersView] Erreur lors de la sauvegarde:', error);
    notificationStore.showError('Erreur lors de la sauvegarde de l\'utilisateur');
  } finally {
    loading.value = false;
  }
};

const handleAction = ({ action, item }: { action: string; item: User }) => {
  switch (action) {
    case 'edit':
      openEditModal(item);
      break;
    case 'resetPassword':
      openResetPasswordModal(item);
      break;
    case 'delete':
      openDeleteModal(item);
      break;
  }
};

const openResetPasswordModal = (user: User) => {
  resettingPasswordUser.value = user;
  showResetPasswordModal.value = true;
};

const closeResetPasswordModal = () => {
  showResetPasswordModal.value = false;
  resettingPasswordUser.value = undefined;
};

const handlePasswordResetSuccess = () => {
  notificationStore.showSuccess('Mot de passe réinitialisé avec succès');
};

// Charger les utilisateurs au montage
onMounted(() => {
  loadUsers();
});

// Fonctions utilitaires
const getRoleClass = (role: string) => {
  const classes = {
    'Super Admin': 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-200 text-red-900',
    Admin: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800',
    Chief: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800',
    Hostess: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800',
    Handling: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800',
    Accountant: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800',
  };
  return classes[role as keyof typeof classes] || classes.Admin;
};

const getRoleLabel = (role: string | { id: number; name: string; description?: string } | undefined) => {
  if (!role) return 'Aucun';
  const roleName = typeof role === 'object' ? role.name : role;
  const labels = {
    'Super Admin': 'Super Administrateur',
    Admin: 'Administrateur',
    Chief: 'Chef',
    Hostess: 'Hôtesse',
    Handling: 'Manutentionnaire',
    Accountant: 'Comptable',
  };
  return labels[roleName as keyof typeof labels] || roleName;
};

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

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

</script>

