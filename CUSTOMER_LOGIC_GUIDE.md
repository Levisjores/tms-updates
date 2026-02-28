# Guide : Logique de Gestion des Customers (Clients)

## Vue d'ensemble
La gestion des clients dans l'application repose sur une architecture en trois couches :
1. **Modèle de données** (`types/index.ts`)
2. **Service API** (`services/customerService.ts`)
3. **Composants UI** (sélecteur, formulaires)

---

## 1. Modèle de données - Interface `Customer`

```typescript
export interface Customer {
  id: number;                  // ID unique en base de données
  name: string;                // Nom de famille (requis)
  first_name?: string;         // Prénom (optionnel)
  email?: string | null;       // Email (optionnel)
  nic_number?: string;         // Numéro de pièce d'identité (optionnel)
  nic_type?: 'None' | 'NIC' | 'Recipe' | 'Passeport'; // Type de pièce
  phone?: string;              // Téléphone (optionnel)
  full_name?: string;          // Nom complet (généré automatiquement par l'API)
  status?: 'active' | 'inactive'; // Statut
  total_reservations?: number; // Nombre de réservations (stats)
  created_at: string;          // Date de création
  updated_at: string;          // Dernière modification
}
```

### Champs requis vs optionnels
- ✅ **REQUIS** : `name` (nom de famille)
- ⚠️ **OPTIONNELS** : `first_name`, `email`, `phone`, `nic_number`, `nic_type`

---

## 2. Service API - `customerService`

### Opérations principales

#### 2.1 Récupérer des clients
```typescript
async getCustomers(filters = {}): Promise<{ data: Customer[]; meta: any }>
```
**Paramètres de filtre** :
- `search?: string` → Convertit en `query` pour le backend
- `nic_type?: string` → Filtrer par type de pièce
- `page?: number` → Pagination
- `per_page?: number` → Nombre de résultats par page

**Important** : Le backend attend `query` et non `search`

#### 2.2 Créer un client
```typescript
async createCustomer(data: CustomerCreateData): Promise<Customer>
```
**Données requises** :
```typescript
interface CustomerCreateData {
  name: string;               // Requis
  first_name?: string;        // Optionnel
  nic_number?: string;        // Optionnel
  nic_type?: 'None' | 'NIC' | 'Recipe' | 'Passeport'; // Optionnel
  phone?: string;             // Optionnel
}
```

**Exemple d'appel** :
```typescript
const newCustomer = await customerService.createCustomer({
  name: 'Dupont',
  first_name: 'Jean',
  phone: '+237 123 456 789',
  nic_type: 'NIC',
  nic_number: 'AB123456'
});
```

#### 2.3 Rechercher des clients
```typescript
async searchCustomers(query: string): Promise<Customer[]>
```
Raccourci pour `getCustomers({ search: query })`

#### 2.4 Vérifier une pièce d'identité unique
```typescript
async checkNicNumber(nicNumber: string, excludeId?: number): Promise<boolean>
```
Retourne `true` si le numéro existe déjà en base (utile pour la validation)

#### 2.5 Autres opérations
- `getCustomer(id)` → Get par ID
- `updateCustomer(data)` → Mettre à jour
- `deleteCustomer(id)` → Supprimer
- `getRecentCustomers()` → Clients des dernières 24h

---

## 3. Composant UI - `CustomerSelector.vue`

Ce composant gère le choix entre sélectionner un client existant ou en créer un nouveau.

### Architecture du composant

```
┌─ CustomerSelector.vue ────────────────┐
│                                        │
│  ┌─ Mode existant ─────────────────┐  │
│  │ 1. Radio button "Client existant"│  │
│  │ 2. Champ de recherche (input)   │  │
│  │ 3. Résultats via customerService│  │
│  │ 4. Double-clic pour sélectionner│  │
│  └────────────────────────────────┘   │
│                                        │
│  ┌─ Mode nouveau ──────────────────┐  │
│  │ 1. Radio button "Nouveau client" │  │
│  │ 2. Formulaire (nom, prénom, ...) │  │
│  │ 3. Validation client-side        │  │
│  │ 4. Création via customerService  │  │
│  └────────────────────────────────┘   │
│                                        │
│  ┌─ Affichage sélection ────────────┐  │
│  │ Récapitulatif du client choisi   │  │
│  └────────────────────────────────┘   │
└────────────────────────────────────────┘
```

### États principaux

```typescript
const selectionMode = ref<'existing' | 'new'>('existing');
const selectedCustomer = ref<Customer | null>(null);
const newCustomer = ref({
  name: '',
  first_name: '',
  phone: '',
  nic_type: 'None',
  nic_number: ''
});
```

### Méthodes exposées

| Méthode | Retour | Description |
|---------|--------|-------------|
| `createNewCustomer()` | `Customer` | Crée le nouveau client via API |
| `getSelectedCustomer()` | `Customer \| null` | Retourne le client si mode "existant" |
| `getNewCustomerData()` | `Object \| null` | Retourne les données si mode "nouveau" |
| `isNewCustomerValid()` | `boolean` | Valide que le nom n'est pas vide |

### Événements émis

```typescript
// Client existant sélectionné
emit('customer-selected', customer: Customer | null)

// Nouveau client créé
emit('new-customer-created', customer: Customer)
```

