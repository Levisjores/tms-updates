# Intégration API - Frontend TMS

Ce document décrit l'intégration API mise en place dans le frontend TMS.

## 🏗️ Architecture

### Structure des Services

```
src/
├── services/
│   ├── api.ts              # Configuration Axios principale
│   ├── authService.ts      # Service d'authentification
│   ├── destinationService.ts # Service des destinations
│   ├── vehicleService.ts   # Service des véhicules
│   ├── driverService.ts    # Service des conducteurs
│   ├── travelService.ts    # Service des voyages
│   └── index.ts           # Export centralisé
├── stores/
│   ├── auth.ts            # Store d'authentification
│   └── travel.ts          # Store des données métier
├── composables/
│   ├── useApi.ts          # Composable pour les appels API
│   ├── useForm.ts         # Composable pour les formulaires
│   └── index.ts           # Export centralisé
└── config/
    └── index.ts           # Configuration de l'application
```

## 🚀 Utilisation

### 1. Configuration

L'URL de l'API est configurée dans `src/config/index.ts` :

```typescript
export const config = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  // ...
};
```

### 2. Services API

#### Authentification

```typescript
import { authService } from '@/services';

// Connexion
const response = await authService.login({ email, password });

// Récupérer l'utilisateur actuel
const user = await authService.getCurrentUser();

// Vérifier la validité du token
const isValid = await authService.verifyToken();
```

#### Destinations

```typescript
import { destinationService } from '@/services';

// Récupérer toutes les destinations
const destinations = await destinationService.getAll();

// Créer une destination
const newDestination = await destinationService.create({
  code: 'SANG',
  city: 'Sangmélima',
  classic_price: 1500,
  vip_price: 3000
});

// Mettre à jour une destination
const updated = await destinationService.update(id, updates);

// Supprimer une destination
await destinationService.delete(id);
```

### 3. Stores Pinia

#### Store d'Authentification

```typescript
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

// Connexion
await authStore.login(email, password);

// Vérifier l'authentification
const isAuthenticated = authStore.isAuthenticated;

// Vérifier les rôles
const isAdmin = authStore.hasRole('Admin');
const canManage = authStore.hasAnyRole(['Admin', 'Chief']);
```

#### Store Travel

```typescript
import { useTravelStore } from '@/stores/travel';

const travelStore = useTravelStore();

// Charger les données
await travelStore.fetchDestinations();
await travelStore.fetchVehicles();
await travelStore.fetchDrivers();

// Actions CRUD
await travelStore.addDestination(destination);
await travelStore.updateVehicle(id, updates);
await travelStore.deleteDriver(id);
```

### 4. Composables

#### useApi - Gestion des états API

```typescript
import { useApi } from '@/composables';

const { data, loading, error, execute } = useApi();

const loadData = async () => {
  await execute(async () => {
    return await destinationService.getAll();
  });
};
```

#### useForm - Gestion des formulaires

```typescript
import { useForm } from '@/composables';

const form = useForm(
  { name: '', email: '' },
  {
    name: { required: true, minLength: 2 },
    email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }
  }
);

const handleSubmit = async () => {
  const success = await form.submit(async (data) => {
    return await userService.create(data);
  });
  
  if (success) {
    // Succès
  }
};
```

#### usePagination - Gestion de la pagination

```typescript
import { usePagination } from '@/composables';

const { data, loading, pagination, fetchPage } = usePagination();

const loadPage = async () => {
  await fetchPage(async (page) => {
    return await destinationService.getAll({ page });
  });
};
```

## 🔧 Configuration Backend

### CORS

Assurez-vous que le backend Laravel a CORS configuré dans `config/cors.php` :

```php
'allowed_origins' => ['http://localhost:3000', 'http://localhost:5173'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
```

### Sanctum

L'authentification utilise Laravel Sanctum. Le token est automatiquement ajouté aux requêtes via les intercepteurs Axios.

## 🎯 Endpoints API

### Authentification
- `POST /api/login` - Connexion
- `GET /api/user` - Utilisateur connecté

### Ressources
- `GET /api/destinations` - Liste des destinations
- `POST /api/destinations` - Créer une destination
- `PUT /api/destinations/{id}` - Mettre à jour
- `DELETE /api/destinations/{id}` - Supprimer

- `GET /api/vehicles` - Liste des véhicules
- `POST /api/vehicles` - Créer un véhicule
- `PUT /api/vehicles/{id}` - Mettre à jour
- `DELETE /api/vehicles/{id}` - Supprimer

- `GET /api/drivers` - Liste des conducteurs
- `POST /api/drivers` - Créer un conducteur
- `PUT /api/drivers/{id}` - Mettre à jour
- `DELETE /api/drivers/{id}` - Supprimer

- `GET /api/travels` - Liste des voyages
- `POST /api/travels` - Créer un voyage
- `PUT /api/travels/{id}` - Mettre à jour
- `DELETE /api/travels/{id}` - Supprimer

## 🔐 Gestion des Erreurs

### Intercepteurs Axios

Les intercepteurs gèrent automatiquement :

1. **Ajout du token** d'authentification
2. **Redirection vers login** si token expiré (401)
3. **Gestion des erreurs** réseau et serveur

### Gestion des Erreurs dans les Composants

```typescript
try {
  await destinationService.create(data);
} catch (error) {
  // L'erreur est automatiquement formatée par apiUtils.handleError
  console.error(error.message);
}
```

## 📱 Utilisation dans les Composants Vue

### Exemple : Liste des Destinations

```vue
<template>
  <div>
    <div v-if="loading">Chargement...</div>
    <div v-else-if="error">{{ error }}</div>
    <div v-else>
      <div v-for="destination in destinations" :key="destination.id">
        {{ destination.city }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useTravelStore } from '@/stores/travel';

const travelStore = useTravelStore();

const { destinations, loading, error } = travelStore;

onMounted(async () => {
  try {
    await travelStore.fetchDestinations();
  } catch (err) {
    console.error('Erreur:', err);
  }
});
</script>
```

## 🧪 Tests

Pour tester l'intégration :

1. **Démarrer le backend Laravel** sur `http://localhost:8000`
2. **Démarrer le frontend** avec `npm run dev`
3. **Se connecter** avec les identifiants de test
4. **Naviguer** dans les différentes sections

### Comptes de Test

- **Admin:** admin@tms.com / password
- **Chef:** chef@tms.com / password
- **Hôtesse:** hostess@tms.com / password

## 🚨 Points d'Attention

1. **Variables d'environnement** : Créer un fichier `.env` avec `VITE_API_URL`
2. **CORS** : Configurer correctement CORS dans Laravel
3. **Sanctum** : Vérifier la configuration de Sanctum
4. **Tokens** : Les tokens sont stockés dans localStorage
5. **Gestion d'erreurs** : Toutes les erreurs sont interceptées et formatées

## 📈 Améliorations Futures

1. **Cache** : Implémenter un système de cache pour les données
2. **Optimistic Updates** : Mises à jour optimistes pour une meilleure UX
3. **WebSocket** : Notifications en temps réel
4. **Tests** : Tests unitaires et d'intégration
5. **Documentation** : Documentation automatique des API
