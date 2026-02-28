<template>
  <div id="app" class="tms-window">
    <!-- Auth Layout (Login page) -->
    <div v-if="!authStore.isAuthenticated">
      <router-view />
      <!-- Notification Container (Toast) pour la page de login -->
      <NotificationContainer />
    </div>
    
    <!-- Main TMS Layout (Authenticated) -->
    <div v-else style="display: flex; flex-direction: column; height: 100vh;" @click="showFileMenu = false; showActionsMenu = false">
      <!-- Menu Bar -->
      <div class="tms-menu-bar">
        <div class="tms-menu-item" @click.stop="showFileMenu = !showFileMenu" style="position: relative;">
          Fichier
          <div v-if="showFileMenu" @click.stop style="
            position: absolute;
            top: 100%;
            left: 0;
            background-color: #374151;
            border: 1px solid #4b5563;
            border-radius: 0.375rem;
            padding: 0.5rem 0;
            min-width: 12rem;
            z-index: 50;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          ">
            <div class="tms-menu-item" @click="handleProfile" style="
              padding: 0.5rem 1rem;
              border-radius: 0;
            ">
              Mon profil
            </div>
            <div class="tms-menu-item" @click="handleLogout" style="
              padding: 0.5rem 1rem;
              border-radius: 0;
              color: #dc2626;
            ">
              Se déconnecter
            </div>
          </div>
        </div>
        <span class="tms-menu-item">Modifier</span>
        <div class="tms-menu-item" @click.stop="showActionsMenu = !showActionsMenu" style="position: relative;">
          Actions
          <div v-if="showActionsMenu" @click.stop class="tms-menu-dropdown">
            <div 
              v-if="!isPWAInstalled"
              class="tms-menu-item" 
              @click="handlePWAInstall"
              style="
                padding: 0.5rem 1rem;
                border-radius: 0;
              "
            >
              Installer l'application
            </div>
          </div>
        </div>
        <span class="tms-menu-item">Vue</span>
        <span class="tms-menu-item">Aide</span>
      </div>

      <!-- Navigation Tabs -->
      <NavigationTabs />
      
      <!-- Main Content -->
      <main style="flex: 1; overflow: auto;">
        <router-view />
      </main>

      <!-- Status Bar -->
      <div class="tms-status-bar">
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <div class="tms-status-indicator"></div>
          <span>Prêt</span>
        </div>
        <div style="display: flex; align-items: center; gap: 1rem; font-size: 0.875rem;">
          <span class="tms-user-name">{{ authStore.user?.name || 'Utilisateur' }}</span>
          <button
            @click="handleLogout"
            class="tms-logout-btn"
          >
            Déconnexion
          </button>
        </div>
      </div>

      <!-- PWA Install Prompt -->
      <PWAInstallPrompt />

      <!-- Notification Container (Toast) -->
      <NotificationContainer />

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import NavigationTabs from '@/components/layout/NavigationTabs.vue';
import PWAInstallPrompt from '@/components/ui/PWAInstallPrompt.vue';
import NotificationContainer from '@/components/ui/NotificationContainer.vue';
import { useSessionPersistence } from '@/composables/useSessionPersistence';
import { useAuthPersistence } from '@/composables/useAuthPersistence';
import { useSessionDebug } from '@/composables/useSessionDebug';
import { useTheme } from '@/composables/useTheme';
import { usePWA } from '@/composables/usePWA';
import { useNotificationStore } from '@/stores/notification';

const authStore = useAuthStore();
const router = useRouter();
const notificationStore = useNotificationStore();
const showFileMenu = ref(false);
const showActionsMenu = ref(false);
const { theme, applyTheme } = useTheme();
const { canInstall: canInstallPWA, isInstalled: isPWAInstalled, installPWA } = usePWA();

// S'assurer que le thème est appliqué au document
onMounted(() => {
  // Appliquer le thème initial
  applyTheme(theme.value);
});

// Initialiser la persistance de session
const { initialize: initializeSessionPersistence } = useSessionPersistence();

// Initialiser la persistance d'authentification robuste
useAuthPersistence();

// Initialiser le debug de session (en développement uniquement)
if (import.meta.env.DEV) {
  useSessionDebug();
}

// Initialiser la persistance de session au montage
onMounted(async () => {
  try {
    await initializeSessionPersistence();
  } catch (error) {
    // Erreur silencieuse
  }
});

// Déconnexion automatique lors de la fermeture de l'application
const handleBeforeUnload = async () => {
  if (authStore.isAuthenticated) {
    try {
      // Nettoyer la session sans attendre la réponse
      await authStore.logout();
    } catch (error) {
      // Erreur silencieuse lors de la fermeture
    }
  }
};

// Ajouter le listener pour la fermeture de l'application
onMounted(() => {
  window.addEventListener('beforeunload', handleBeforeUnload);
});

// Nettoyer le listener lors du démontage
onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
});

const handleProfile = () => {
  router.push('/profile');
  showFileMenu.value = false;
};

const handlePWAInstall = async () => {
  showActionsMenu.value = false;

  try {
    const success = await installPWA();
    if (success) {
      notificationStore.addNotification({
        type: 'success',
        title: 'Installation réussie',
        message: 'L\'application a été installée avec succès'
      });
    } else {
      // Si l'installation automatique n'est pas possible, afficher des instructions
      notificationStore.addNotification({
        type: 'info',
        title: 'Installation manuelle requise',
        message: 'Utilisez le menu de votre navigateur (⋮ → Installer TMS) ou l\'icône ⊕ dans la barre d\'adresse pour installer l\'application.'
      });
    }
  } catch (error) {
    console.error('Erreur lors de l\'installation PWA:', error);
    notificationStore.addNotification({
      type: 'error',
      title: 'Erreur d\'installation',
      message: 'Impossible d\'installer l\'application. Vérifiez que les conditions PWA sont remplies.'
    });
  }
};

const handleLogout = async () => {
  try {
    await authStore.logout();
    router.push('/login');
    showFileMenu.value = false;
  } catch (error) {
    // Erreur silencieuse
  }
};
</script>