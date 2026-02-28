# Guide d'Initialisation Vue.js - Bonnes Pratiques

## ⚠️ Problèmes courants et solutions

### 1. Erreur "Cannot access before initialization"

#### ❌ **ERREUR** - Ne pas faire :
```vue
<script setup lang="ts">
// ERREUR : Les watchers appellent des fonctions non encore définies
watch(() => props.data, (newData) => {
  loadData(newData); // ❌ loadData n'est pas encore définie
}, { immediate: true });

// Fonction définie APRÈS les watchers
const loadData = (data: any) => {
  // Logique de chargement
};
</script>
```

#### ✅ **SOLUTION** - Faire :
```vue
<script setup lang="ts">
// CORRECT : Définir les fonctions AVANT les watchers
const loadData = (data: any) => {
  // Logique de chargement
};

// Watchers APRÈS la définition des fonctions
watch(() => props.data, (newData) => {
  if (newData) {
    try {
      loadData(newData);
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
    }
  }
}, { immediate: true });
</script>
```

### 2. Ordre d'initialisation correct

#### ✅ **Structure recommandée** :
```vue
<script setup lang="ts">
// 1. Imports
import { ref, computed, watch, nextTick } from 'vue';

// 2. Props et Emits
const props = defineProps<{
  data: any;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
  save: [data: any];
}>();

// 3. Variables réactives
const loading = ref(false);
const error = ref<string | null>(null);
const formData = ref({});

// 4. Computed properties
const isValid = computed(() => {
  return formData.value && Object.keys(formData.value).length > 0;
});

// 5. Fonctions utilitaires
const formatData = (data: any) => {
  return {
    // Transformation des données
  };
};

// 6. Fonctions principales
const loadData = (data: any) => {
  try {
    loading.value = true;
    error.value = null;
    
    // Logique de chargement
    formData.value = formatData(data);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur inconnue';
  } finally {
    loading.value = false;
  }
};

// 7. Watchers (après les fonctions)
watch(() => props.data, (newData) => {
  if (newData) {
    loadData(newData);
  }
}, { immediate: true });

// 8. Lifecycle hooks
onMounted(() => {
  // Initialisation au montage
});
</script>
```

## 🔧 Gestion des erreurs dans les watchers

### 1. Try-catch dans les watchers
```vue
<script setup lang="ts">
const loadData = (data: any) => {
  // Logique de chargement
};

watch(() => props.data, (newData) => {
  if (newData) {
    try {
      loadData(newData);
    } catch (error) {
      console.error('Erreur dans le watcher:', error);
      // Gestion d'erreur appropriée
    }
  }
}, { immediate: true });
</script>
```

### 2. Vérifications de sécurité
```vue
<script setup lang="ts">
const processData = (data: any) => {
  if (!data) {
    console.warn('Aucune donnée fournie');
    return;
  }
  
  if (!data.id) {
    console.warn('Données incomplètes:', data);
    return;
  }
  
  // Traitement des données
};

watch(() => props.data, (newData) => {
  processData(newData);
}, { immediate: true });
</script>
```

## 🎯 Gestion des modals

### 1. Ouverture sécurisée d'un modal
```vue
<script setup lang="ts">
import { nextTick } from 'vue';

const openModal = async (data: any) => {
  if (!data) {
    console.warn('Aucune donnée pour ouvrir le modal');
    return;
  }
  
  try {
    // Préparer les données
    const processedData = processData(data);
    
    // Attendre que le DOM soit prêt
    await nextTick();
    
    // Ouvrir le modal
    selectedData.value = processedData;
    showModal.value = true;
    
    console.log('Modal ouvert avec succès');
  } catch (error) {
    console.error('Erreur lors de l\'ouverture du modal:', error);
  }
};
</script>
```

