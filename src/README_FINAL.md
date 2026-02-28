# TMS Frontend - Système d'Authentification Complet

## 🎯 Vue d'Ensemble

Le système d'authentification du TMS Frontend utilise des **cookies sécurisés** pour la persistance des sessions, avec un fallback vers localStorage pour la compatibilité.

## 🔧 Architecture

### **1. Gestion des Sessions**
- **Cookies sécurisés** : Stockage principal avec options de sécurité
- **localStorage** : Fallback pour la compatibilité
- **Priorité** : Cookies > localStorage
- **Expiration** : 1 jour pour le token, 7 jours pour les données utilisateur

### **2. Services Principaux**

#### **`cookieService.ts`**
- Gestion complète des cookies d'authentification
- Configuration sécurisée (secure, sameSite, httpOnly)
- Méthodes pour créer, lire, et supprimer les sessions

#### **`authService.ts`**
- API calls pour l'authentification
- Instance Axios séparée sans intercepteurs
- Gestion des erreurs spécifiques (403, 422, 404)

#### **`api.ts`**
- Instance Axios principale avec intercepteurs
- Gestion automatique des tokens
- Nettoyage automatique en cas d'erreur 401

### **3. Store Pinia (`auth.ts`)**
- État centralisé de l'authentification
- Initialisation depuis les cookies
- Gestion des rôles et permissions

## 🚀 Fonctionnalités

### **✅ Authentification**
- Connexion avec email/password
- Stockage sécurisé dans les cookies
- Vérification automatique de la validité du token
- Déconnexion avec nettoyage complet

### **✅ Persistance de Session**
- Session maintenue après actualisation
- Restauration automatique depuis les cookies
- Synchronisation entre cookies et localStorage

### **✅ Gestion des Rôles**
- Filtrage des onglets de navigation par rôle
- Protection des routes par rôle
- Système de permissions flexible

### **✅ Debug et Monitoring**
- Outils de debug en développement
- Logs détaillés (mode développement seulement)
- Page de test d'authentification (`/auth-test`)
- Composant de debug intégré

## 🛠️ Configuration

### **Variables d'Environnement**
```env
VITE_API_URL=http://localhost:8000/api
```

### **Configuration Debug**
```typescript
// config/debug.ts
export const debugConfig = {
  enabled: import.meta.env.DEV,           // Outils de debug
  authTestPage: import.meta.env.DEV,      // Page de test
  detailedLogs: import.meta.env.DEV,      // Logs détaillés
};
```

## 📱 Pages et Composants

### **Pages Principales**
- **`/`** : Dashboard (authentification requise)
- **`/login`** : Page de connexion
- **`/destinations`** : Gestion des destinations
- **`/vehicles`** : Gestion des véhicules
- **`/drivers`** : Gestion des chauffeurs

### **Pages de Debug** (développement seulement)
- **`/auth-test`** : Test d'authentification complet

### **Composants**
- **`NavigationTabs`** : Navigation filtrée par rôle
- **`AuthDebug`** : Composant de debug intégré
- **`BaseTable`** : Tableaux avec actions CRUD
- **`BaseModal`** : Modales pour les formulaires

## 🔍 Debug et Développement

### **Outils de Debug**
```javascript
// Dans la console du navigateur
authDebug.checkAuthState()    // Diagnostic complet
authDebug.testPersistence()   // Test de persistance
authDebug.forceCleanup()      // Nettoyage forcé
```

### **Page de Test**
- **URL** : `http://localhost:5173/auth-test`
- **Fonctionnalités** :
  - État de l'authentification en temps réel
  - État des cookies
  - Actions de test
  - Détails complets des cookies

### **Logs de Développement**
```javascript
// Logs visibles uniquement en développement
✅ Authentification initialisée: {isAuthenticated: true, user: 'Admin'}
🔐 Store Auth - Token restauré: 1|abc123...
Router - Accès autorisé à: /
```

## 🔒 Sécurité

### **Cookies Sécurisés**
- **`secure: true`** : HTTPS uniquement en production
- **`sameSite: 'strict'`** : Protection CSRF
- **`httpOnly: false`** : Nécessaire pour js-cookie
- **`path: '/'`** : Disponible sur tout le site

### **Gestion des Tokens**
- Expiration automatique (1 jour)
- Vérification de validité
- Nettoyage automatique en cas d'erreur
- Stockage sécurisé

### **Protection des Routes**
- Middleware d'authentification
- Vérification des rôles
- Redirection automatique
- Gestion des erreurs

## 📊 Flux d'Authentification

### **1. Connexion**
```mermaid
graph TD
    A[Utilisateur saisit credentials] --> B[Appel authService.login]
    B --> C[Vérification côté serveur]
    C --> D[Stockage dans cookies + localStorage]
    D --> E[Redirection vers dashboard]
```

### **2. Actualisation de Page**
```mermaid
graph TD
    A[Actualisation page] --> B[main.ts initialise auth]
    B --> C[Store lit les cookies]
    C --> D[Vérification token API]
    D --> E[Session restaurée]
    E --> F[Utilisateur reste connecté]
```

### **3. Déconnexion**
```mermaid
graph TD
    A[Déconnexion] --> B[Nettoyage cookies]
    B --> C[Nettoyage localStorage]
    C --> D[Reset store]
    D --> E[Redirection login]
```

## 🚀 Déploiement

### **Production**
- Outils de debug désactivés automatiquement
- Logs détaillés désactivés
- Page de test non accessible
- Configuration sécurisée des cookies

### **Développement**
- Tous les outils de debug activés
- Logs détaillés dans la console
- Page de test accessible
- Configuration permissive pour le développement

## 🎯 Résultat Final

Le système d'authentification TMS Frontend offre :

- ✅ **Sécurité renforcée** avec les cookies
- ✅ **Persistance fiable** des sessions
- ✅ **Gestion des rôles** complète
- ✅ **Debug intégré** pour le développement
- ✅ **Performance optimisée** pour la production
- ✅ **Compatibilité** avec l'ancien système

## 📞 Support

Pour toute question ou problème :
1. Consultez les logs de la console
2. Utilisez la page `/auth-test` en développement
3. Vérifiez la configuration des cookies
4. Testez avec différents navigateurs

---

**Système prêt pour la production !** 🚀
