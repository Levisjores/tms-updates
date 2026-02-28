<template>
  <div class="login-container">
    <div class="login-background">
      <div class="login-pattern"></div>
    </div>
    
    <div class="login-card fade-in">
      <!-- Header -->
      <div class="login-header">
        <div class="login-logo">
          <div class="logo-icon">
            <img :src="logoUrl" alt="Logo" style="width:48px;height:48px;object-fit:contain;" />
          </div>
          <h1 class="login-title">TMS</h1>
        </div>
        <p class="login-subtitle">GALAXIE - TMS</p>
        <p class="login-description">Connectez-vous à votre compte</p>
      </div>
      
      <!-- Form -->
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label class="form-label">Nom d'utilisateur</label>
          <div class="input-group">
            <div class="input-icon">
              <UserIcon />
            </div>
            <input
              v-model="username"
              type="text"
              required
              placeholder="admin"
              class="form-input"
              :class="{ 'error': error }"
            />
            <div class="input-suffix">
              @galaxie.cm
            </div>
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">Mot de passe</label>
          <div class="input-group">
            <div class="input-icon">
              <LockClosedIcon />
            </div>
            <input
              v-model="form.password"
              type="password"
              required
              placeholder="••••••••"
              class="form-input"
              :class="{ 'error': error }"
            />
          </div>
        </div>
        
        <BaseButton
          type="submit"
          variant="primary"
          size="lg"
          class="login-button"
          :loading="loading"
        >
          <span v-if="!loading">Se Connecter</span>
          <span v-else>Connexion...</span>
        </BaseButton>
      </form>
      
      <!-- Error Message -->
      <div v-if="error" class="error-message slide-down">
        <div class="error-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
        <p>{{ error }}</p>
      </div>
      
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { UserIcon, LockClosedIcon } from '@heroicons/vue/24/outline';
import { useAuthStore } from '@/stores/auth';
import { useLicenseStore } from '@/stores/license';
import { config } from '@/config';
import BaseButton from '@/components/ui/BaseButton.vue';

const router = useRouter();
const authStore = useAuthStore();

const username = ref('');
const form = ref({
  email: '',
  password: '',
});

// Générer l'email complet avec @galaxie.cm
const fullEmail = computed(() => {
  return username.value ? `${username.value}@galaxie.cm` : '';
});

const loading = ref(false);
const error = ref('');

// URL du logo: variable d'env VITE_APP_LOGO_URL > backend /images/logo_galaxie.png > fallback vite.svg
const logoUrl = computed(() => {
  const override = (import.meta as any).env?.VITE_APP_LOGO_URL as string | undefined;
  if (override) return override;
  try {
    const apiBase = config.API_URL; // ex: http://localhost:8000/api
    const base = apiBase.endsWith('/api') ? apiBase.slice(0, -4) : apiBase;
    return `${base}/images/logo_galaxie.png`;
  } catch {
    return '/vite.svg';
  }
});

const handleLogin = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    console.log('🔐 Tentative de connexion...');
    // Utiliser l'email complet avec @galaxie.cm
    await authStore.login(fullEmail.value, form.value.password);
    console.log('✅ Connexion réussie, vérification de la session...');
    
    // Vérifier/synchroniser la session puis la licence
    try { 
      await authStore.verifyTokenAsync(); 
      console.log('✅ Token vérifié avec succès');
    } catch (e) {
      console.warn('⚠️ Erreur lors de la vérification du token:', e);
    }
    
    let shouldRedirect = true;
    try {
      const licenseStore = useLicenseStore();
      console.log('🔍 Vérification de la licence...');
      const status = await licenseStore.checkLicenseStatus();
      console.log('📋 Statut de la licence:', status);
      
      if (!status.valid) {
        shouldRedirect = false;
        if (status.requires_activation) {
          console.log('➡️ Redirection vers activation de licence');
          return router.replace('/license-activation');
        }
        if (status.requires_renewal || status.status === 'expired') {
          console.log('➡️ Redirection vers renouvellement de licence');
          return router.replace('/license-expired');
        }
        console.log('➡️ Redirection vers activation de licence (défaut)');
        return router.replace('/license-activation');
      }
    } catch (licenseError) {
      console.warn('⚠️ Erreur lors de la vérification de licence:', licenseError);
      // En cas d'erreur réseau, continuer la redirection
      shouldRedirect = true;
    }
    
    if (shouldRedirect) {
      console.log('➡️ Redirection vers la page d\'accueil');
      await router.replace('/');
      console.log('✅ Redirection effectuée');
    }
  } catch (err: any) {
    console.error('❌ Erreur de connexion:', err);
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};
</script>