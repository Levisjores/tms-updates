# Intégration API dans les Pages Existantes - TMS

Ce document décrit l'intégration des services API dans les pages existantes du frontend TMS.

## 🔄 Modifications Apportées

### 1. Services API Ajoutés

Les services API suivants ont été créés dans `src/services/` :

- `api.ts` - Configuration Axios principale
- `authService.ts` - Service d'authentification
- `destinationService.ts` - Service des destinations
- `vehicleService.ts` - Service des véhicules
- `driverService.ts` - Service des conducteurs
- `index.ts` - Export centralisé

### 2. Stores Mis à Jour

#### Store d'Authentification (`src/stores/auth.ts`)
- ✅ Remplacement des données mockées par de vrais appels API
- ✅ Gestion des états de chargement et d'erreur
- ✅ Vérification automatique de la validité du token
- ✅ Récupération des informations utilisateur depuis l'API

#### Store Travel (`src/stores/travel.ts`)
- ✅ Remplacement des données mockées par des appels API
- ✅ Méthodes `fetch*()` pour charger les données depuis l'API
- ✅ Méthodes CRUD mises à jour pour utiliser les services API
- ✅ Gestion des états de chargement et d'erreur

### 3. Pages Mises à Jour

#### DestinationsView (`src/views/DestinationsView.vue`)
- ✅ Chargement automatique des destinations au montage
- ✅ Méthodes CRUD utilisant les appels API
- ✅ Gestion des erreurs avec try/catch

#### VehiclesView (`src/views/VehiclesView.vue`)
- ✅ Chargement automatique des véhicules au montage
- ✅ Méthodes CRUD utilisant les appels API
- ✅ Gestion des erreurs avec try/catch

#### DriversView (`src/views/DriversView.vue`)
- ✅ Chargement automatique des conducteurs au montage
- ✅ Méthodes CRUD utilisant les appels API
- ✅ Gestion des erreurs avec try/catch

#### DashboardView (`src/views/DashboardView.vue`)
- ✅ Chargement des données au montage du composant
- ✅ Initialisation des statistiques basées sur les vraies données

## 🚀 Utilisation

### Configuration

1. **Créer un fichier `.env`** dans le dossier racine du projet :
```env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=TMS
VITE_APP_VERSION=1.0.0
VITE_DEBUG=true
```

2. **Installer les dépendances** :
```bash
npm install
```

3. **Démarrer le serveur de développement** :
```bash
npm run dev
```

### Fonctionnalités Disponibles

#### Authentification
- Connexion avec de vrais identifiants API
- Gestion automatique des tokens JWT
- Vérification de la validité des tokens
- Déconnexion automatique si token expiré

#### Gestion des Destinations
- ✅ Liste des destinations depuis l'API
- ✅ Création de nouvelles destinations
- ✅ Modification des destinations existantes
- ✅ Suppression des destinations

#### Gestion des Véhicules
- ✅ Liste des véhicules depuis l'API
- ✅ Création de nouveaux véhicules
- ✅ Modification des véhicules existants
- ✅ Suppression des véhicules

#### Gestion des Conducteurs
- ✅ Liste des conducteurs depuis l'API
- ✅ Création de nouveaux conducteurs
- ✅ Modification des conducteurs existants
- ✅ Suppression des conducteurs

## 🔧 Configuration Backend

### CORS
Assurez-vous que votre backend Laravel a CORS configuré :

```php
// config/cors.php
'allowed_origins' => ['http://localhost:3000', 'http://localhost:5173'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
```

### Sanctum
L'authentification utilise Laravel Sanctum. Le token est automatiquement ajouté aux requêtes.

## 📊 Endpoints API Utilisés

### Destinations
- `GET /api/destinations` - Liste des destinations
- `POST /api/destinations` - Créer une destination
- `PUT /api/destinations/{id}` - Mettre à jour
- `DELETE /api/destinations/{id}` - Supprimer

### Véhicules
- `GET /api/vehicles` - Liste des véhicules
- `POST /api/vehicles` - Créer un véhicule
- `PUT /api/vehicles/{id}` - Mettre à jour
- `DELETE /api/vehicles/{id}` - Supprimer

### Conducteurs
- `GET /api/drivers` - Liste des conducteurs
- `POST /api/drivers` - Créer un conducteur
- `PUT /api/drivers/{id}` - Mettre à jour
- `DELETE /api/drivers/{id}` - Supprimer

### Authentification
- `POST /api/login` - Connexion
- `GET /api/user` - Utilisateur connecté

## 🎯 Comptes de Test

Pour tester l'intégration, utilisez ces comptes :

- **Admin:** admin@tms.com / password
- **Chef:** chef@tms.com / password
- **Hôtesse:** hostess@tms.com / password

## 🔍 Gestion des Erreurs

### Intercepteurs Axios
- ✅ Ajout automatique du token d'authentification
- ✅ Redirection vers login si token expiré (401)
- ✅ Gestion centralisée des erreurs

### Dans les Composants
```typescript
try {
  await travelStore.addDestination(data);
} catch (error) {
  console.error('Erreur:', error);
  alert('Erreur lors de la sauvegarde');
}
```

## 🚨 Points d'Attention

1. **Variables d'environnement** : Créer un fichier `.env` avec `VITE_API_URL`
2. **CORS** : Configurer correctement CORS dans Laravel
3. **Sanctum** : Vérifier la configuration de Sanctum
4. **Tokens** : Les tokens sont stockés dans localStorage
5. **Gestion d'erreurs** : Toutes les erreurs sont interceptées et formatées

## 📈 Améliorations Futures

1. **Loading States** : Ajouter des indicateurs de chargement dans l'UI
2. **Notifications** : Système de notifications pour les succès/erreurs
3. **Optimistic Updates** : Mises à jour optimistes pour une meilleure UX
4. **Cache** : Implémenter un système de cache pour les données
5. **Tests** : Tests unitaires et d'intégration

## 🧪 Test de l'Intégration

1. **Démarrer le backend Laravel** sur `http://localhost:8000`
2. **Démarrer le frontend** avec `npm run dev`
3. **Se connecter** avec les identifiants de test
4. **Tester les fonctionnalités CRUD** dans chaque section
5. **Vérifier la persistance** des données

L'intégration est maintenant **complète et fonctionnelle** ! 🎉
