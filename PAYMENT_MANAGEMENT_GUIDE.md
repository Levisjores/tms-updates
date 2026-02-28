# 💰 Guide de Gestion des Paiements et Remboursements

## Vue d'ensemble

La fonctionnalité de gestion des paiements permet aux hôtesses de saisir le montant remis par le client et de calculer automatiquement le remboursement selon le tarif applicable. Le système gère également les statuts de remboursement pour un suivi complet des transactions.

## Fonctionnalités Implémentées

### ✅ Calcul Automatique des Tarifs

- **Tarif Classique** : Pour les véhicules avec `class_code = 'CLS'`
- **Tarif VIP** : Pour les véhicules avec `class_code = 'VIP'`
- **Tarifs par destination** : Basés sur `classic_price` et `vip_price` de la destination
- **Calcul en temps réel** : Mise à jour automatique lors de la saisie

### ✅ Gestion des Paiements

- **Saisie du montant remis** : Champ numérique avec validation
- **Boutons de montants rapides** : 1000, 2000, 5000, 10000, 20000 FCFA
- **Montant exact** : Bouton pour payer le tarif exact
- **Validation en temps réel** : Vérification des montants

### ✅ Calcul des Remboursements

- **Calcul automatique** : `Montant remis - Tarif du voyage`
- **Affichage en temps réel** : Mise à jour instantanée
- **Gestion des cas** :
  - **Paiement exact** : Remboursement = 0 FCFA
  - **Paiement excédentaire** : Remboursement positif
  - **Paiement insuffisant** : Montant manquant affiché

### ✅ Gestion des Statuts de Remboursement

- **Aucun remboursement** : Pour les paiements exacts
- **En attente** : Remboursement nécessaire, pas encore effectué
- **En cours** : Remboursement en cours de traitement
- **Effectué** : Remboursement terminé
- **Refusé** : Remboursement refusé

## Architecture Technique

### Backend (Laravel)

#### Modèles Impliqués
- **Reservation** : Stockage du montant restant et statut de remboursement
- **Travel** : Relation avec destination et véhicule
- **Destination** : Tarifs classique et VIP
- **Vehicle** : Code de classe (CLS/VIP)

#### API Endpoint
```php
PUT /api/travels/{travel_id}/reservations/{reservation_number}
```

#### Données de Paiement
```json
{
  "amount_paid": 8000,
  "remaining": 0,
  "refund_status": "En attente",
  "refund_comment": "Remboursement à effectuer",
  "payment_date": "2024-01-20T10:00:00Z"
}
```

### Frontend (Vue.js)

#### Composants
- **`PaymentForm.vue`** : Formulaire principal de gestion des paiements
- **`TravelDetailModal.vue`** : Modal parent avec gestion des actions
- **`BaseModal.vue`** : Modal de base réutilisable

#### Logique de Calcul
```javascript
// Calcul du tarif selon la classe du véhicule
const calculatedPrice = vehicle.class_code === 'VIP' 
  ? destination.vip_price 
  : destination.classic_price;

// Calcul du remboursement
const refundAmount = amountPaid - calculatedPrice;
```

## Utilisation

### 1. Accès à la Gestion des Paiements

1. Ouvrir un voyage depuis la liste des voyages
2. Naviguer vers l'onglet "Réservations"
3. Cliquer sur l'icône de paiement (💵) dans la colonne Actions
4. Le modal de gestion des paiements s'ouvre

### 2. Interface de Paiement

#### Informations Affichées
- **Détails de la réservation** : Type, classe du véhicule, siège
- **Calcul du tarif** : Tarif applicable selon la destination et classe
- **Montant restant** : Montant à payer par le client

#### Saisie du Montant
- **Champ numérique** : Saisie libre du montant remis
- **Boutons rapides** : Montants prédéfinis (1000, 2000, 5000, 10000, 20000)
- **Montant exact** : Bouton pour payer le tarif exact

### 3. Calcul Automatique

#### Remboursement Positif
- **Montant remis > Tarif** : Remboursement à effectuer
- **Affichage vert** : Montant du remboursement
- **Statut automatique** : "En attente"

#### Paiement Exact
- **Montant remis = Tarif** : Aucun remboursement
- **Affichage neutre** : Remboursement = 0 FCFA
- **Statut vide** : Pas de remboursement

#### Paiement Insuffisant
- **Montant remis < Tarif** : Montant manquant
- **Affichage rouge** : Montant à compléter
- **Statut vide** : Pas de remboursement

### 4. Gestion des Statuts

#### Statuts Disponibles
- **Aucun** : Pas de remboursement nécessaire
- **En attente** : Remboursement à effectuer
- **En cours** : Remboursement en traitement
- **Effectué** : Remboursement terminé
- **Refusé** : Remboursement refusé

#### Commentaire
- **Champ optionnel** : Notes sur le remboursement
- **Historique** : Suivi des modifications

## Exemples d'Utilisation