### 2. Rendu conditionnel sécurisé
```vue
<template>
  <!-- Vérifier que les données sont disponibles -->
  <MyModal
    v-if="showModal && selectedData"
    :is-open="showModal"
    :data="selectedData"
    @close="closeModal"
    @save="saveData"
  />
</template>
```

## 📝 Bonnes pratiques

### 1. Ordre de déclaration
```typescript
// ✅ Ordre correct
// 1. Variables réactives
const data = ref(null);

// 2. Fonctions
const loadData = () => { /* ... */ };

// 3. Watchers
watch(() => props.input, loadData);

// ❌ Ordre incorrect
// 1. Watchers (qui appellent des fonctions non définies)
watch(() => props.input, loadData);

// 2. Fonctions (définies trop tard)
const loadData = () => { /* ... */ };
```

### 2. Gestion d'erreur systématique
```typescript
// ✅ Avec gestion d'erreur
const riskyOperation = async () => {
  try {
    await someAsyncOperation();
  } catch (error) {
    console.error('Opération échouée:', error);
    // Gestion d'erreur appropriée
  }
};

// ❌ Sans gestion d'erreur
const riskyOperation = async () => {
  await someAsyncOperation(); // Peut planter
};
```

### 3. Vérifications de sécurité
```typescript
// ✅ Avec vérifications
const processItem = (item: any) => {
  if (!item) return;
  if (!item.id) return;
  if (typeof item.id !== 'number') return;
  
  // Traitement sécurisé
};

// ❌ Sans vérifications
const processItem = (item: any) => {
  // Accès direct aux propriétés (peut planter)
  const id = item.id;
  const name = item.name.toUpperCase();
};
```

## 🚨 Erreurs communes

### 1. "Cannot access before initialization"
**Cause** : Fonction appelée avant sa définition
**Solution** : Réorganiser l'ordre des déclarations

### 2. "instance.update is not a function"
**Cause** : Problème d'initialisation du composant
**Solution** : Utiliser `nextTick()` et vérifications conditionnelles

### 3. "Cannot read properties of undefined"
**Cause** : Accès à des propriétés d'objets non définis
**Solution** : Ajouter des vérifications de sécurité

## ✅ Checklist de vérification

Avant de commiter :
- [ ] Fonctions définies avant les watchers
- [ ] Try-catch dans les watchers
- [ ] Vérifications de sécurité pour les props
- [ ] `nextTick()` pour les opérations DOM
- [ ] Rendu conditionnel sécurisé
- [ ] Gestion d'erreur appropriée
- [ ] Tests des cas d'erreur
- [ ] Logs de debug appropriés

## 🔍 Debug et outils

### 1. Logs de debug
```typescript
const debugLog = (message: string, data?: any) => {
  if (import.meta.env.DEV) {
    console.log(`[${new Date().toISOString()}] ${message}`, data);
  }
};

// Utilisation
debugLog('Modal ouvert', { data: selectedData.value });
```

### 2. Vérification d'état
```typescript
const validateState = () => {
  const issues = [];
  
  if (!props.data) issues.push('Props data manquant');
  if (showModal.value && !selectedData.value) issues.push('Modal ouvert sans données');
  if (loading.value && !error.value) issues.push('Chargement en cours');
  
  if (issues.length > 0) {
    console.warn('Problèmes d\'état détectés:', issues);
  }
};
```

### 3. Tests d'initialisation
```typescript
// Dans un composable de test
export const useInitializationTest = () => {
  const testInitialization = () => {
    try {
      // Test des fonctions critiques
      loadData(null); // Devrait gérer gracieusement
      processData({}); // Devrait gérer gracieusement
      
      console.log('✅ Tests d\'initialisation passés');
      return true;
    } catch (error) {
      console.error('❌ Tests d\'initialisation échoués:', error);
      return false;
    }
  };
  
  return { testInitialization };
};
```

Ce guide vous aidera à éviter les erreurs d'initialisation courantes et à créer des composants Vue.js plus robustes ! 🚀
