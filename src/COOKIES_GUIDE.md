# Guide d'Utilisation des Cookies pour l'Authentification

## 🍪 Vue d'Ensemble

Le système d'authentification utilise maintenant des **cookies sécurisés** pour stocker les sessions au lieu du localStorage. Cela améliore la sécurité et la gestion des sessions.

## 🔧 Configuration des Cookies

### **Options de Sécurité**
```typescript
// Configuration par défaut
DEFAULT_OPTIONS: {
  expires: 7,        // 7 jours
  secure: true,      // HTTPS uniquement en production
  sameSite: 'strict', // Protection CSRF
  path: '/',         // Disponible sur tout le site
}

// Configuration pour le token (plus stricte)
TOKEN_OPTIONS: {
  expires: 1,        // 1 jour seulement
  secure: true,      // HTTPS uniquement
  sameSite: 'strict',
  path: '/',
  httpOnly: false,   // Nécessaire pour js-cookie
}
```

### **Noms des Cookies**
- `tms_auth_token` : Token d'authentification JWT
- `tms_user_data` : Données de l'utilisateur connecté

## 🚀 Utilisation

### **1. Connexion**
```typescript
// Le service stocke automatiquement dans les cookies
await authStore.login(email, password);
// ✅ Token et données utilisateur stockés dans les cookies
```

### **2. Initialisation de l'Application**
```typescript
// L'app récupère automatiquement depuis les cookies
await authStore.initAuth();
// ✅ Session restaurée depuis les cookies
```

### **3. Déconnexion**
```typescript
await authStore.logout();
// ✅ Cookies supprimés automatiquement
```

## 🔍 Debug et Monitoring

### **Composant de Debug**
Utilisez le bouton **"Debug"** en bas à droite de l'application pour :
- Voir l'état des cookies
- Vérifier la session
- Nettoyer les cookies
- Afficher tous les cookies

### **Logs de Console**
```javascript
// Logs automatiques
"Initialisation de l'authentification depuis les cookies..."
"Utilisateur récupéré depuis les cookies: {id: 1, name: 'Admin', ...}"
"Connexion réussie - Session stockée dans les cookies"
"Token ajouté à la requête depuis les cookies"
```

## 🛡️ Sécurité

### **Avantages des Cookies**
1. **Protection CSRF** : `sameSite: 'strict'`
2. **HTTPS Only** : `secure: true` en production
3. **Expiration automatique** : Pas de sessions infinies
4. **Nettoyage automatique** : Suppression lors de la déconnexion

### **Comparaison localStorage vs Cookies**

| Aspect | localStorage | Cookies |
|--------|-------------|---------|
| **Sécurité** | ❌ Accessible via JS | ✅ Options de sécurité |
| **CSRF** | ❌ Vulnérable | ✅ Protection sameSite |
| **HTTPS** | ❌ Pas de contrôle | ✅ Force HTTPS |
| **Expiration** | ❌ Manuelle | ✅ Automatique |
| **Taille** | ✅ Plus grand | ⚠️ Limitée |

## 🔄 Migration et Compatibilité

### **Migration Automatique**
Le système gère automatiquement la migration :
1. **Priorité** : Cookies > localStorage
2. **Fallback** : Si pas de cookies, utilise localStorage
3. **Synchronisation** : Met à jour les deux lors des changements

### **Code de Migration**
```typescript
// Priorité : cookies > localStorage
const token = cookieToken || localStorage.getItem('auth_token');

// Stockage dans les deux pour compatibilité
cookieService.setSession(response.token, response.user);
localStorage.setItem('auth_token', response.token);
```

## 🐛 Dépannage

### **Problème : Cookies non stockés**
```javascript
// Vérifier la console
"Erreur lors du stockage du token: [erreur]"

// Solutions :
// 1. Vérifier que le site est en HTTPS en production
// 2. Vérifier les paramètres du navigateur
// 3. Utiliser le composant de debug
```

### **Problème : Session perdue**
```javascript
// Vérifier les logs
"Aucun token trouvé, utilisateur non authentifié"

// Solutions :
// 1. Vérifier l'expiration des cookies
// 2. Nettoyer et reconnecter
// 3. Vérifier la configuration CORS
```

### **Problème : Navigation non affichée**
```javascript
// Vérifier le debug
NavigationTabs - Utilisateur: null
NavigationTabs - Authentifié: false

// Solutions :
// 1. Vérifier que les cookies sont présents
// 2. Forcer la réinitialisation
// 3. Vérifier les rôles utilisateur
```

## 📊 Monitoring

### **Métriques Disponibles**
- Nombre total de cookies
- Présence du token
- Présence des données utilisateur
- Validité de la session
- Temps de chargement

### **Actions de Debug**
- **Actualiser** : Met à jour les informations
- **Nettoyer Cookies** : Supprime tous les cookies
- **Afficher Tous** : Montre le contenu complet

## 🎯 Bonnes Pratiques

### **1. Gestion des Erreurs**
```typescript
try {
  await authStore.login(email, password);
} catch (error) {
  // Les cookies sont automatiquement nettoyés en cas d'erreur
  console.error('Erreur de connexion:', error);
}
```

### **2. Vérification de Session**
```typescript
// Vérifier avant les actions sensibles
if (!authStore.isAuthenticated) {
  router.push('/login');
  return;
}
```

### **3. Nettoyage Proactif**
```typescript
// Nettoyer lors des erreurs 401
if (error.response?.status === 401) {
  cookieService.clearSession();
  authStore.logout();
}
```

## 🔮 Évolutions Futures

### **Améliorations Prévues**
1. **Refresh Token** : Renouvellement automatique
2. **Session Persistante** : Mémorisation de connexion
3. **Multi-Device** : Gestion des sessions multiples
4. **Analytics** : Suivi des sessions

### **Configuration Avancée**
```typescript
// Options futures
{
  refreshToken: true,     // Renouvellement automatique
  multiDevice: true,      // Sessions multiples
  analytics: true,        // Suivi des sessions
  encryption: true,       // Chiffrement des données
}
```

---

## 🎉 Résultat

Avec cette implémentation, votre application TMS bénéficie maintenant de :
- ✅ **Sécurité renforcée** avec les cookies
- ✅ **Gestion automatique** des sessions
- ✅ **Debug intégré** pour le monitoring
- ✅ **Compatibilité** avec l'ancien système
- ✅ **Expiration automatique** des sessions

Le système de navigation devrait maintenant fonctionner correctement avec la session stockée dans les cookies ! 🚀