### Exemple 1 : Paiement Exact
```
Tarif voyage : 5 000 FCFA
Montant remis : 5 000 FCFA
Remboursement : 0 FCFA
Statut : Aucun
```

### Exemple 2 : Remboursement Nécessaire
```
Tarif voyage : 5 000 FCFA
Montant remis : 8 000 FCFA
Remboursement : 3 000 FCFA
Statut : En attente
```

### Exemple 3 : Paiement Partiel
```
Tarif voyage : 5 000 FCFA
Montant remis : 3 000 FCFA
Montant manquant : 2 000 FCFA
Statut : Aucun (paiement incomplet)
```

## Gestion des Erreurs

### Erreurs de Validation

#### Côté Frontend
- **Montant négatif** : "Le montant ne peut pas être négatif"
- **Montant invalide** : "Veuillez entrer un montant valide"
- **Champs requis** : "Le montant remis est requis"

#### Côté Backend
- **Données manquantes** : "Données de paiement incomplètes"
- **Réservation inexistante** : "Réservation non trouvée"
- **Voyage inexistant** : "Voyage non trouvé"

### Erreurs de Réseau
- **Connexion perdue** : "Erreur de connexion"
- **Serveur indisponible** : "Serveur temporairement indisponible"
- **Timeout** : "La requête a pris trop de temps"

## Tests et Validation

### Tests Automatiques

#### Script de Test Complet
```javascript
// Exécuter dans la console du navigateur
testPaymentAPI();
```

#### Tests Unitaires
```javascript
// Test du calcul des tarifs
testPriceCalculation();

// Test du calcul des remboursements
testRefundCalculation();

// Test de la gestion des statuts
testRefundStatusManagement();
```

### Tests Manuels

1. **Test de paiement exact** : Payer le montant exact du tarif
2. **Test de remboursement** : Payer plus que le tarif
3. **Test de paiement partiel** : Payer moins que le tarif
4. **Test des boutons rapides** : Utiliser les montants prédéfinis
5. **Test de validation** : Essayer des montants invalides

## Configuration et Prérequis

### Backend
- ✅ Laravel avec Sanctum pour l'authentification
- ✅ Base de données avec tables `reservations`, `travels`, `destinations`, `vehicles`
- ✅ Tarifs configurés dans les destinations
- ✅ Codes de classe configurés dans les véhicules

### Frontend
- ✅ Vue.js 3 avec Composition API
- ✅ Composables pour la gestion des données
- ✅ Services API configurés
- ✅ Validation des formulaires

## Sécurité

### Authentification
- Token Bearer requis pour tous les appels API
- Validation de session côté backend
- Middleware de licence pour les routes protégées

### Validation des Données
- Sanitisation des montants saisis
- Validation stricte des types numériques
- Protection contre les montants négatifs

### Audit et Traçabilité
- Logs détaillés des opérations de paiement
- Historique des modifications de statut
- Traçabilité des remboursements

## Maintenance et Évolution

### Logs et Monitoring
- Logs détaillés pour chaque opération de paiement
- Tracking des erreurs et exceptions
- Métriques de performance des calculs

### Améliorations Futures
- [ ] Historique des paiements
- [ ] Notifications en temps réel
- [ ] Intégration avec systèmes de paiement
- [ ] Rapports de remboursements
- [ ] Gestion des devises multiples
- [ ] Paiements par carte bancaire

## Dépannage

### Problèmes Courants

#### Le calcul du tarif est incorrect
1. Vérifier que la destination a des tarifs configurés
2. Contrôler que le véhicule a un code de classe valide
3. S'assurer que les relations entre modèles sont correctes

#### Le remboursement ne se calcule pas
1. Vérifier que le montant remis est saisi
2. Contrôler que le tarif est correctement calculé
3. S'assurer que les watchers Vue sont actifs

#### Erreur lors de la sauvegarde
1. Vérifier la validation des données côté frontend
2. Contrôler les logs du serveur Laravel
3. S'assurer que tous les champs requis sont remplis

### Support Technique
- Consulter les logs de la console du navigateur (F12)
- Vérifier les logs du serveur Laravel dans `storage/logs/`
- Utiliser les scripts de test automatique fournis
- Contacter l'équipe de développement avec les détails de l'erreur

## Fichiers Modifiés

### Nouveaux Fichiers
- `Front/src/components/forms/PaymentForm.vue` - Formulaire de gestion des paiements
- `Front/test-payment-functionality.js` - Scripts de test
- `Front/PAYMENT_MANAGEMENT_GUIDE.md` - Documentation

### Fichiers Modifiés
- `Front/src/components/modals/TravelDetailModal.vue` - Intégration du modal de paiement
- `Front/src/services/reservationService.ts` - Méthode updateReservation (déjà existante)

## Conclusion

La gestion des paiements et remboursements est maintenant entièrement fonctionnelle et offre une expérience utilisateur intuitive pour les hôtesses. Le système calcule automatiquement les tarifs et remboursements, gère les statuts de remboursement, et assure une traçabilité complète des transactions.
