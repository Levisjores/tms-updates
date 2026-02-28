# Guide d'Implémentation PWA - TMS

## 🎯 Vue d'ensemble

L'application TMS (Task Management System) est maintenant une **Progressive Web App (PWA)** complète, permettant l'installation sur mobile et desktop avec des fonctionnalités hors ligne.

## ✅ Fonctionnalités PWA implémentées

### 🔧 Configuration de base
- ✅ **Manifest JSON** : Métadonnées complètes de l'application
- ✅ **Service Worker** : Mise en cache automatique avec Workbox
- ✅ **Icônes** : Générées automatiquement pour toutes les tailles
- ✅ **Installation** : Prompt automatique d'installation
- ✅ **Mises à jour** : Détection et installation automatique des MAJ

### 📱 Fonctionnalités avancées
- ✅ **Mode hors ligne** : Accès aux données mises en cache
- ✅ **Cache intelligent** : API et images mises en cache stratégiquement
- ✅ **Installation mobile** : Support iOS et Android
- ✅ **Notifications** : Prêt pour les push notifications

## 🚀 Comment utiliser le PWA

### Installation sur Mobile

1. **Ouvrir dans le navigateur mobile** (Chrome, Safari, etc.)
2. **Attendre le prompt d'installation** ou utiliser le menu "Ajouter à l'écran d'accueil"
3. **Confirmer l'installation** - l'app sera disponible comme une app native

### Installation sur Desktop

1. **Ouvrir dans Chrome/Edge**
2. **Cliquer sur l'icône d'installation** dans la barre d'adresse
3. **Ou utiliser le menu** : ⋮ → "Installer TMS"

### Mises à jour automatiques

- Les mises à jour sont détectées automatiquement
- Un prompt apparaît pour confirmer la mise à jour
- L'app se met à jour sans interruption de service

## 🛠️ Développement et Build

### Scripts disponibles

```bash
# Développement avec HMR
npm run dev

# Build pour la production
npm run build

# Build avec génération d'icônes PWA
npm run build:pwa

# Générer uniquement les icônes
npm run generate-pwa-icons

# Prévisualisation du build
npm run preview
```

### Structure des fichiers PWA

```
public/
├── manifest.json              # Métadonnées PWA
├── images/
│   ├── logo_galaxie.png       # Logo source
│   └── icons/                 # Icônes générées
│       ├── icon-72x72.png
│       ├── icon-192x192.png
│       ├── icon-512x512.png
│       └── apple-touch-icon-*.png
```

### Configuration Vite PWA

```typescript
// vite.config.ts
VitePWA({
  registerType: 'autoUpdate',
  includeAssets: ['images/logo_galaxie.png'],
  manifest: {
    name: 'TMS - GALAXIE Voyage',
    short_name: 'TMS',
    description: 'Application de gestion des réservations et manutentions GALAXIE',
    theme_color: '#ff8f2d',
    // ... autres options
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/api\./i,
        handler: 'NetworkFirst',
        options: { cacheName: 'api-cache' }
      }
    ]
  }
})
```

## 📋 Composants et Utilitaires

### usePWA Composable

```typescript
import { usePWA } from '@/composables/usePWA';

const { canInstall, isInstalled, updateAvailable, installPWA, updatePWA } = usePWA();
```

### PWAInstallPrompt Component

```vue
<PWAInstallPrompt />
```

Affiche automatiquement :
- Prompt d'installation quand disponible
- Notification de mise à jour quand nécessaire

## 🔧 Personnalisation

### Modifier le manifest

Éditez `public/manifest.json` pour personnaliser :
- Nom de l'application
- Couleurs du thème
- Icônes
- Catégories

### Modifier le cache

Dans `vite.config.ts`, ajustez la stratégie de cache :
- `NetworkFirst` : Essaie réseau d'abord, puis cache
- `CacheFirst` : Essaie cache d'abord, puis réseau
- `StaleWhileRevalidate` : Sert cache, met à jour en arrière-plan

## 🐛 Dépannage

### L'app ne s'installe pas

1. Vérifiez que HTTPS est utilisé en production
2. Vérifiez que le Service Worker est enregistré
3. Vérifiez la console pour les erreurs de manifest

### Le cache ne fonctionne pas

1. Videz le cache du navigateur
2. Redémarrez le Service Worker
3. Vérifiez les patterns glob dans la configuration

### Les icônes ne s'affichent pas

1. Exécutez `npm run generate-pwa-icons`
2. Vérifiez que les chemins sont corrects dans `manifest.json`
3. Redémarrez le serveur de développement

## 📊 Métriques et Monitoring

### Suivre l'utilisation PWA

```javascript
// Dans le composable usePWA
console.log('PWA installé:', isInstalled.value);
console.log('Peut installer:', canInstall.value);
console.log('Mise à jour disponible:', updateAvailable.value);
```

### Analytics

Intégrez des analytics pour suivre :
- Taux d'installation PWA
- Utilisation en mode hors ligne
- Taux de mises à jour acceptées

## 🚀 Déploiement

### Checklist de déploiement

- [ ] Build avec `npm run build:pwa`
- [ ] Serveur HTTPS activé
- [ ] Headers de cache appropriés
- [ ] Service Worker accessible
- [ ] Manifest valide
- [ ] Icônes générées et accessibles

### Headers recommandés

```
Cache-Control: public, max-age=31536000
Service-Worker-Allowed: /
Cross-Origin-Embedder-Policy: require-corp
```

## 📚 Ressources supplémentaires

- [PWA Documentation MDN](https://developer.mozilla.org/fr/docs/Web/Progressive_web_apps)
- [Workbox Documentation](https://developers.google.com/web/tools/workbox)
- [Vite PWA Plugin](https://vite-pwa-org.netlify.app/)
- [Web App Manifest](https://developer.mozilla.org/fr/docs/Web/Manifest)

---

🎉 **Votre application TMS est maintenant une PWA complète !**
