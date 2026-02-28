# Guide de Test de la Persistance de Session

## 🎯 Objectif
Ce guide explique comment tester et vérifier que la persistance de session fonctionne correctement dans l'application TMS.

## 🧪 Comment tester la persistance

### 1. **Accéder aux outils de debug**
- Ouvrez l'application en mode développement
- Vous verrez **3 composants de debug** :
  - **AuthDebug** (en bas à gauche)
  - **SessionPersistenceDebug** (en bas à droite)
  - **SessionTestComponent** (en haut à droite)

### 2. **Test de connexion et persistance**

#### **Étape 1 : Se connecter**
1. Cliquez sur le bouton **"Se connecter (Test)"** dans `SessionTestComponent`
2. Utilisez les identifiants : `admin@tms.com` / `password`
3. Vous devriez être redirigé vers le dashboard

#### **Étape 2 : Tester la persistance**
1. Cliquez sur **"Tester Persistance"** dans `SessionTestComponent`
2. Vérifiez que le résultat est **"Persistance OK ✅"**
3. Dans `SessionPersistenceDebug`, vérifiez que :
   - État actuel : **Authentifié = Oui**
   - Cookies : **Token et Données = Présents**
   - localStorage : **Token et Données = Présents**

#### **Étape 3 : Simuler un rafraîchissement**
1. Cliquez sur **"Simuler Rafraîchissement"**
2. Vérifiez que le résultat est **"Session restaurée ✅"**
3. L'utilisateur et le rôle doivent rester identiques

#### **Étape 4 : Test réel de rafraîchissement**
1. Appuyez sur **F5** ou **Ctrl+R** pour rafraîchir la page
2. Le menu doit **rester visible**
3. Vous ne devez **PAS** être redirigé vers la page de connexion
4. Votre nom et rôle doivent **rester affichés**

### 3. **Vérification des logs**

Dans la console du navigateur, vous devriez voir :

```
🚀 Initialisation de l'authentification...
🔄 Tentative 1/5 de restauration de session...
✅ Session trouvée (tentative 1): { hasToken: true, hasUserData: true, user: 'Admin' }
📦 Données de fallback localStorage: { hasLocalToken: true, hasLocalUserData: true }
✅ Session complète restaurée: { user: 'Admin', role: 'Super Admin', source: 'cookies' }
💾 Session synchronisée entre cookies et localStorage
🔍 Vérification asynchrone du token...
✅ Token valide
✅ Données utilisateur déjà disponibles: Admin
💾 Données utilisateur synchronisées
✅ Persistance de session validée automatiquement
```

## 🔍 Dépannage

### **Problème : Menu disparaît au rafraîchissement**
- **Cause** : Session non sauvegardée correctement
- **Solution** : Vérifiez que les cookies sont activés dans votre navigateur

### **Problème : Redirection vers login au 2ème rafraîchissement**
- **Cause** : Token invalide ou expiré
- **Solution** : Reconnectez-vous et vérifiez la validité du token

### **Problème : Test de persistance échoue**
- **Cause** : Aucune session active
- **Solution** : Connectez-vous d'abord avant de tester

### **Problème : Cookies non sauvegardés**
- **Cause** : Navigateur en mode privé ou cookies désactivés
- **Solution** : Utilisez un navigateur normal avec cookies activés

## 📊 Indicateurs de succès

### ✅ **Persistance fonctionnelle :**
- Menu visible après rafraîchissement
- Pas de redirection vers login
- Nom et rôle affichés correctement
- Logs montrent "Session restaurée"
- Test de persistance = "OK ✅"

### ❌ **Persistance défaillante :**
- Menu disparaît
- Redirection vers login
- Utilisateur affiché comme "N/A"
- Logs montrent "Aucune session trouvée"
- Test de persistance = "KO ❌"

## 🛠️ Outils de debug disponibles

### **SessionTestComponent** (Haut droite)
- Bouton de connexion test
- Test de persistance
- Simulation de rafraîchissement
- Déconnexion

### **SessionPersistenceDebug** (Bas droite)
- État en temps réel
- Données des cookies
- Données localStorage
- Boutons de synchronisation

### **AuthDebug** (Bas gauche)
- État d'authentification
- Données utilisateur
- Token JWT
- Actions de test

## 🚀 Fonctionnalités avancées

### **Auto-sauvegarde**
- Session sauvegardée automatiquement
- Sauvegarde périodique (5 minutes)
- Sauvegarde avant fermeture

### **Double stockage**
- Cookies (priorité)
- localStorage (fallback)
- Synchronisation bidirectionnelle

### **Tentatives multiples**
- 5 tentatives de lecture des cookies
- Délais progressifs
- Gestion d'erreur robuste

### **Validation continue**
- Vérification du token
- Récupération des données utilisateur
- Nettoyage automatique si invalide

## 📝 Notes importantes

1. **Mode développement uniquement** : Les composants de debug ne s'affichent qu'en développement
2. **Cookies requis** : Assurez-vous que les cookies sont activés
3. **HTTPS en production** : Les cookies sécurisés nécessitent HTTPS
4. **Nettoyage automatique** : Les sessions invalides sont nettoyées automatiquement

## 🎉 Résultat attendu

Après avoir suivi ce guide, vous devriez avoir :
- ✅ Une persistance de session **100% fiable**
- ✅ **Aucune perte** de session au rafraîchissement
- ✅ **Menu toujours visible** après rafraîchissement
- ✅ **Pas de redirection** vers login
- ✅ **Session persistante** même après fermeture du navigateur
