<template>
  <div class="tracking-container">
    <div class="tracking-header">
      <h1>SUIVI DE COLIS</h1>
      <p>GALAXIE VOYAGES - La différence</p>
    </div>

    <div class="tracking-form" v-if="!trackingResult">
      <div class="form-group">
        <label for="tracking-number">Numéro de suivi :</label>
        <input
          type="text"
          id="tracking-number"
          v-model="trackingNumber"
          @keyup.enter="trackPackage"
          placeholder="Entrez votre numéro de suivi"
          class="tracking-input"
        >
      </div>
      <button @click="trackPackage" :disabled="!trackingNumber.trim()" class="track-btn">
        Suivre mon colis
      </button>
    </div>

    <div class="tracking-result" v-if="trackingResult && !loading">
      <div v-if="trackingResult.success" class="result-success">
        <div class="result-header">
          <h2>Informations de suivi</h2>
          <div class="tracking-number-display">
            <strong>N° de suivi:</strong> {{ trackingResult.data.number }}
            <span class="type-badge" :class="getTypeClass(trackingResult.data.type)">
              {{ getTypeText(trackingResult.data.type) }}
            </span>
          </div>
        </div>

        <div class="result-content">
          <!-- Statut et Timeline -->
          <div class="status-section">
            <h3>Statut du colis</h3>
            <div class="status-badge" :class="getStatusClass(trackingResult.data.status)">
              {{ getStatusText(trackingResult.data.status) }}
            </div>
            <div class="timeline" v-if="trackingResult.data.travel">
              <div class="timeline-item" :class="{ active: trackingResult.data.status === 'pending' }">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <strong>Enregistré</strong>
                  <span>{{ formatDate(trackingResult.data.created_at) }}</span>
                </div>
              </div>
              <div class="timeline-item" :class="{ active: trackingResult.data.status === 'in_transit' }">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <strong>En transit</strong>
                  <span v-if="trackingResult.data.travel?.departure_at">
                    {{ formatDate(trackingResult.data.travel.departure_at) }}
                  </span>
                </div>
              </div>
              <div class="timeline-item" :class="{ active: trackingResult.data.status === 'delivered' }">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <strong>Livré</strong>
                  <span v-if="trackingResult.data.status === 'delivered'">
                    {{ formatDate(trackingResult.data.updated_at) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Informations du voyage -->
          <div class="travel-section" v-if="trackingResult.data.travel">
            <h3>Informations du voyage</h3>
            <div class="travel-info">
              <div class="travel-card">
                <div class="travel-route">
                  <div class="route-point">
                    <div class="route-icon">📍</div>
                    <div class="route-details">
                      <strong>Départ</strong>
                      <span v-if="trackingResult.data.home">{{ trackingResult.data.home.city }} ({{ trackingResult.data.home.code }})</span>
                      <span v-else>Non défini</span>
                      <small v-if="trackingResult.data.travel?.departure_at">
                        {{ formatDateTime(trackingResult.data.travel.departure_at) }}
                      </small>
                    </div>
                  </div>
                  <div class="route-arrow">→</div>
                  <div class="route-point">
                    <div class="route-icon">🎯</div>
                    <div class="route-details">
                      <strong>Destination</strong>
                      <span v-if="trackingResult.data.destination">{{ trackingResult.data.destination.city }} ({{ trackingResult.data.destination.code }})</span>
                      <span v-else>Non définie</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="travel-details-grid">
                <div class="detail-card" v-if="trackingResult.data.travel?.vehicle">
                  <div class="detail-icon">🚌</div>
                  <div class="detail-content">
                    <strong>Véhicule</strong>
                    <span>{{ trackingResult.data.travel.vehicle.full_name || trackingResult.data.travel.vehicle.name }}</span>
                    <small>{{ trackingResult.data.travel.vehicle.reg_number }} - {{ trackingResult.data.travel.vehicle.seat_count }} places</small>
                  </div>
                </div>

                <div class="detail-card" v-if="trackingResult.data.travel?.driver">
                  <div class="detail-icon">👤</div>
                  <div class="detail-content">
                    <strong>Chauffeur</strong>
                    <span>{{ trackingResult.data.travel.driver.full_name }}</span>
                    <small v-if="trackingResult.data.travel.driver.license_number">
                      Permis: {{ trackingResult.data.travel.driver.license_number }}
                    </small>
                  </div>
                </div>

                <div class="detail-card" v-if="trackingResult.data.travel?.number">
                  <div class="detail-icon">🎫</div>
                  <div class="detail-content">
                    <strong>Numéro de voyage</strong>
                    <span>#{{ trackingResult.data.travel.number }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Informations des parties -->
          <div class="parties-section">
            <h3>Informations des parties</h3>
            <div class="parties-grid">
              <div class="party-card" v-if="trackingResult.data.sender">
                <h4>Expéditeur</h4>
                <div class="party-info">
                  <p><strong>Nom:</strong> {{ trackingResult.data.sender.full_name }}</p>
                  <p v-if="trackingResult.data.sender.phone">
                    <strong>Téléphone:</strong> 
                    <a :href="`tel:${trackingResult.data.sender.phone}`">{{ trackingResult.data.sender.phone }}</a>
                  </p>
                  <p v-if="trackingResult.data.sender.email">
                    <strong>Email:</strong> 
                    <a :href="`mailto:${trackingResult.data.sender.email}`">{{ trackingResult.data.sender.email }}</a>
                  </p>
                </div>
              </div>

              <div class="party-card" v-if="trackingResult.data.receiver">
                <h4>Destinataire</h4>
                <div class="party-info">
                  <p><strong>Nom:</strong> {{ trackingResult.data.receiver.full_name }}</p>
                  <p v-if="trackingResult.data.receiver.phone">
                    <strong>Téléphone:</strong> 
                    <a :href="`tel:${trackingResult.data.receiver.phone}`">{{ trackingResult.data.receiver.phone }}</a>
                  </p>
                  <p v-if="trackingResult.data.receiver.email">
                    <strong>Email:</strong> 
                    <a :href="`mailto:${trackingResult.data.receiver.email}`">{{ trackingResult.data.receiver.email }}</a>
                  </p>
                </div>
              </div>

              <div class="party-card" v-if="trackingResult.data.reservation?.customer">
                <h4>Client voyageur</h4>
                <div class="party-info">
                  <p><strong>Nom:</strong> {{ trackingResult.data.reservation.customer.full_name }}</p>
                  <p v-if="trackingResult.data.reservation.customer.phone">
                    <strong>Téléphone:</strong> 
                    <a :href="`tel:${trackingResult.data.reservation.customer.phone}`">{{ trackingResult.data.reservation.customer.phone }}</a>
                  </p>
                </div>
              </div>

              <div class="party-card" v-if="trackingResult.data.handler">
                <h4>Agent responsable</h4>
                <div class="party-info">
                  <p><strong>Nom:</strong> {{ trackingResult.data.handler.full_name }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Détails des colis -->
          <div class="packages-section" v-if="trackingResult.data.packages">
            <h3>Détails des colis</h3>
            <div class="packages-list">
              <div v-for="(pkg, index) in getPackagesList()" :key="index" class="package-item">
                <div class="package-number">Colis {{ index + 1 }}</div>
                <div class="package-details">
                  <strong>{{ pkg.designation }}</strong>
                  <span>Quantité: {{ pkg.quantity }}</span>
                </div>
              </div>
            </div>
            <div class="amount-summary">
              <strong>Montant total:</strong> 
              <span class="amount-value">{{ formatAmount(trackingResult.data.amount) }} FCFA</span>
            </div>
          </div>

          <!-- Informations de contact -->
          <div class="contact-section" v-if="trackingResult.data.destination || trackingResult.data.home">
            <h3>Contact</h3>
            <div class="contact-info">
              <div v-if="trackingResult.data.destination">
                <strong>{{ trackingResult.data.destination.city }}:</strong>
                <span v-if="trackingResult.data.destination.phone">{{ trackingResult.data.destination.phone }}</span>
                <span v-if="trackingResult.data.destination.phone_2"> / {{ trackingResult.data.destination.phone_2 }}</span>
              </div>
              <div v-if="trackingResult.data.home">
                <strong>{{ trackingResult.data.home.city }}:</strong>
                <span v-if="trackingResult.data.home.phone">{{ trackingResult.data.home.phone }}</span>
                <span v-if="trackingResult.data.home.phone_2"> / {{ trackingResult.data.home.phone_2 }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="result-error">
        <h2>Numéro de suivi introuvable</h2>
        <p>{{ trackingResult.message }}</p>
        <button @click="resetTracking" class="reset-btn">
          Rechercher un autre colis
        </button>
      </div>
    </div>

    <div class="loading" v-if="loading">
      <div class="spinner"></div>
      <p>Recherche en cours...</p>
    </div>

    <div class="actions" v-if="trackingResult && trackingResult.success">
      <button @click="resetTracking" class="reset-btn">
        Suivre un autre colis
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const trackingNumber = ref('')
const trackingResult = ref<any>(null)
const loading = ref(false)

onMounted(() => {
  // Pré-remplir le numéro de suivi si présent dans l'URL
  if (route.params.number) {
    trackingNumber.value = route.params.number as string
    trackPackage()
  }
})

const trackPackage = async () => {
  if (!trackingNumber.value.trim()) return

  loading.value = true
  trackingResult.value = null

  try {
    const response = await axios.get(`/api/tracking/${trackingNumber.value.trim()}`)
    trackingResult.value = response.data
  } catch (error: any) {
    trackingResult.value = {
      success: false,
      message: error.response?.data?.message || 'Une erreur est survenue'
    }
  } finally {
    loading.value = false
  }
}

const resetTracking = () => {
  trackingNumber.value = ''
  trackingResult.value = null
  loading.value = false
}

const getStatusClass = (status: string) => {
  switch (status) {
    case 'pending': return 'status-pending'
    case 'in_transit': return 'status-transit'
    case 'delivered': return 'status-delivered'
    default: return 'status-unknown'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return 'En attente'
    case 'in_transit': return 'En transit'
    case 'delivered': return 'Livré'
    default: return 'Statut inconnu'
  }
}

const getTypeClass = (type: string) => {
  switch (type) {
    case 'ACC': return 'type-acc'
    case 'NAC': return 'type-nac'
    default: return 'type-unknown'
  }
}

const getTypeText = (type: string) => {
  switch (type) {
    case 'ACC': return 'Accompagné'
    case 'NAC': return 'Non accompagné'
    default: return type
  }
}

const formatAmount = (amount: number) => {
  return new Intl.NumberFormat('fr-FR').format(amount)
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getPackagesList = () => {
  try {
    if (!trackingResult.value?.data?.packages) return []
    const packages = typeof trackingResult.value.data.packages === 'string' 
      ? JSON.parse(trackingResult.value.data.packages)
      : trackingResult.value.data.packages
    return packages.items || []
  } catch {
    return []
  }
}
</script>

<style scoped>
.tracking-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Arial', sans-serif;
  background: linear-gradient(135deg, #ff8f2d 0%, #ff6b35 100%);
  min-height: 100vh;
  color: white;
}

.tracking-header {
  text-align: center;
  margin-bottom: 30px;
}

.tracking-header h1 {
  font-size: 2.5rem;
  margin-bottom: 10px;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.tracking-header p {
  font-size: 1.2rem;
  opacity: 0.9;
}

.tracking-form {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.2);
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
  color: #333;
  font-size: 1.1rem;
}

.tracking-input {
  width: 100%;
  padding: 15px;
  border: 2px solid #ddd;
  border-radius: 8px;
  font-size: 1.1rem;
  transition: border-color 0.3s ease;
}

.tracking-input:focus {
  outline: none;
  border-color: #ff8f2d;
}

.track-btn {
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #ff8f2d 0%, #ff6b35 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.2rem;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.track-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(255, 143, 45, 0.4);
}

.track-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tracking-result {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.2);
  margin-bottom: 30px;
  color: #333;
}

.result-success .result-header {
  text-align: center;
  margin-bottom: 30px;
  border-bottom: 2px solid #ff8f2d;
  padding-bottom: 20px;
}

.result-success h2 {
  color: #333;
  margin-bottom: 15px;
  font-size: 1.8rem;
}

.tracking-number-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  flex-wrap: wrap;
}

.tracking-number-display strong {
  background: #ff8f2d;
  color: white;
  padding: 10px 20px;
  border-radius: 25px;
  font-size: 1.2rem;
}

.type-badge {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: bold;
}

.type-acc {
  background: #28a745;
  color: white;
}

.type-nac {
  background: #17a2b8;
  color: white;
}

.status-section {
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 10px;
}

.status-section h3 {
  color: #333;
  margin-bottom: 15px;
  text-align: center;
}

.status-badge {
  display: inline-block;
  padding: 12px 30px;
  border-radius: 25px;
  font-weight: bold;
  font-size: 1.1rem;
  text-transform: uppercase;
  margin: 0 auto;
  display: block;
  text-align: center;
  width: fit-content;
}

.status-pending {
  background: #ffc107;
  color: #212529;
}

.status-transit {
  background: #17a2b8;
  color: white;
}

.status-delivered {
  background: #28a745;
  color: white;
}

.status-unknown {
  background: #6c757d;
  color: white;
}

.timeline {
  margin-top: 20px;
  position: relative;
  padding-left: 30px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 10px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #ddd;
}

.timeline-item {
  position: relative;
  margin-bottom: 20px;
  opacity: 0.5;
  transition: opacity 0.3s;
}

.timeline-item.active {
  opacity: 1;
}

.timeline-dot {
  position: absolute;
  left: -25px;
  top: 5px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ddd;
  border: 3px solid white;
}

.timeline-item.active .timeline-dot {
  background: #ff8f2d;
  border-color: #ff8f2d;
}

.timeline-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.timeline-content strong {
  color: #333;
  font-size: 1rem;
}

.timeline-content span {
  color: #666;
  font-size: 0.9rem;
}

.travel-section,
.parties-section,
.packages-section,
.contact-section {
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 10px;
}

.travel-section h3,
.parties-section h3,
.packages-section h3,
.contact-section h3 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 2px solid #ff8f2d;
  padding-bottom: 10px;
}

.travel-card {
  background: white;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.travel-route {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.route-point {
  display: flex;
  align-items: center;
  gap: 15px;
  flex: 1;
}

.route-icon {
  font-size: 2rem;
}

.route-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.route-details strong {
  color: #333;
  font-size: 1.1rem;
}

.route-details span {
  color: #666;
  font-size: 1rem;
}

.route-details small {
  color: #999;
  font-size: 0.85rem;
}

.route-arrow {
  font-size: 2rem;
  color: #ff8f2d;
  font-weight: bold;
}

.travel-details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
}

.detail-card {
  background: white;
  padding: 15px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.detail-icon {
  font-size: 2rem;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.detail-content strong {
  color: #333;
  font-size: 0.9rem;
}

.detail-content span {
  color: #666;
  font-size: 1rem;
}

.detail-content small {
  color: #999;
  font-size: 0.85rem;
}

.parties-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
}

.party-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.party-card h4 {
  color: #ff8f2d;
  margin-bottom: 15px;
  font-size: 1.1rem;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.party-info p {
  margin-bottom: 10px;
  color: #666;
  font-size: 0.95rem;
}

.party-info strong {
  color: #333;
}

.party-info a {
  color: #ff8f2d;
  text-decoration: none;
}

.party-info a:hover {
  text-decoration: underline;
}

.packages-list {
  background: white;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 15px;
}

.package-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px;
  margin-bottom: 10px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #ff8f2d;
}

.package-number {
  background: #ff8f2d;
  color: white;
  padding: 8px 12px;
  border-radius: 6px;
  font-weight: bold;
  min-width: 80px;
  text-align: center;
}

.package-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
}

.package-details strong {
  color: #333;
  font-size: 1rem;
}

.package-details span {
  color: #666;
  font-size: 0.9rem;
}

.amount-summary {
  background: #ff8f2d;
  color: white;
  padding: 15px 20px;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1.1rem;
}

.amount-value {
  font-size: 1.3rem;
  font-weight: bold;
}

.contact-info {
  background: white;
  padding: 15px;
  border-radius: 8px;
}

.contact-info div {
  margin-bottom: 10px;
  color: #666;
}

.contact-info strong {
  color: #333;
}

.result-error {
  text-align: center;
  color: #721c24;
  background: #f8d7da;
  padding: 30px;
  border-radius: 15px;
  border: 1px solid #f5c6cb;
}

.result-error h2 {
  margin-bottom: 15px;
  color: #721c24;
}

.loading {
  text-align: center;
  padding: 50px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  box-shadow: 0 8px 25px rgba(0,0,0,0.2);
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #ff8f2d;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.actions {
  text-align: center;
}

.reset-btn {
  padding: 12px 30px;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.reset-btn:hover {
  background: #5a6268;
}

@media (max-width: 768px) {
  .tracking-container {
    padding: 15px;
  }

  .travel-route {
    flex-direction: column;
  }

  .route-arrow {
    transform: rotate(90deg);
  }

  .travel-details-grid,
  .parties-grid {
    grid-template-columns: 1fr;
  }

  .tracking-number-display {
    flex-direction: column;
  }
}
</style>
