<template>
  <div id="app" class="tms-window">
    <!-- Auth Layout -->
    <div v-if="!authStore.isAuthenticated">
      <router-view />
    </div>
    
    <!-- Main TMS Layout -->
    <div v-else style="display: flex; flex-direction: column; height: 100vh;" @click="showFileMenu = false">
      <!-- Title Bar -->
      <div class="tms-title-bar">
        <div style="display: flex; align-items: center; gap: 1rem;">
          <h1 style="font-size: 1.125rem; font-weight: 600;">TMS</h1>
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-left: auto;">
            <span style="color: #d1d5db; font-size: 0.875rem;">
              {{ authStore.user?.name || 'Utilisateur' }}
            </span>
            <button 
              @click="handleLogout"
              style="
                background-color: #dc2626; 
                color: white; 
                border: none; 
                padding: 0.25rem 0.75rem; 
                border-radius: 0.375rem; 
                font-size: 0.75rem; 
                cursor: pointer;
                transition: background-color 0.2s;
              "
              onmouseover="this.style.backgroundColor='#b91c1c'"
              onmouseout="this.style.backgroundColor='#dc2626'"
            >
              Déconnexion
            </button>
          </div>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button style="width: 1rem; height: 1rem; background-color: #4b5563; border-radius: 0.125rem;"></button>
          <button style="width: 1rem; height: 1rem; background-color: #4b5563; border-radius: 0.125rem;"></button>
          <button style="width: 1rem; height: 1rem; background-color: #dc2626; border-radius: 0.125rem;"></button>
        </div>
      </div>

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
        <span class="tms-menu-item">Actions</span>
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
        <div style="font-size: 0.875rem;">
          TMS v1.0.0
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import NavigationTabs from '@/components/layout/NavigationTabs.vue';

const authStore = useAuthStore();
const router = useRouter();
const showFileMenu = ref(false);

onMounted(() => {
  authStore.initAuth();
});

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style>
/* Reset et styles de base */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #f3f4f6;
}

#app {
  height: 100vh;
  overflow: hidden;
}

/* Styles TMS */
.tms-window {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.tms-title-bar {
  background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
  color: white;
  padding: 0.5rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #374151;
  user-select: none;
  -webkit-app-region: drag;
}

.tms-menu-bar {
  background-color: #374151;
  border-bottom: 1px solid #4b5563;
  padding: 0 1rem;
  display: flex;
  gap: 2rem;
  user-select: none;
}

.tms-menu-item {
  color: #d1d5db;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  border-radius: 0.375rem;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.tms-menu-item:hover {
  background-color: #4b5563;
  color: white;
}

.tms-status-bar {
  background-color: #1f2937;
  color: #d1d5db;
  padding: 0.25rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
  border-top: 1px solid #374151;
}

.tms-status-indicator {
  width: 0.5rem;
  height: 0.5rem;
  background-color: #10b981;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* Styles pour les composants */
main {
  background-color: #f9fafb;
}

/* Responsive */
@media (max-width: 768px) {
  .tms-menu-bar {
    gap: 1rem;
    padding: 0 0.5rem;
  }
  
  .tms-menu-item {
    padding: 0.375rem 0.5rem;
    font-size: 0.75rem;
  }
}
</style>
