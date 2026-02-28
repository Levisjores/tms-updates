import { ref, onMounted, onUnmounted } from 'vue';

export function useAutoRefresh(refreshFn: () => Promise<void>, intervalMs: number = 30000) {
  const isEnabled = ref(true);
  const intervalId = ref<number | null>(null);
  const lastRefresh = ref<Date | null>(null);

  const startAutoRefresh = () => {
    if (intervalId.value) {
      clearInterval(intervalId.value);
    }
    
    intervalId.value = setInterval(async () => {
      if (isEnabled.value) {
        try {
          await refreshFn();
          lastRefresh.value = new Date();
        } catch (error) {
          
        }
      }
    }, intervalMs);
  };

  const stopAutoRefresh = () => {
    if (intervalId.value) {
      clearInterval(intervalId.value);
      intervalId.value = null;
    }
  };

  const toggleAutoRefresh = () => {
    isEnabled.value = !isEnabled.value;
    if (isEnabled.value) {
      startAutoRefresh();
    } else {
      stopAutoRefresh();
    }
  };

  const manualRefresh = async () => {
    try {
      await refreshFn();
      lastRefresh.value = new Date();
    } catch (error) {
      
    }
  };

  // Démarrer automatiquement
  onMounted(() => {
    if (isEnabled.value) {
      startAutoRefresh();
    }
  });

  // Nettoyer à la destruction
  onUnmounted(() => {
    stopAutoRefresh();
  });

  return {
    isEnabled,
    lastRefresh,
    startAutoRefresh,
    stopAutoRefresh,
    toggleAutoRefresh,
    manualRefresh
  };
}

