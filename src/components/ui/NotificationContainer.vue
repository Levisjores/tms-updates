<template>
  <!-- Container pour les notifications toast -->
  <div
    aria-live="assertive"
    class="fixed inset-0 flex items-start justify-end px-4 py-6 pointer-events-none sm:p-6 z-50"
  >
    <div class="w-full flex flex-col items-end space-y-4 sm:items-end">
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
import { storeToRefs } from 'pinia';
import { useNotificationStore } from '@/stores/notification';
import NotificationToast from './NotificationToast.vue';

const notificationStore = useNotificationStore();

// Utiliser storeToRefs pour préserver la réactivité
const { notifications } = storeToRefs(notificationStore);

// Fonction pour supprimer une notification
const removeNotification = (id: string) => {
  notificationStore.removeNotification(id);
};
</script>