### Recherche avec debounce
```typescript
const debouncedSearch = () => {
  if (searchTimeout.value) clearTimeout(searchTimeout.value);
  searchTimeout.value = setTimeout(() => loadCustomers(), 300);
};
```
- Délai de **300ms** pour éviter trop d'appels API
- Appels au `customerService.getCustomers({ search, per_page: 200 })`

---

## 4. Intégration dans les formulaires de réservation

### Flux général
```
Formulaire de réservation
    ↓
CustomerSelector.vue
    ├→ Mode existant : recherche + sélection
    └→ Mode nouveau : création + auto-sélection
    ↓
handleCustomerSelected() → selectedCustomer = customer
    ↓
handleSubmit()
    ├→ Si client existant : utiliser son ID
    └→ Si nouveau client : créer via API puis utiliser son ID
    ↓
ReservationService.createReservation({
      customer_id: customer.id,
      hostess_id: ...,
      ...
    })
```

### Exemple dans `ReservationFormImproved.vue`

```typescript
// Gestion de la sélection
const handleCustomerSelected = (customer: Customer | null) => {
  selectedCustomer.value = customer;
};

// Gestion de la création
const handleNewCustomerCreated = (customer: Customer) => {
  selectedCustomer.value = customer;
};

// Soumission
const handleSubmit = async () => {
  let customer = selectedCustomer.value;
  
  // Si nouveau client, le créer d'abord
  if (!customer && customerSelectorRef.value?.isNewCustomerValid()) {
    customer = await customerSelectorRef.value?.createNewCustomer();
  }
  
  // Puis créer la réservation
  const reservationData = {
    customer_id: customer.id,  // ← ID du client
    hostess_id: authStore.user.id, // ID de la hôtesse
    type: 'Normal',
    remaining: 0,
    ...
  };
  
  await reservationService.createReservation(props.travel.id, reservationData);
};
```

---

## 5. Flux complet : Créer une réservation avec nouveau client

```mermaid
sequenceDiagram
    actor User
    participant UI as ReservationForm
    participant Selector as CustomerSelector
    participant Service as customerService
    participant API as Backend API
    
    User->>UI: Ouvre formulaire
    User->>Selector: Sélectionne "Nouveau client"
    User->>Selector: Remplit (nom, prénom, téléphone)
    User->>Selector: Valide (nom requis)
    Selector->>Selector: isNewCustomerValid() = true
    User->>UI: Soumet le formulaire
    UI->>Selector: Appelle createNewCustomer()
    Selector->>Service: Post /customers
    Service->>API: POST /customers {name, first_name, phone}
    API->>API: Crée le client
    API->>Service: Retourne Customer {id: 42, name: ...}
    Service->>Selector: Retourne client
    Selector->>UI: Retourne customer
    UI->>Service: POST /travels/{id}/reservations {customer_id: 42, ...}
    Service->>API: Crée la réservation
    API->>Service: Retourne Reservation
    Service->>UI: Retourne réservation
    UI->>User: Affiche succès ✅
```

---

## 6. Cas d'usage courants

### Cas 1 : Clien t existant
```typescript
// CustomerSelector détecte un client existant
const customer = customers.find(c => c.phone === '+237...');
selectedCustomer.value = customer;

// ReservationForm récupère l'ID
const reservationData = {
  customer_id: customer.id,  // ← Utiliser ID existant
  ...
};
```

### Cas 2 : Nouveau client
```typescript
// L'utilisateur choisit le mode "nouveau"
// Remplit le formulaire et valide
newCustomer.value = { name: 'Dupont', phone: '+237...' };

// À la soumission, créer le client
const createdCustomer = await customerService.createCustomer(newCustomer.value);
// → Retour : { id: 42, name: 'Dupont', phone: '+237...', ... }

const reservationData = {
  customer_id: createdCustomer.id,  // ← Utiliser ID nouveau
  ...
};
```

### Cas 3 : Édition de réservation
```typescript
// EditReservationForm charge le customer existant
const reservation = { customer_id: 42, customer: {...}, ... };

// Affiche le customer actuel
form.value.customer = reservation.customer;

// À la soumission, envoyer les données actualisées
const updateData = {
  customer_id: form.value.customer.id,
  customer: form.value.customer,
  ...
};
```

---

## 7. Points clés à retenir

| Point | Détail |
|-------|--------|
| **Création de client** | Nécessite minimum le `name`, reste optionnel |
| **ID client** | Toujours requis dans les réservations (`customer_id`) |
| **Recherche** | Backend attend `query` pas `search` |
| **Debounce** | 300ms sur la recherche pour perf |
| **Validation** | Côté composant (name non vide) + API (contraintes base) |
| **Événements** | Deux émissions : `customer-selected` et `new-customer-created` |
| **Full name** | Généré par l'API, pas côté client |

---

## 8. Pièges courants & solutions

| Problème | Cause | Solution |
|----------|-------|----------|
| Erreur 500 à la réservation | `customer_id` manquant ou invalide | Vérifier que le client est sélectionné + valider son ID |
| Clients ne s'affichent pas | Recherche vide (state = "") | Taper pour déclencher la recherche |
| Nouveau client non créé | `name` vide | Valider côté formulaire avant envoi |
| "Aucun client trouvé" | Recherche trop spécifique ou API down | Vérifier les logs + connexion API |
| Doublon de clients | Pas de vérification unicité NIC | Utiliser `checkNicNumber()` avant création |

