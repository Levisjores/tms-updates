import { ref, reactive, computed } from 'vue';
import type { Ref } from 'vue';

// Interface pour l'état des requêtes API
export interface ApiState<T = any> {
  data: Ref<T | null>;
  loading: Ref<boolean>;
  error: Ref<string | null>;
  success: Ref<boolean>;
}

// Interface pour les options de la requête
export interface ApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
  onFinally?: () => void;
}

/**
 * Composable pour gérer les états des requêtes API
 */
export function useApi<T = any>(options: ApiOptions = {}) {
  const data = ref<T | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const success = ref(false);

  const execute = async (apiCall: () => Promise<T>) => {
    loading.value = true;
    error.value = null;
    success.value = false;

    try {
      const result = await apiCall();
      data.value = result;
      success.value = true;
      options.onSuccess?.(result);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      error.value = errorMessage;
      options.onError?.(err);
      throw err;
    } finally {
      loading.value = false;
      options.onFinally?.();
    }
  };

  const reset = () => {
    data.value = null;
    loading.value = false;
    error.value = null;
    success.value = false;
  };

  const clearError = () => {
    error.value = null;
  };

  return {
    data,
    loading,
    error,
    success,
    execute,
    reset,
    clearError
  };
}

/**
 * Composable pour gérer plusieurs états API en parallèle
 */
export function useMultipleApi<T extends Record<string, any>>() {
  const states = reactive({} as T);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const execute = async (apiCalls: Record<keyof T, () => Promise<any>>) => {
    loading.value = true;
    error.value = null;

    try {
      const promises = Object.entries(apiCalls).map(async ([key, apiCall]) => {
        try {
          const result = await apiCall();
          states[key as keyof T] = result;
          return { key, result };
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
          states[key as keyof T] = null;
          return { key, error: errorMessage };
        }
      });

      const results = await Promise.all(promises);
      const errors = results.filter(r => 'error' in r);
      
      if (errors.length > 0) {
        error.value = `Erreurs dans ${errors.length} requête(s)`;
      }

      return results;
    } finally {
      loading.value = false;
    }
  };

  const reset = () => {
    Object.keys(states).forEach(key => {
      states[key as keyof T] = null;
    });
    loading.value = false;
    error.value = null;
  };

  return {
    states,
    loading,
    error,
    execute,
    reset
  };
}

/**
 * Composable pour gérer la pagination
 */
export function usePagination<T = any>() {
  const data = ref<T[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const currentPage = ref(1);
  const lastPage = ref(1);
  const perPage = ref(50);
  const total = ref(0);

  const pagination = reactive({
    currentPage,
    lastPage,
    perPage,
    total,
    hasNextPage: computed(() => currentPage.value < lastPage.value),
    hasPrevPage: computed(() => currentPage.value > 1),
    totalPages: computed(() => lastPage.value)
  });

  const fetchPage = async (apiCall: (page: number) => Promise<any>) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await apiCall(currentPage.value);
      
      if (response.data && Array.isArray(response.data)) {
        data.value = response.data;
      }
      
      if (response.current_page) currentPage.value = response.current_page;
      if (response.last_page) lastPage.value = response.last_page;
      if (response.per_page) perPage.value = response.per_page;
      if (response.total) total.value = response.total;

      return response;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Une erreur est survenue';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const nextPage = () => {
    if (pagination.hasNextPage.value) {
      currentPage.value++;
    }
  };

  const prevPage = () => {
    if (pagination.hasPrevPage.value) {
      currentPage.value--;
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages.value) {
      currentPage.value = page;
    }
  };

  const reset = () => {
    data.value = [];
    currentPage.value = 1;
    lastPage.value = 1;
    total.value = 0;
    error.value = null;
  };

  return {
    data,
    loading,
    error,
    pagination,
    fetchPage,
    nextPage,
    prevPage,
    goToPage,
    reset
  };
}
