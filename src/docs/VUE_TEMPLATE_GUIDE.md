# Guide des Templates Vue - Bonnes Pratiques

## ⚠️ Problèmes courants et solutions

### 1. Utilisation d'`import.meta` dans les templates

#### ❌ **ERREUR** - Ne pas faire :
```vue
<template>
  <!-- ERREUR : import.meta ne peut pas être utilisé dans le template -->
  <DebugComponent v-if="import.meta.env.DEV" />
</template>
```

#### ✅ **SOLUTION** - Faire :
```vue
<template>
  <!-- CORRECT : Utiliser une variable du script -->
  <DebugComponent v-if="isDev" />
</template>

<script setup lang="ts">
// Dans le script
const isDev = import.meta.env.DEV;
</script>
```

### 2. Utilisation du composable useEnvironment

#### ✅ **SOLUTION RECOMMANDÉE** :
```vue
<template>
  <DebugComponent v-if="isDev" />
</template>

<script setup lang="ts">
import { useEnvironment } from '@/composables/useEnvironment';

const { isDev, logDev, warnDev } = useEnvironment();

// Utilisation des fonctions de logging
logDev('Message de debug');
warnDev('Avertissement');
</script>
```

## 🔧 Règles importantes

### Variables d'environnement
- **Dans le script** : ✅ `import.meta.env.DEV`
- **Dans le template** : ❌ `import.meta.env.DEV`
- **Solution** : Créer une variable dans le script

### Expressions JavaScript dans les templates
- **Autorisées** : Variables, méthodes, computed
- **Interdites** : `import.meta`, `process.env`, modules ES6

### Bonnes pratiques
1. **Utiliser des computed** pour les expressions complexes
2. **Créer des variables** pour les valeurs d'environnement
3. **Utiliser des composables** pour la réutilisabilité

## 📝 Exemples pratiques

### Affichage conditionnel de debug
```vue
<template>
  <div>
    <!-- Contenu principal -->
    <MainContent />
    
    <!-- Debug en développement seulement -->
    <DebugPanel v-if="isDev" />
  </div>
</template>

<script setup lang="ts">
import { useEnvironment } from '@/composables/useEnvironment';

const { isDev } = useEnvironment();
</script>
```

### Logging conditionnel
```vue
<script setup lang="ts">
import { useEnvironment } from '@/composables/useEnvironment';

const { logDev, warnDev, errorDev } = useEnvironment();

const handleAction = () => {
  logDev('Action déclenchée');
  
  try {
    // Logique métier
  } catch (error) {
    errorDev('Erreur dans handleAction:', error);
  }
};
</script>
```

### Configuration API
```vue
<script setup lang="ts">
import { useEnvironment } from '@/composables/useEnvironment';

const { apiUrl, debugEnabled } = useEnvironment();

const fetchData = async () => {
  if (debugEnabled) {
    console.log('Fetching data from:', apiUrl);
  }
  
  // Logique de récupération des données
};
</script>
```

## 🚨 Erreurs courantes

### 1. SyntaxError avec import.meta
```
Error parsing JavaScript expression: import.meta may appear only with 'sourceType: "module"'
```
**Solution** : Déplacer `import.meta.env.DEV` dans le script

### 2. ReferenceError avec process.env
```
ReferenceError: process is not defined
```
**Solution** : Utiliser `import.meta.env` au lieu de `process.env`

### 3. Module not found dans le template
```
Module not found: Error: Can't resolve 'module-name'
```
**Solution** : Importer le module dans le script, pas dans le template

## 🔍 Debug et outils

### Composable useEnvironment
```typescript
const {
  isDev,        // Mode développement
  isProd,       // Mode production
  mode,         // Mode actuel
  apiUrl,       // URL de l'API
  debugEnabled, // Debug activé
  logDev,       // Log en dev
  warnDev,      // Warning en dev
  errorDev,     // Erreur en dev
  renderInDev   // Rendu conditionnel
} = useEnvironment();
```

### Variables d'environnement disponibles
- `import.meta.env.DEV` - Mode développement
- `import.meta.env.PROD` - Mode production
- `import.meta.env.MODE` - Mode actuel
- `import.meta.env.VITE_*` - Variables personnalisées

## ✅ Checklist

Avant de commiter :
- [ ] Pas d'`import.meta` dans les templates
- [ ] Variables d'environnement dans le script
- [ ] Utilisation du composable `useEnvironment`
- [ ] Tests en mode développement et production
- [ ] Logs conditionnels appropriés
