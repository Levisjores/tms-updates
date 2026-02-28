<template>
  <div class="min-h-screen bg-gray-900 py-8">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- En-tête -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-100">Mon Profil</h1>
        <p class="mt-2 text-gray-400">Gérez vos informations personnelles et vos paramètres de compte</p>
      </div>

      <!-- Contenu principal -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Informations de profil -->
        <div class="lg:col-span-2">
          <div class="bg-gray-800 shadow-lg rounded-lg border border-gray-700">
            <div class="px-6 py-4 border-b border-gray-700">
              <h2 class="text-lg font-medium text-gray-100">Informations personnelles</h2>
              <p class="mt-1 text-sm text-gray-400">Mettez à jour vos informations de profil</p>
            </div>
            
            <div class="px-6 py-4">
              <UserProfileForm
                :user="authStore.user"
                :loading="loading"
                @save="handleSaveProfile"
                @cancel="handleCancel"
              />
            </div>
          </div>
        </div>

        <!-- Informations du compte -->
        <div class="lg:col-span-1">
          <div class="bg-gray-800 shadow-lg rounded-lg border border-gray-700">
            <div class="px-6 py-4 border-b border-gray-700">
              <h2 class="text-lg font-medium text-gray-100">Informations du compte</h2>
            </div>
            
            <div class="px-6 py-4 space-y-4">
              <!-- Statut du compte -->
              <div>
                <dt class="text-sm font-medium text-gray-400">Statut</dt>
                <dd class="mt-1">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900 text-green-300 border border-green-700">
                    Actif
                  </span>
                </dd>
              </div>

              <!-- Rôle -->
              <div>
                <dt class="text-sm font-medium text-gray-400">Rôle</dt>
                <dd class="mt-1 text-sm text-gray-200">
                  {{ typeof authStore.user?.role === 'object' ? authStore.user.role.name : authStore.user?.role || 'Non défini' }}
                </dd>
              </div>

              <!-- Date de création -->
              <div>
                <dt class="text-sm font-medium text-gray-400">Membre depuis</dt>
                <dd class="mt-1 text-sm text-gray-200">
                  {{ formatDate(authStore.user?.created_at) }}
                </dd>
              </div>

              <!-- Dernière connexion -->
              <div>
                <dt class="text-sm font-medium text-gray-400">Dernière connexion</dt>
                <dd class="mt-1 text-sm text-gray-200">
                  {{ (authStore.user?.last_login || authStore.user?.last_login_at) ? formatDate(authStore.user.last_login || authStore.user.last_login_at || '') : 'Jamais' }}
                </dd>
              </div>
            </div>
          </div>

          <!-- Actions rapides -->
          <div class="mt-6 bg-gray-800 shadow-lg rounded-lg border border-gray-700">
            <div class="px-6 py-4 border-b border-gray-700">
              <h2 class="text-lg font-medium text-gray-100">Actions rapides</h2>
            </div>
            
            <div class="px-6 py-4 space-y-3">
              <BaseButton
                variant="ghost"
                size="sm"
                class="w-full justify-start text-gray-300 hover:text-gray-100 hover:bg-gray-700"
                @click="handleChangePassword"
              >
                <LockClosedIcon class="w-4 h-4 mr-2" />
                Changer le mot de passe
              </BaseButton>
              
              <BaseButton
                variant="ghost"
                size="sm"
                class="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
                @click="handleLogout"
              >
                <ArrowRightOnRectangleIcon class="w-4 h-4 mr-2" />
                Se déconnecter
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de changement de mot de passe -->
    <ChangePasswordModal
      :is-open="showPasswordModal"
      @close="showPasswordModal = false"
      @success="handlePasswordChangeSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { userService } from '@/services';
import UserProfileForm from '@/components/forms/UserProfileForm.vue';
import BaseButton from '@/components/ui/BaseButton.vue';
import ChangePasswordModal from '@/components/modals/ChangePasswordModal.vue';
import { LockClosedIcon, ArrowRightOnRectangleIcon } from '@heroicons/vue/24/outline';

const router = useRouter();
const authStore = useAuthStore();

const loading = ref(false);
const showPasswordModal = ref(false);

// Formater une date
const formatDate = (dateString: string | undefined) => {
  if (!dateString) return 'Non défini';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Sauvegarder le profil
const handleSaveProfile = async (userData: any) => {
  loading.value = true;
  
  try {
    // Mettre à jour l'utilisateur via l'API
    const updatedUser = await userService.updateUser(authStore.user!.id, userData);
    
    // Mettre à jour le store
    authStore.setUser(updatedUser);
    
    // Afficher un message de succès (vous pouvez ajouter un toast ici)
    console.log('Profil mis à jour avec succès');
    
  } catch (error) {
    console.error('Erreur lors de la mise à jour du profil:', error);
    // Afficher un message d'erreur (vous pouvez ajouter un toast ici)
  } finally {
    loading.value = false;
  }
};

// Annuler les modifications
const handleCancel = () => {
  // Recharger les données utilisateur
  authStore.refreshUser();
};

// Changer le mot de passe
const handleChangePassword = () => {
  showPasswordModal.value = true;
};

// Gérer le succès du changement de mot de passe
const handlePasswordChangeSuccess = () => {
  showPasswordModal.value = false;
  // Optionnel: afficher une notification de succès
  console.log('Mot de passe modifié avec succès');
};

// Se déconnecter
const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>
