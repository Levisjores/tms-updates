import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
}

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref<Notification[]>([]);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newNotification: Notification = {
      id,
      duration: 5000,
      ...notification
    };
    
    notifications.value.push(newNotification);
    
    console.log('🔔 [NOTIFICATION STORE] Notification ajoutée:', newNotification);
    
    // Auto-remove after duration (except for errors which stay until manually dismissed)
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, newNotification.duration);
    }
    
    return id;
  };

  const removeNotification = (id: string) => {
    const index = notifications.value.findIndex(n => n.id === id);
    if (index > -1) {
      notifications.value.splice(index, 1);
      console.log('🔔 [NOTIFICATION STORE] Notification supprimée:', id);
    }
  };

  const clearAllNotifications = () => {
    notifications.value = [];
    console.log('🔔 [NOTIFICATION STORE] Toutes les notifications supprimées');
  };

  // Fonctions utilitaires pour les types courants
  const showSuccess = (message: string, title?: string) => {
    return addNotification({ 
      type: 'success', 
      title: title || 'Succès', 
      message 
    });
  };

  const showError = (message: string, title?: string) => {
    return addNotification({ 
      type: 'error', 
      title: title || 'Erreur', 
      message,
      duration: 0 // Les erreurs ne se ferment pas automatiquement
    });
  };

  const showInfo = (message: string, title?: string) => {
    return addNotification({ 
      type: 'info', 
      title: title || 'Information', 
      message 
    });
  };

  const showWarning = (message: string, title?: string) => {
    return addNotification({ 
      type: 'warning', 
      title: title || 'Attention', 
      message 
    });
  };

  return {
    // State
    notifications,
    
    // Actions
    addNotification,
    removeNotification,
    clearAllNotifications,
    showSuccess,
    showError,
    showInfo,
    showWarning
  };
});
