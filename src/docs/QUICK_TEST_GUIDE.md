# Guide de Test Rapide - Persistance de Session

## 🎯 Test Immédiat

### **Étape 1 : Ouvrir l'application**
1. Allez sur **http://localhost:5173**
2. Vous devriez voir **6 composants de debug** :
   - **QuickPersistenceTest** (haut gauche) - Test rapide
   - **SessionTestComponent** (haut droite) - Test complet
   - **CookieDebugComponent** (bas gauche) - Debug cookies
   - **SessionPersistenceDebug** (bas droite) - Persistance
   - **AuthDebug** (bas gauche) - Authentification
   - **CookieStatusDisplay** (bas gauche) - État cookies

### **Étape 2 : Test rapide (RECOMMANDÉ)**
1. Dans **QuickPersistenceTest** (haut gauche), cliquez sur **"Connexion Rapide"**
2. Attendez que la connexion se termine
3. Cliquez sur **"Test Rafraîchissement"**
4. Vous devriez voir **"Session restaurée ✅"**

### **Étape 3 : Test réel de rafraîchissement**
1. Appuyez sur **F5** pour rafraîchir la page
2. Le menu doit **rester visible**
3. Vous ne devez **PAS** être redirigé vers login

### **Étape 4 : Vérifier l'état des cookies**
1. Regardez **CookieStatusDisplay** (bas gauche)
2. Vous devriez voir :
   - Token: **Présent** (vert)
   - Données: **Présentes** (vert)
   - Utilisateur: **Admin**
   - localStorage: **OK** (vert)

## 🔍 Vérifications dans la console

### **Logs de connexion attendus :**
```
🚀 Connexion rapide en cours...
💾 Stockage de la session après connexion...
💾 Stockage de la session complète...
🔑 Token: eyJ0eXAiOiJKV1QiLCJhbGc...
👤 Utilisateur: Admin (Super Admin)
🍪 Stockage du token avec options: {...}
✅ Token stocké avec succès dans le cookie
🍪 Stockage des données utilisateur avec options: {...}
✅ Données utilisateur stockées avec succès: Admin
✅ Session complète stockée avec succès dans les cookies
✅ Vérification: Session bien stockée dans les cookies
✅ Connexion rapide réussie
```

### **Logs de test de rafraîchissement attendus :**
```
🔄 Test de rafraîchissement...
📊 État avant test: {isAuthenticated: true, user: 'Admin', role: 'Super Admin'}
📊 État après test: {isAuthenticated: true, user: 'Admin', role: 'Super Admin'}
✅ Test de rafraîchissement RÉUSSI
```

## 🚨 Si ça ne fonctionne pas

### **Problème : "Session perdue ❌"**
**Cause :** Cookies non stockés correctement
**Solution :**
1. Vérifiez que les cookies sont activés dans votre navigateur
2. Désactivez le mode privé/incognito
3. Regardez les logs de stockage dans la console

### **Problème : Menu disparaît au rafraîchissement**
**Cause :** Session non restaurée
**Solution :**
1. Vérifiez l'état des cookies dans **CookieStatusDisplay**
2. Regardez les logs de restauration dans la console
3. Testez avec le bouton "Test Rafraîchissement"

### **Problème : Redirection vers login**
**Cause :** Token invalide ou expiré
**Solution :**
1. Reconnectez-vous
2. Vérifiez la validité du token
3. Testez la persistance

## 🎯 Résultat attendu

### ✅ **Succès :**
- Connexion rapide réussie
- Test de rafraîchissement : "Session restaurée ✅"
- F5 : Menu reste visible, pas de redirection
- Cookies : Token et Données = Présent (vert)
- Logs positifs dans la console

### ❌ **Échec :**
- Test de rafraîchissement : "Session perdue ❌"
- F5 : Menu disparaît, redirection vers login
- Cookies : Token ou Données = Absent (rouge)
- Logs d'erreur dans la console

## 📝 Notes importantes

1. **Testez d'abord avec "Connexion Rapide"** - c'est le plus simple
2. **Vérifiez l'état des cookies** en temps réel
3. **Regardez les logs** dans la console pour comprendre les problèmes
4. **Testez le rafraîchissement** avec F5 après connexion
5. **Les cookies doivent être verts** pour que ça fonctionne

## 🚀 Commandes utiles

### **Dans la console du navigateur :**
```javascript
// Voir tous les cookies
document.cookie

// Voir les cookies TMS
Object.keys(document.cookie.split(';').reduce((acc, cookie) => {
  const [key, value] = cookie.trim().split('=');
  if (key.startsWith('tms_')) acc[key] = value;
  return acc;
}, {}))

// Voir localStorage
localStorage.getItem('auth_token')
localStorage.getItem('auth_user_data')
```

### **Dans les outils de développement :**
- **Application > Cookies** : Voir tous les cookies
- **Application > Local Storage** : Voir localStorage
- **Console** : Voir les logs détaillés

**Le test rapide devrait résoudre votre problème de persistance !** 🎉
