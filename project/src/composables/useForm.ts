import { ref, reactive, computed } from 'vue';
import type { Ref } from 'vue';

// Interface pour les erreurs de validation
export interface ValidationError {
  field: string;
  message: string;
}

// Interface pour l'état du formulaire
export interface FormState<T = any> {
  data: Ref<T>;
  errors: Ref<ValidationError[]>;
  loading: Ref<boolean>;
  success: Ref<boolean>;
  isValid: Ref<boolean>;
}

// Interface pour les règles de validation
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
  message?: string;
}

export interface ValidationRules<T> {
  [K in keyof T]?: ValidationRule;
}

/**
 * Composable pour gérer les formulaires avec validation
 */
export function useForm<T extends Record<string, any>>(
  initialData: T,
  validationRules?: ValidationRules<T>
) {
  const data = ref<T>({ ...initialData });
  const errors = ref<ValidationError[]>([]);
  const loading = ref(false);
  const success = ref(false);

  const isValid = computed(() => {
    return errors.value.length === 0 && Object.values(data.value).some(value => 
      value !== null && value !== undefined && value !== ''
    );
  });

  // Validation d'un champ spécifique
  const validateField = (field: keyof T, value: any): string | null => {
    const rules = validationRules?.[field];
    if (!rules) return null;

    // Validation required
    if (rules.required && (!value || value === '')) {
      return rules.message || `${String(field)} est requis`;
    }

    // Validation minLength
    if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
      return rules.message || `${String(field)} doit contenir au moins ${rules.minLength} caractères`;
    }

    // Validation maxLength
    if (rules.maxLength && typeof value === 'string' && value.length > rules.maxLength) {
      return rules.message || `${String(field)} ne doit pas dépasser ${rules.maxLength} caractères`;
    }

    // Validation pattern
    if (rules.pattern && typeof value === 'string' && !rules.pattern.test(value)) {
      return rules.message || `${String(field)} n'est pas au bon format`;
    }

    // Validation custom
    if (rules.custom) {
      const customResult = rules.custom(value);
      if (customResult !== true) {
        return typeof customResult === 'string' ? customResult : rules.message || `${String(field)} n'est pas valide`;
      }
    }

    return null;
  };

  // Validation de tous les champs
  const validate = (): boolean => {
    errors.value = [];
    
    Object.keys(data.value).forEach(field => {
      const fieldError = validateField(field as keyof T, data.value[field as keyof T]);
      if (fieldError) {
        errors.value.push({
          field,
          message: fieldError
        });
      }
    });

    return errors.value.length === 0;
  };

  // Soumission du formulaire
  const submit = async (apiCall: (data: T) => Promise<any>) => {
    if (!validate()) {
      return false;
    }

    loading.value = true;
    success.value = false;
    errors.value = [];

    try {
      const result = await apiCall(data.value);
      success.value = true;
      return result;
    } catch (err) {
      // Gestion des erreurs de validation du serveur
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const serverErrors: ValidationError[] = [];
        Object.entries(err.response.data.errors).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach((message: string) => {
              serverErrors.push({ field, message });
            });
          }
        });
        errors.value = serverErrors;
      } else {
        errors.value = [{
          field: 'general',
          message: err instanceof Error ? err.message : 'Une erreur est survenue'
        }];
      }
      return false;
    } finally {
      loading.value = false;
    }
  };

  // Réinitialisation du formulaire
  const reset = () => {
    data.value = { ...initialData };
    errors.value = [];
    loading.value = false;
    success.value = false;
  };

  // Mise à jour d'un champ
  const updateField = (field: keyof T, value: any) => {
    data.value[field] = value;
    
    // Validation en temps réel
    const fieldError = validateField(field, value);
    const existingErrorIndex = errors.value.findIndex(e => e.field === String(field));
    
    if (fieldError) {
      if (existingErrorIndex >= 0) {
        errors.value[existingErrorIndex].message = fieldError;
      } else {
        errors.value.push({ field: String(field), message: fieldError });
      }
    } else if (existingErrorIndex >= 0) {
      errors.value.splice(existingErrorIndex, 1);
    }
  };

  // Obtenir l'erreur d'un champ spécifique
  const getFieldError = (field: keyof T): string | null => {
    const error = errors.value.find(e => e.field === String(field));
    return error?.message || null;
  };

  // Nettoyer les erreurs
  const clearErrors = () => {
    errors.value = [];
  };

  return {
    data,
    errors,
    loading,
    success,
    isValid,
    validate,
    submit,
    reset,
    updateField,
    getFieldError,
    clearErrors
  };
}
