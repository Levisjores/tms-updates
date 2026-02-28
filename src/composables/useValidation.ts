import { ref } from 'vue';

export interface ValidationError {
  field: string;
  message: string;
}

export function useValidation() {
  const validationErrors = ref<Record<string, string[]>>({});
  const hasErrors = ref(false);

  // Effacer toutes les erreurs
  const clearErrors = () => {
    validationErrors.value = {};
    hasErrors.value = false;
  };

  // Effacer l'erreur d'un champ spécifique
  const clearFieldError = (field: string) => {
    if (validationErrors.value[field]) {
      delete validationErrors.value[field];
      hasErrors.value = Object.keys(validationErrors.value).length > 0;
    }
  };

  // Définir les erreurs de validation
  const setValidationErrors = (errors: Record<string, string[]>) => {
    validationErrors.value = errors;
    hasErrors.value = Object.keys(errors).length > 0;
  };

  // Obtenir l'erreur d'un champ
  const getFieldError = (field: string): string | null => {
    const errors = validationErrors.value[field];
    return errors && errors.length > 0 ? errors[0] : null;
  };

  // Obtenir toutes les erreurs d'un champ
  const getFieldErrors = (field: string): string[] => {
    return validationErrors.value[field] || [];
  };

  // Vérifier si un champ a des erreurs
  const hasFieldError = (field: string): boolean => {
    return !!validationErrors.value[field] && validationErrors.value[field].length > 0;
  };

  // Obtenir toutes les erreurs sous forme de tableau
  const getAllErrors = (): ValidationError[] => {
    const errors: ValidationError[] = [];
    Object.entries(validationErrors.value).forEach(([field, messages]) => {
      messages.forEach(message => {
        errors.push({ field, message });
      });
    });
    return errors;
  };

  // Obtenir le message d'erreur général
  const getGeneralError = (): string => {
    const allErrors = getAllErrors();
    if (allErrors.length === 0) return '';
    
    return allErrors.map(error => `${error.field}: ${error.message}`).join('; ');
  };

  return {
    validationErrors,
    hasErrors,
    clearErrors,
    clearFieldError,
    setValidationErrors,
    getFieldError,
    getFieldErrors,
    hasFieldError,
    getAllErrors,
    getGeneralError
  };
}
