<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-900 p-6">
    <div class="max-w-md w-full bg-gray-800 rounded-lg shadow p-6 text-center">
      <h1 class="text-2xl font-semibold text-white mb-2">Licence expirée</h1>
      <p class="text-gray-300 mb-6">Votre licence n'est plus valide. Veuillez la renouveler pour continuer à utiliser l'application.</p>
      <div class="space-y-2 text-sm text-gray-400 mb-6">
        <div v-if="daysRemaining !== null">Jours restants: {{ daysRemaining }}</div>
        <div v-if="expiresAt">Expiration: {{ new Date(expiresAt).toLocaleString() }}</div>
      </div>
      <div class="flex gap-3 justify-center">
        <BaseButton variant="primary" @click="goToActivation">Activer / Renouveler</BaseButton>
        <BaseButton variant="secondary" @click="logout">Se déconnecter</BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import BaseButton from '@/components/ui/BaseButton.vue';
import { useLicenseStore } from '@/stores/license';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const licenseStore = useLicenseStore();
const authStore = useAuthStore();

const daysRemaining = computed(() => licenseStore.daysRemaining);
const expiresAt = computed(() => licenseStore.licenseInfo?.expires_at || null);

const goToActivation = () => {
  router.push('/license-activation');
};

const logout = async () => {
  await authStore.logout();
  router.replace('/login');
};
</script>

<style scoped>
</style>


