<template>
  <div v-if="isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" @click="handleBackdropClick">
    <div class="bg-gray-900 rounded-lg shadow-xl w-10/12 max-w-8xl h-5/6 flex flex-col" @click.stop>
      <!-- Header du modal -->
      <div class="bg-gray-800 px-6 py-4 rounded-t-lg border-b border-gray-700 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <TruckIcon class="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 class="text-xl font-bold text-white">Voyage {{ travel?.number || 'N/A' }} - TMS</h2>
            <p class="text-sm text-gray-400">Gestion des informations de voyage</p>
          </div>
        </div>
        <button 
          @click="$emit('close')" 
          class="text-gray-400 hover:text-white transition-colors"
        >
          <XMarkIcon class="w-6 h-6" />
        </button>
      </div>

      <!-- Navigation tabs -->
      <div class="bg-gray-800 border-b border-gray-700">
        <nav class="flex space-x-0">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="() => { activeTab = tab.id; handleTabChange(tab.id); }"
            :class="[
              'flex items-center space-x-2 px-6 py-3 text-sm font-medium transition-colors',
              activeTab === tab.id
                ? 'bg-blue-600 text-white border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            ]"
          >
            <component :is="tab.icon" class="w-5 h-5" />
            <span>{{ tab.label }}</span>
          </button>
        </nav>
      </div>

      <!-- Contenu principal -->
      <div class="flex-1 overflow-hidden">
        <!-- Onglet Informations -->
        <div v-if="activeTab === 'info'" class="h-full flex flex-col">
          <div class="flex-1 p-6 overflow-y-auto">
            <div class="max-w-2xl space-y-6">
              <!-- Numéro -->
              <div class="flex items-center space-x-4">
                <label class="w-32 text-white font-medium">Numéro:</label>
                <input
                  v-model="travelForm.number"
                  type="number"
                  class="flex-1 bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  placeholder="Numéro du voyage"
                />
              </div>

              <!-- Date -->
              <div class="flex items-center space-x-4">
                <label class="w-32 text-white font-medium">Date:</label>
                <div class="flex-1 relative">
                  <input
                    v-model="travelForm.date"
                    type="date"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <!-- Heure -->
              <div class="flex items-center space-x-4">
                <label class="w-32 text-white font-medium">Heure:</label>
                <div class="flex-1 relative">
                  <input
                    v-model="travelForm.time"
                    type="time"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <!-- Destination -->
              <div class="flex items-center space-x-4">
                <label class="w-32 text-white font-medium">Destination:</label>
                <div class="flex-1 relative">
                  <select
                    v-model="travelForm.destination"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Sélectionner une destination</option>
                    <option v-for="dest in destinations" :key="dest.id" :value="dest.id">
                      {{ dest.city }}
                    </option>
                  </select>
                  <button class="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white">
                    <ArrowPathIcon class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- Véhicule -->
              <div class="flex items-center space-x-4">
                <label class="w-32 text-white font-medium">Véhicule:</label>
                <div class="flex-1 relative">
                  <select
                    v-model="travelForm.vehicle"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Sélectionner un véhicule</option>
                    <option v-for="vehicle in vehicles" :key="vehicle.id" :value="vehicle.id">
                      {{ vehicle.full_name || vehicle.name }} ({{ vehicle.reg_number }})
                    </option>
                  </select>
                  <button class="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white">
                    <PencilIcon class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <!-- Chauffeur -->
              <div class="flex items-center space-x-4">
                <label class="w-32 text-white font-medium">Chauffeur:</label>
                <div class="flex-1 relative">
                  <select
                    v-model="travelForm.driver"
                    class="w-full bg-gray-700 text-white px-3 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Sélectionner un chauffeur</option>
                    <option v-for="driver in drivers" :key="driver.id" :value="driver.id">
                      {{ driver.full_name || driver.name }}
                    </option>
                  </select>
                  <button class="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white">
                    <PencilIcon class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="bg-gray-800 px-6 py-4 border-t border-gray-700">
            <div class="flex justify-between items-center">
              <!-- Boutons d'impression -->
              <div class="flex space-x-2">
                <BaseButton 
                  @click="printRouteManifest"
                  variant="secondary"
                  size="sm"
                >
                  <PrinterIcon class="w-4 h-4 mr-2" />
                  Imprimer
                </BaseButton>
              </div>
              
              <!-- Boutons principaux -->
              <div class="flex space-x-3">
                <!-- Bouton de libération -->
                <BaseButton 
                  v-if="!travel.released"
                  @click="releaseTravel"
                  variant="success"
                  :disabled="releasingTravel"
                >
                  <svg v-if="!releasingTravel" class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div v-else class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {{ releasingTravel ? 'Libération...' : 'Libérer le voyage' }}
                </BaseButton>
                
                <BaseButton 
                  v-else
                  @click="unreleaseTravel"
                  variant="warning"
                  :disabled="releasingTravel"
                >
                  <svg v-if="!releasingTravel" class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div v-else class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {{ releasingTravel ? 'Annulation...' : 'Annuler libération' }}
                </BaseButton>
                
                <BaseButton 
                  @click="resetForm"
                  variant="secondary"
                  label="Réinitialiser"
                />
                <BaseButton 
                  @click="saveTravel"
                  variant="accent"
                  label="Enregistrer"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Onglet Réservations -->
        <div v-else-if="activeTab === 'reservations'" class="h-full flex flex-col">
          <div class="flex-1 p-6 overflow-y-auto">
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <div class="flex items-center space-x-4">
                  <h3 class="text-lg font-semibold text-white">Réservations pour ce voyage</h3>
                  <span class="text-sm text-gray-400">({{ reservations.length }} réservation{{ reservations.length > 1 ? 's' : '' }})</span>
                  <div v-if="loadingReservations" class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  <div v-else-if="lastReservationRefresh" class="text-xs text-gray-500">
                    Dernière MAJ: {{ formatTime(lastReservationRefresh) }}
                  </div>
                </div>
                <div class="flex space-x-2">
                  <BaseButton 
                    @click="() => props.travel && loadReservations(props.travel.id)"
                    variant="secondary"
                    size="sm"
                    label="Actualiser"
                    :loading="loadingReservations"
                  />
                  <BaseButton 
                    @click="addReservation"
                    variant="primary"
                    size="sm"
                    label="+ Nouvelle réservation"
                  />
                </div>
              </div>
              
              <!-- Indicateur de chargement -->
              <div v-if="loadingReservations" class="bg-gray-800 rounded-lg p-8 text-center">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p class="text-gray-400">Chargement des réservations...</p>
              </div>
              
              <!-- Message si pas de réservations -->
              <div v-else-if="!loadingReservations && reservations.length === 0" class="bg-gray-800 rounded-lg p-8 text-center">
                <div class="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TicketIcon class="w-8 h-8 text-gray-400" />
                </div>
                <h4 class="text-lg font-medium text-white mb-2">Aucune réservation</h4>
                <p class="text-gray-400 mb-4">Ce voyage n'a pas encore de réservations.</p>
                <BaseButton 
                  @click="addReservation"
                  variant="primary"
                  label="Créer la première réservation"
                />
              </div>
              
              <!-- Tableau des réservations -->
              <BaseTable
                v-else-if="reservations.length > 0"
                title="Réservations"
                :columns="reservationColumns"
                :data="reservations"
                :actions="reservationActions"
                @action="handleReservationAction"
                @row-context-menu="handleReservationContextMenu"
              >
                <template #customer="{ value, item }">
                  <div class="flex items-center space-x-3">
                    <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <span class="text-white text-sm font-medium">{{ value?.full_name?.charAt(0) || value?.name?.charAt(0) || '?' }}</span>
                    </div>
                    <div>
                      <span class="text-white">{{ value?.full_name || value?.name || 'N/A' }}</span>
                      <p class="text-gray-400 text-xs">{{ value?.phone || '' }}</p>
                    </div>
                  </div>
                </template>
                
                <template #type="{ value }">
                  <span 
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getReservationTypeClass(value)"
                  >
                    {{ getReservationTypeLabel(value) }}
                  </span>
                </template>
                
                <template #status="{ value }">
                  <span 
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="reservationStatusService.getStatusClass(value)"
                  >
                    {{ reservationStatusService.getStatusLabel(value) }}
                  </span>
                </template>
                
                <template #remaining="{ value }">
                  <span v-if="value && value > 0" class="text-orange-400 font-medium">{{ formatCurrency(value) }}</span>
                  <span v-else class="text-gray-400">-</span>
                </template>

                <template #refund_status="{ value }">
                  <span v-if="value && value.trim() !== '' && value !== 'None'" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    {{ getRefundStatusLabel(value) }}
                  </span>
                  <span v-else class="text-gray-400">-</span>
                </template>

                <template #created_at="{ value }">
                  <span class="text-gray-300 text-sm">{{ formatDate(value) }}</span>
                </template>
              </BaseTable>
            </div>
          </div>
        </div>

        <!-- Onglet Tickets -->
        <div v-else-if="activeTab === 'tickets'" class="h-full flex flex-col">
          <div class="flex-1 p-6 overflow-y-auto">
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <h3 class="text-lg font-semibold text-white">Tickets de Voyage</h3>
                <BaseButton 
                  @click="printAllTickets"
                  variant="primary"
                  size="sm"
                  label="Imprimer tous les tickets"
                />
              </div>
              
              <div class="bg-gray-800 rounded-lg p-6">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <!-- Tickets Bus -->
                  <div class="bg-gray-700 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-3">
                      <h4 class="text-white font-medium">Tickets Bus</h4>
                      <span class="bg-blue-600 text-white px-2 py-1 rounded text-sm">
                        {{ busTickets.length }}
                      </span>
                    </div>
                    <p class="text-gray-400 text-sm mb-3">Tickets payants normaux</p>
                    <BaseButton 
                      @click="printTicketsByType('bus')"
                      variant="secondary"
                      size="sm"
                      label="Imprimer"
                      class="w-full"
                    />
                  </div>

                  <!-- Tickets Fidélité -->
                  <div class="bg-gray-700 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-3">
                      <h4 class="text-white font-medium">Tickets Fidélité</h4>
                      <span class="bg-purple-600 text-white px-2 py-1 rounded text-sm">
                        {{ fidelityTickets.length }}
                      </span>
                    </div>
                    <p class="text-gray-400 text-sm mb-3">Tickets gratuits de fidélité</p>
                    <BaseButton 
                      @click="printTicketsByType('fidelity')"
                      variant="secondary"
                      size="sm"
                      label="Imprimer"
                      class="w-full"
                    />
                  </div>

                  <!-- Tickets Bonus -->
                  <div class="bg-gray-700 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-3">
                      <h4 class="text-white font-medium">Tickets Bonus</h4>
                      <span class="bg-green-600 text-white px-2 py-1 rounded text-sm">
                        {{ bonusTickets.length }}
                      </span>
                    </div>
                    <p class="text-gray-400 text-sm mb-3">Tickets gratuits bonus</p>
                    <BaseButton 
                      @click="printTicketsByType('bonus')"
                      variant="secondary"
                      size="sm"
                      label="Imprimer"
                      class="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Onglet Tickets de fidélité -->
        <div v-else-if="activeTab === 'loyalty'" class="h-full flex flex-col">
          <div class="flex-1 p-6 overflow-y-auto">
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <h3 class="text-lg font-semibold text-white">Tickets de Fidélité</h3>
                <BaseButton 
                  @click="showAddFidelityModal = true"
                  variant="primary"
                  size="sm"
                  label="+ Nouveau ticket"
                />
              </div>
              
              <div class="bg-gray-800 rounded-lg">
                <BaseTable
                  title="Tickets de fidélité"
                  :columns="fidelityColumns"
                  :data="fidelityTickets"
                  :actions="fidelityActions"
                  @action="handleFidelityAction"
                >
                  <template #customer="{ value }">
                    <div class="flex items-center space-x-3">
                      <div class="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                        <span class="text-white text-sm font-medium">{{ value?.name?.charAt(0) || '?' }}</span>
              </div>
                      <div>
                        <span class="text-white">{{ value?.name || 'N/A' }}</span>
                        <p class="text-gray-400 text-xs">{{ value?.phone || '' }}</p>
                      </div>
                    </div>
                  </template>
                  
                  <template #status="{ value }">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                          :class="getFidelityStatusClass(value)">
                      {{ getFidelityStatusLabel(value) }}
                    </span>
                  </template>
                  
                  <template #remaining_amount="{ value }">
                    <span class="text-gray-300">{{ formatCurrency(value) }} FCFA</span>
                  </template>
                </BaseTable>
              </div>
            </div>
          </div>
        </div>

        <!-- Onglet Tickets Bonus -->
        <div v-else-if="activeTab === 'bonus'" class="h-full flex flex-col">
          <div class="flex-1 p-6 overflow-y-auto">
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <h3 class="text-lg font-semibold text-white">Tickets Bonus</h3>
                <BaseButton 
                  @click="showAddBonusModal = true"
                  variant="primary"
                  size="sm"
                  label="+ Nouveau ticket"
                />
              </div>
              
              <div class="bg-gray-800 rounded-lg">
                <BaseTable
                  title="Tickets bonus"
                  :columns="bonusColumns"
                  :data="bonusTickets"
                  :actions="bonusActions"
                  @action="handleBonusAction"
                >
                  <template #customer="{ value }">
                    <div class="flex items-center space-x-3">
                      <div class="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                        <span class="text-white text-sm font-medium">{{ value?.name?.charAt(0) || '?' }}</span>
              </div>
                      <div>
                        <span class="text-white">{{ value?.name || 'N/A' }}</span>
                        <p class="text-gray-400 text-xs">{{ value?.phone || '' }}</p>
                      </div>
                    </div>
                  </template>
                  
                  <template #status="{ value }">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                          :class="getBonusStatusClass(value)">
                      {{ getBonusStatusLabel(value) }}
                    </span>
                  </template>
                  
                  <template #remaining_amount="{ value }">
                    <span class="text-gray-300">{{ formatCurrency(value) }} FCFA</span>
                  </template>
                </BaseTable>
              </div>
            </div>
          </div>
        </div>

        <!-- Onglet Manutention -->
        <div v-else-if="activeTab === 'handling'" class="h-full flex flex-col">
          <div class="flex-1 p-6 overflow-y-auto">
            <div class="space-y-4">
              <div class="flex justify-between items-center">
                <h3 class="text-lg font-semibold text-white">Manutention</h3>
                <BaseButton 
                  @click="addHandlingOperation"
                  variant="primary"
                  size="sm"
                  label="+ Nouvelle opération"
                />
              </div>
              
              <!-- Liste des manutentions -->
              <div v-if="loadingHandling" class="bg-gray-800 rounded-lg p-6">
                <div class="flex items-center justify-center py-8">
                  <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  <span class="ml-3 text-gray-400">Chargement des manutentions...</span>
                </div>
              </div>
              
              <div v-else-if="handlingOperations.length === 0" class="bg-gray-800 rounded-lg p-6">
                <p class="text-gray-400 text-center py-8">
                  Aucune opération de manutention pour ce voyage
                </p>
              </div>
              
              <div v-else class="space-y-3">
                <div
                  v-for="operation in handlingOperations"
                  :key="operation.id"
                  class="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-blue-500 transition-colors"
                >
                  <div class="flex justify-between items-start">
                    <div class="flex-1">
                      <div class="flex items-center gap-3 mb-2">
                        <span class="font-mono text-blue-400 font-semibold">#{{ operation.number }}</span>
                        <span 
                          class="px-2 py-1 rounded text-xs font-medium"
                          :class="operation.type === 'ACC' ? 'bg-green-900/30 text-green-400' : 'bg-blue-900/30 text-blue-400'"
                        >
                          {{ operation.type === 'ACC' ? 'Accompagné' : 'Non Accompagné' }}
                        </span>
                      </div>
                      
                      <div class="grid grid-cols-2 gap-4 text-sm text-gray-300">
                        <div v-if="operation.sender">
                          <span class="text-gray-400">Expéditeur:</span>
                          <span class="ml-2">{{ operation.sender.full_name }}</span>
                        </div>
                        <div v-if="operation.receiver">
                          <span class="text-gray-400">Destinataire:</span>
                          <span class="ml-2">{{ operation.receiver.full_name }}</span>
                        </div>
                        <div>
                          <span class="text-gray-400">Montant:</span>
                          <span class="ml-2 font-semibold text-white">{{ formatCurrency(operation.amount) }} FCFA</span>
                        </div>
                        <div>
                          <span class="text-gray-400">Date:</span>
                          <span class="ml-2">{{ formatDate(operation.created_at) }}</span>
                        </div>
                      </div>
                      
                      <div v-if="operation.packages" class="mt-2 text-sm text-gray-400">
                        <span class="text-gray-400">Colis:</span>
                        <span class="ml-2">{{ getPackagesCount(operation.packages) }}</span>
                      </div>
                    </div>
                    
                    <div class="flex gap-2 ml-4">
                      <button
                        @click="editHandlingOperation(operation)"
                        class="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-900/30 rounded transition-colors"
                        title="Modifier"
                      >
                        <PencilIcon class="w-5 h-5" />
                      </button>
                      <button
                        @click="deleteHandlingOperation(operation)"
                        class="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded transition-colors"
                        title="Supprimer"
                      >
                        <TrashIcon class="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Section Impression -->
      <div class="bg-gray-800 border-t border-gray-700 px-6 py-4">
        <h3 class="text-lg font-semibold text-white mb-3">Impression</h3>
        <div class="flex flex-wrap gap-3">
          <BaseButton 
            @click="printRouteManifest"
            variant="primary"
            size="sm"
            label="Manifeste de route"
          />
          <BaseButton 
            @click="printHandlingManifest"
            variant="primary"
            size="sm"
            label="Manifeste de manutention"
          />
          <BaseButton 
            @click="printTickets"
            variant="primary"
            size="sm"
            label="Billets"
          />
          <BaseButton 
            @click="printTicketsBatch"
            variant="primary"
            size="sm"
            label="Billets (Lot)"
          />
        </div>
      </div>

      <!-- Status bar -->
      <div class="bg-gray-800 border-t border-gray-700 px-6 py-2 flex justify-between items-center">
        <div class="flex items-center space-x-2">
          <div class="w-3 h-3 bg-purple-500 rounded"></div>
          <span class="text-sm text-gray-400">État: {{ getTravelStatus() }}</span>
        </div>
        <div class="text-sm text-gray-400">
          Occupation: {{ getOccupancy() }}/{{ getTotalSeats() }}
        </div>
      </div>
    </div>

    <!-- Modal d'ajout de réservation -->
    <BaseModal
      v-if="showAddReservationModal"
      :show="showAddReservationModal"
      title="Nouvelle réservation"
      hide-footer
      @close="showAddReservationModal = false"
      size="xl"
    >
      <ReservationFormImproved
        ref="reservationFormRef"
        :travel-id="props.travel?.id"
        @submit="handleReservationSubmit"
        @cancel="showAddReservationModal = false"
      />
    </BaseModal>

    <!-- Modal d'édition de réservation -->
    <BaseModal
      v-if="showEditReservationModal"
      :show="showEditReservationModal"
      title="Modifier la réservation"
      @close="handleEditCancel"
      size="xl"
      :hide-footer="true"
    >
      <EditReservationForm
        :reservation="selectedReservationForEdit"
        :travel="props.travel"
        :hostesses="hostesses"
        @submit="handleEditSuccess"
        @cancel="handleEditCancel"
        @success="handleEditSuccess"
        @error="handleEditError"
      />
    </BaseModal>


    <!-- Modal pour ajouter un ticket de fidélité -->
    <BaseModal
      :show="showAddFidelityModal"
      title="Nouveau ticket de fidélité"
      size="lg"
      hide-footer
      @close="showAddFidelityModal = false"
    >
      <FidelityTicketForm
        v-if="travel"
        :travel="travel"
        :reservations="reservations"
        @submit="handleFidelityTicketSubmit"
        @cancel="showAddFidelityModal = false"
      />
    </BaseModal>

    <!-- Modal pour ajouter un ticket bonus -->
    <BaseModal
      :show="showAddBonusModal"
      title="Nouveau ticket bonus"
      size="lg"
      hide-footer
      @close="showAddBonusModal = false"
    >
      <BonusTicketForm
        v-if="travel"
        :travel="travel"
        :reservations="reservations"
        @submit="handleBonusTicketSubmit"
        @cancel="showAddBonusModal = false"
      />
    </BaseModal>

    <!-- Modal pour ajouter une manutention -->
    <BaseModal
      :show="showAddHandlingModal"
      title="Nouvelle opération de manutention"
      size="xl"
      hide-footer
      @close="showAddHandlingModal = false"
    >
      <HandlingForm
        ref="handlingFormRef"
        :travel-id="travel?.id"
        @submit="handleHandlingSubmit"
        @cancel="showAddHandlingModal = false"
      />
    </BaseModal>

    <!-- Modal pour modifier une manutention -->
    <BaseModal
      :show="showEditHandlingModal"
      title="Modifier l'opération de manutention"
      size="xl"
      hide-footer
      @close="showEditHandlingModal = false"
    >
      <HandlingForm
        ref="handlingFormRef"
        :operation="selectedHandlingForEdit"
        :travel-id="travel?.id"
        @submit="handleHandlingSubmit"
        @cancel="showEditHandlingModal = false"
      />
    </BaseModal>

    <!-- Modal de gestion des statuts -->
    <ReservationStatusManagerModal
      :show="showStatusModal"
      :reservation="selectedReservationForStatus"
      @close="showStatusModal = false"
      @success="handleStatusChangeSuccess"
    />

    <!-- Menu contextuel pour les réservations -->
    <ContextMenu
      :show="contextMenu.show"
      :position="contextMenu.position"
      :items="contextMenu.items"
      @close="contextMenu.show = false"
      @action="handleContextMenuAction"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { 
  TruckIcon, 
  XMarkIcon, 
  CalendarDaysIcon,
  TicketIcon,
  GiftIcon,
  StarIcon,
  CubeIcon,
  ClipboardDocumentListIcon,
  PencilIcon,
  ArrowPathIcon,
  PrinterIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  TrashIcon
} from '@heroicons/vue/24/outline';
import BaseButton from '@/components/ui/BaseButton.vue';
import BaseTable from '@/components/ui/BaseTable.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import ContextMenu from '@/components/ui/ContextMenu.vue';
import ReservationFormImproved from '@/components/forms/ReservationFormImproved.vue';
import EditReservationForm from '@/components/forms/EditReservationForm.vue';
import FidelityTicketForm from '@/components/forms/FidelityTicketForm.vue';
import BonusTicketForm from '@/components/forms/BonusTicketForm.vue';
import HandlingForm from '@/components/forms/HandlingForm.vue';
import ReservationStatusManagerModal from '@/components/modals/ReservationStatusManagerModal.vue';
import type { Travel, Destination, Vehicle, Driver, Reservation, User, Handling, HandlingCreateData } from '@/types';
import travelService from '@/services/travelService';
import { reservationService, printService, userService, handlingService } from '@/services';
import { fidelityTicketService } from '@/services/fidelityTicketService';
import { bonusTicketService } from '@/services/bonusTicketService';
import reservationStatusService from '@/services/reservationStatusService';
import api from '@/services/api';
import { useReferenceData } from '@/composables/useReferenceData';
import { useAuthStore } from '@/stores/auth';

interface Props {
  isOpen: boolean;
  travel: Travel | null;
}

interface Emits {
  (e: 'close'): void;
  (e: 'save', travel: Travel): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// Store d'authentification pour obtenir l'utilisateur actuel
const authStore = useAuthStore();

// État du modal
const activeTab = ref('info');

// Onglets
const tabs = [
  { id: 'info', label: 'Informations', icon: CalendarDaysIcon },
  { id: 'reservations', label: 'Réservations', icon: TicketIcon },
  { id: 'tickets', label: 'Tickets', icon: TicketIcon },
  { id: 'loyalty', label: 'Fidélité', icon: StarIcon },
  { id: 'bonus', label: 'Bonus', icon: GiftIcon },
  { id: 'handling', label: 'Manutention', icon: CubeIcon }
];

// Formulaires
const travelForm = ref({
  number: '',
  date: '',
  time: '',
  destination: '',
  vehicle: '',
  driver: ''
});

// Utiliser le composable pour les données de référence
const { 
  destinations, 
  vehicles, 
  drivers, 
  loadAllReferenceData,
  getDestinationById,
  getVehicleById,
  getDriverById
} = useReferenceData();

// Réservations
const reservations = ref<Reservation[]>([]);
const loadingReservations = ref(false);
const lastReservationRefresh = ref<Date | null>(null);

// État du modal d'ajout de réservation
const showAddReservationModal = ref(false);
const reservationFormRef = ref<InstanceType<typeof ReservationFormImproved> | null>(null);

// État du modal d'édition de réservation
const showEditReservationModal = ref(false);
const selectedReservationForEdit = ref<Reservation | null>(null);

// Manutentions
const handlingOperations = ref<Handling[]>([]);
const loadingHandling = ref(false);
const showAddHandlingModal = ref(false);
const showEditHandlingModal = ref(false);
const selectedHandlingForEdit = ref<Handling | null>(null);
const handlingFormRef = ref<InstanceType<typeof HandlingForm> | null>(null);


// Hôtesses disponibles
const hostesses = ref<User[]>([]);
const loadingHostesses = ref(false);

// État des tickets
const busTickets = ref<Reservation[]>([]);
const fidelityTickets = ref<Reservation[]>([]);
const bonusTickets = ref<Reservation[]>([]);
const loadingTickets = ref(false);

// Modals pour les tickets
const showAddFidelityModal = ref(false);
const showAddBonusModal = ref(false);

// Modal pour la gestion des statuts
const showStatusModal = ref(false);
const selectedReservationForStatus = ref<Reservation | null>(null);

// État de libération
const releasingTravel = ref(false);

// Menu contextuel
const contextMenu = ref({
  show: false,
  position: { x: 0, y: 0 },
  items: [] as any[],
  reservation: null as Reservation | null
});

// Fonctions utilitaires (définies en premier pour éviter les erreurs d'initialisation)
const formatDateForInput = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
};

const formatTimeForInput = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toTimeString().slice(0, 5);
};

const getTravelStatus = () => {
  return 'Programmé';
};

const getOccupancy = () => {
  // Compter tous les sièges occupés avec statut 'Active' : tickets normaux + bonus + fidélité
  const normalReservations = reservations.value.filter(
    res => !res.status || res.status === 'Active'
  ).length;
  const bonusTicketsCount = bonusTickets.value.filter(
    ticket => !ticket.status || ticket.status === 'Active'
  ).length;
  const fidelityTicketsCount = fidelityTickets.value.filter(
    ticket => !ticket.status || ticket.status === 'Active'
  ).length;
  
  return normalReservations + bonusTicketsCount + fidelityTicketsCount;
};

const getTotalSeats = () => {
  if (props.travel?.vehicle) {
    return props.travel.vehicle.seat_count || 35;
  }
  
  // Fallback : chercher dans les données de référence
  if (travelForm.value.vehicle) {
    const vehicle = getVehicleById(parseInt(travelForm.value.vehicle));
    return vehicle?.seat_count || 35;
  }
  
  return 35;
};

// Colonnes pour le tableau des réservations
const reservationColumns = [
  { key: 'number', label: 'N°', sortable: true, width: 'w-16' },
  { key: 'customer', label: 'Client', sortable: true },
  { key: 'seat_number', label: 'Siège', sortable: true, width: 'w-20' },
  { key: 'type', label: 'Type', sortable: true, width: 'w-24' },
  { key: 'status', label: 'Statut', sortable: true, width: 'w-24' },
  { key: 'remaining', label: 'Montant à rembourser', sortable: true, width: 'w-32' },
  { key: 'refund_status', label: 'Statut remboursement', sortable: true, width: 'w-32' },
  { key: 'created_at', label: 'Date', sortable: true, width: 'w-32' }
];

// Actions pour les réservations - Simplifiées et regroupées
const reservationActions = [
  { name: 'print', label: 'Imprimer', icon: PrinterIcon, variant: 'primary' },
  { name: 'edit', label: 'Modifier', icon: PencilIcon, variant: 'secondary' },
  { name: 'status', label: 'Statut', icon: ArrowPathIcon, variant: 'accent' }
];


// Colonnes pour les tickets de fidélité
const fidelityColumns = [
  { key: 'number', label: 'N°', sortable: true, width: 'w-16' },
  { key: 'customer', label: 'Client', sortable: true },
  { key: 'seat_number', label: 'Siège', sortable: true, width: 'w-20' },
  { key: 'remaining', label: 'Montant restant', sortable: true, width: 'w-32' },
  { key: 'status', label: 'Statut', sortable: true, width: 'w-24' },
  { key: 'created_at', label: 'Date', sortable: true, width: 'w-32' }
];

// Actions pour les tickets de fidélité
const fidelityActions = [
  { name: 'edit', label: 'Modifier', icon: PencilIcon, variant: 'secondary' },
  { name: 'print', label: 'Imprimer le ticket', icon: PrinterIcon, variant: 'secondary' },
  { name: 'delete', label: 'Supprimer', icon: XMarkIcon, variant: 'danger' }
];

// Colonnes pour les tickets bonus
const bonusColumns = [
  { key: 'number', label: 'N°', sortable: true, width: 'w-16' },
  { key: 'customer', label: 'Client', sortable: true },
  { key: 'seat_number', label: 'Siège', sortable: true, width: 'w-20' },
  { key: 'remaining', label: 'Montant restant', sortable: true, width: 'w-32' },
  { key: 'status', label: 'Statut', sortable: true, width: 'w-24' },
  { key: 'created_at', label: 'Date', sortable: true, width: 'w-32' }
];

// Actions pour les tickets bonus
const bonusActions = [
  { name: 'edit', label: 'Modifier', icon: PencilIcon, variant: 'secondary' },
  { name: 'print', label: 'Imprimer le ticket', icon: PrinterIcon, variant: 'secondary' },
  { name: 'delete', label: 'Supprimer', icon: XMarkIcon, variant: 'danger' }
];

// Méthodes - Déclarer AVANT les watchers
const loadReferenceData = async () => {
  try {
    console.log('🔄 [TravelDetailModal] loadReferenceData - Début');
    // Charger toutes les données de référence via le composable
    await loadAllReferenceData();
    await loadHostesses();
    console.log('✅ [TravelDetailModal] loadReferenceData - Données de référence chargées');
  } catch (error) {
    console.error('❌ [TravelDetailModal] loadReferenceData - Erreur:', error);
  }
};

// Charger les hôtesses disponibles
const loadHostesses = async () => {
  try {
    loadingHostesses.value = true;
    console.log('🔄 [TravelDetailModal] loadHostesses - Début');
    
    // Récupérer tous les utilisateurs avec le rôle Hostess
    const response = await userService.getUsers({
      per_page: 100 // Récupérer plus d'utilisateurs pour filtrer côté client
    });
    
    // Filtrer les hôtesses
    const allHostesses = response.data || [];
    hostesses.value = allHostesses.filter(user => {
      const roleName = typeof user.role === 'string' ? user.role : user.role?.name;
      if (!roleName) return false;
      const rn = roleName.toLowerCase();
      return rn.includes('hostess') || rn.includes('hôtesse') || rn.includes('hotesse');
    });
    
    console.log(`✅ [TravelDetailModal] loadHostesses - ${hostesses.value.length} hôtesses trouvées`);
    
  } catch (error) {
    console.error('❌ [TravelDetailModal] loadHostesses - Erreur:', error);
    hostesses.value = [];
  } finally {
    loadingHostesses.value = false;
  }
};

const loadTravelData = async (travel: Travel) => {
  console.log('🔄 [TravelDetailModal] loadTravelData - Début', travel);
  
  if (!travel) {
    console.warn('⚠️ [TravelDetailModal] loadTravelData - Aucun voyage fourni');
    return;
  }
  
  // Charger d'abord les données de référence
  await loadReferenceData();
  
  travelForm.value = {
    number: travel.number?.toString() || '',
    date: formatDateForInput(travel.departure_at),
    time: formatTimeForInput(travel.departure_at),
    destination: travel.destination_id?.toString() || '',
    vehicle: travel.vehicle_id?.toString() || '',
    driver: travel.driver_id?.toString() || ''
  };
  
  console.log('📋 [TravelDetailModal] loadTravelData - Formulaire chargé:', travelForm.value);
  console.log('📋 [TravelDetailModal] loadTravelData - Destinations disponibles:', destinations.value.length);
  console.log('📋 [TravelDetailModal] loadTravelData - Véhicules disponibles:', vehicles.value.length);
  console.log('📋 [TravelDetailModal] loadTravelData - Chauffeurs disponibles:', drivers.value.length);
  
  // Charger les réservations et les tickets
  loadReservations(travel.id);
  loadAllTickets(travel.id);
};

// Watchers - Après la définition des fonctions
watch(() => props.travel, async (newTravel, oldTravel) => {
  console.log('👀 [TravelDetailModal] Watcher travel - Changement détecté', { newTravel, oldTravel });
  
  if (newTravel) {
    try {
      console.log('🔄 [TravelDetailModal] Watcher travel - Chargement des données du nouveau voyage');
      await loadTravelData(newTravel);
    } catch (error) {
      console.error('❌ [TravelDetailModal] Watcher travel - Erreur lors du chargement:', error);
    }
  }
}, { immediate: true });

watch(() => props.isOpen, (isOpen, wasOpen) => {
  console.log('👀 [TravelDetailModal] Watcher isOpen - Changement détecté', { isOpen, wasOpen });
  
  if (isOpen && props.travel) {
    try {
      console.log('🔄 [TravelDetailModal] Watcher isOpen - Modal ouvert, rechargement des données');
      loadTravelData(props.travel);
      // Recharger aussi les réservations à chaque ouverture du modal
      loadReservations(props.travel.id);
    } catch (error) {
      console.error('❌ [TravelDetailModal] Watcher isOpen - Erreur lors du rechargement:', error);
    }
  }
});


const loadReservations = async (travelId: number) => {
  loadingReservations.value = true;
  try {
    // Charger les réservations pour ce voyage depuis l'API
    const response = await api.get(`/travels/${travelId}/reservations`);
    reservations.value = response.data.data || [];
    
    // Mettre à jour la date de dernière actualisation
    lastReservationRefresh.value = new Date();
    
    
  } catch (error) {
    
    // En cas d'erreur, utiliser un tableau vide
    reservations.value = [];
  } finally {
    loadingReservations.value = false;
  }
};

// Charger les tickets de fidélité
const loadFidelityTickets = async (travelId: number) => {
  try {
    fidelityTickets.value = await fidelityTicketService.getFidelityTickets(travelId);
  } catch (error) {
    console.error('Erreur lors du chargement des tickets de fidélité:', error);
    fidelityTickets.value = [];
  }
};

// Charger les tickets bonus
const loadBonusTickets = async (travelId: number) => {
  try {
    bonusTickets.value = await bonusTicketService.getBonusTickets(travelId);
  } catch (error) {
    console.error('Erreur lors du chargement des tickets bonus:', error);
    bonusTickets.value = [];
  }
};

// Charger tous les tickets
const loadAllTickets = async (travelId: number) => {
  loadingTickets.value = true;
  try {
    await Promise.all([
      loadFidelityTickets(travelId),
      loadBonusTickets(travelId)
    ]);
    
    // Séparer les tickets bus des réservations normales
    busTickets.value = reservations.value.filter(res => res.type === 'Normal');
  } catch (error) {
    console.error('Erreur lors du chargement des tickets:', error);
  } finally {
    loadingTickets.value = false;
  }
};

const resetForm = () => {
  console.log('🔄 [TravelDetailModal] resetForm - Début');
  
  if (props.travel) {
    console.log('📋 [TravelDetailModal] resetForm - Rechargement des données du voyage:', props.travel);
    loadTravelData(props.travel);
    // Recharger aussi les réservations lors du reset
    loadReservations(props.travel.id);
  } else {
    console.warn('⚠️ [TravelDetailModal] resetForm - Aucun voyage disponible pour le reset');
  }
};

// Fonction pour recharger les réservations quand on passe à l'onglet réservations
const handleTabChange = (tabId: string) => {
  console.log('🔄 [TravelDetailModal] handleTabChange - Changement vers l\'onglet:', tabId);
  
  if (tabId === 'reservations' && props.travel) {
    // Recharger les réservations quand on ouvre l'onglet
    console.log('🔄 [TravelDetailModal] handleTabChange - Rechargement des réservations');
    loadReservations(props.travel.id);
  } else if (tabId === 'handling' && props.travel) {
    // Recharger les manutentions quand on ouvre l'onglet
    console.log('🔄 [TravelDetailModal] handleTabChange - Rechargement des manutentions');
    loadHandlingOperations();
  } else if (tabId === 'info' && props.travel) {
    // Recharger les données du voyage quand on revient à l'onglet informations
    console.log('🔄 [TravelDetailModal] handleTabChange - Rechargement des données du voyage');
    loadTravelData(props.travel);
  }
};

const saveTravel = async () => {
  try {
    if (!props.travel) {
      
      return;
    }
    
    // Valider les données du formulaire
    if (!travelForm.value.destination || !travelForm.value.vehicle || !travelForm.value.driver) {
      
      return;
    }

    // Préparer les données pour la sauvegarde
    const travelData = {
      number: parseInt(travelForm.value.number),
      departure_at: `${travelForm.value.date} ${travelForm.value.time}:00`,
      destination_id: parseInt(travelForm.value.destination),
      vehicle_id: parseInt(travelForm.value.vehicle),
      driver_id: parseInt(travelForm.value.driver)
    };
    
    
    
    // Appeler l'API pour sauvegarder
    const updatedTravel = await travelService.updateTravel({
      id: props.travel.id,
      ...travelData
    });
    
    
    
    // Émettre l'événement de sauvegarde
    emit('save', updatedTravel);
    emit('close');
  } catch (error) {
    
    // Ici on pourrait afficher un message d'erreur à l'utilisateur
  }
};

// Fonction pour libérer un voyage
const releaseTravel = async () => {
  try {
    if (!props.travel) return;
    
    // Confirmation
    if (!confirm('Êtes-vous sûr de vouloir libérer ce voyage ? Cette action indiquera que le voyage a été envoyé.')) {
      return;
    }
    
    releasingTravel.value = true;
    const updatedTravel = await travelService.releaseTravel(props.travel.id);
    
    console.log('✅ Voyage libéré avec succès');
    
    // Mettre à jour les données locales
    if (props.travel) {
      props.travel.released = true;
      props.travel.released_at = updatedTravel.released_at;
    }
    
    // Émettre l'événement de sauvegarde pour rafraîchir la liste
    emit('save', updatedTravel);
    
    alert('Voyage libéré avec succès !');
  } catch (error: any) {
    console.error('❌ Erreur lors de la libération du voyage:', error);
    alert(error.response?.data?.message || 'Erreur lors de la libération du voyage');
  } finally {
    releasingTravel.value = false;
  }
};

// Fonction pour annuler la libération d'un voyage
const unreleaseTravel = async () => {
  try {
    if (!props.travel) return;
    
    // Confirmation
    if (!confirm('Êtes-vous sûr de vouloir annuler la libération de ce voyage ?')) {
      return;
    }
    
    releasingTravel.value = true;
    const updatedTravel = await travelService.unreleaseTravel(props.travel.id);
    
    console.log('✅ Libération annulée avec succès');
    
    // Mettre à jour les données locales
    if (props.travel) {
      props.travel.released = false;
      props.travel.released_at = null;
    }
    
    // Émettre l'événement de sauvegarde pour rafraîchir la liste
    emit('save', updatedTravel);
    
    alert('Libération annulée avec succès !');
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'annulation de la libération:', error);
    alert(error.response?.data?.message || 'Erreur lors de l\'annulation de la libération');
  } finally {
    releasingTravel.value = false;
  }
};

const handleBackdropClick = () => {
  emit('close');
};

// Actions des réservations
const addReservation = () => {
  showAddReservationModal.value = true;
};

const handleReservationSubmit = async (reservationData: any) => {
  try {
    if (!props.travel) return;
    
    // Créer la réservation via l'API
    const newReservation = await reservationService.createReservation(props.travel.id, reservationData);
    
    // Recharger les réservations
    await loadReservations(props.travel.id);
    
    // Émettre un événement pour mettre à jour le store principal
    emit('save', {
      ...props.travel,
      reservation_count: (props.travel.reservation_count || 0) + 1
    });
    
    // Fermer le modal de création de réservation
    showAddReservationModal.value = false;
  } catch (error) {
    // Erreur gérée par le formulaire
  }
};

const handleReservationCreated = async (newReservation: any) => {
  // Fonction de compatibilité pour l'ancien système
  await handleReservationSubmit(newReservation);
};

const handleReservationAction = (event: any) => {
  console.log('🔍 Action réservation reçue:', event);
  
  // Extraire l'action et l'item de l'événement
  const action = event?.action;
  const item = event?.item;
  
  console.log('🔍 Action extraite:', action);
  console.log('🔍 Item extrait:', item);
  
  if (!action) {
    console.error('❌ Aucune action fournie dans l\'événement');
    return;
  }
  
  if (!item) {
    console.error('❌ Aucun item fourni dans l\'événement');
    return;
  }
  
  switch (action) {
    case 'edit':
      console.log('✏️ Modifier la réservation:', item);
      editReservation(item);
      break;
      
    case 'print':
      console.log('🖨️ Impression de la réservation:', item);
      printReservationTicket(item);
      break;
      
    case 'status':
      console.log('🔄 Gérer le statut de la réservation:', item);
      openStatusModal(item);
      break;
      
    default:
      console.warn('⚠️ Action non reconnue:', action);
      alert(`Action "${action}" non reconnue`);
  }
};

// Gestion du modal de statut
const openStatusModal = (reservation: Reservation) => {
  selectedReservationForStatus.value = reservation;
  showStatusModal.value = true;
};

const handleStatusChangeSuccess = async (action: string, reservation: Reservation) => {
  console.log(`✅ Statut modifié avec succès: ${action} pour la réservation ${reservation.number}`);
  
  // Recharger les réservations pour voir les changements
  if (props.travel) {
    await loadReservations(props.travel.id);
  }
  
  // Afficher un message de succès
  const actionLabels = {
    activate: 'réactivée',
    delay: 'désactivée',
    cancel: 'annulée',
    expire: 'expirée'
  };
  
  alert(`Réservation #${reservation.number} ${actionLabels[action as keyof typeof actionLabels] || 'modifiée'} avec succès !`);
};

// Gestion du menu contextuel
const handleReservationContextMenu = (event: MouseEvent, reservation: Reservation) => {
  event.preventDefault();
  
  contextMenu.value = {
    show: true,
    position: { x: event.clientX, y: event.clientY },
    reservation: reservation,
    items: [
      {
        label: 'Imprimer',
        action: 'print',
        icon: PrinterIcon,
        disabled: false
      },
      {
        label: 'Mettre en attente',
        action: 'delay',
        icon: ClockIcon,
        disabled: reservation.status === 'Delayed'
      },
      {
        label: 'Annuler',
        action: 'cancel',
        icon: XCircleIcon,
        variant: 'danger',
        disabled: reservation.status === 'Cancelled'
      }
    ]
  };
};

const handleContextMenuAction = async (action: string) => {
  const reservation = contextMenu.value.reservation;
  if (!reservation || !props.travel) return;

  try {
    switch (action) {
      case 'print':
        await printReservationTicket(reservation);
        break;
      
      case 'delay':
        await reservationStatusService.delayReservation(reservation.travel_id, reservation.number);
        alert('Réservation mise en attente avec succès');
        await loadReservations(props.travel.id);
        break;
      
      case 'cancel':
        if (confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
          await reservationStatusService.cancelReservation(reservation.travel_id, reservation.number);
          alert('Réservation annulée avec succès');
          await loadReservations(props.travel.id);
        }
        break;
    }
  } catch (error: any) {
    console.error('Erreur lors de l\'action:', error);
    alert(`Erreur: ${error.message}`);
  }
};

// Gestion des actions des tickets de fidélité
const handleFidelityAction = (event: any) => {
  console.log('🔍 Action ticket fidélité reçue:', event);
  
  const action = event?.action;
  const item = event?.item;
  
  if (!action || !item) {
    console.error('❌ Action ou item manquant');
    return;
  }
  
  switch (action) {
    case 'edit':
      console.log('✏️ Modifier le ticket de fidélité:', item);
      editFidelityTicket(item);
      break;
      
    case 'print':
      console.log('🖨️ Imprimer le ticket de fidélité:', item);
      printFidelityTicket(item);
      break;
      
    case 'delete':
      console.log('🗑️ Supprimer le ticket de fidélité:', item);
      deleteFidelityTicket(item);
      break;
      
    default:
      console.warn('⚠️ Action non reconnue:', action);
      alert(`Action "${action}" non reconnue`);
  }
};

// Gestion des actions des tickets bonus
const handleBonusAction = (event: any) => {
  console.log('🔍 Action ticket bonus reçue:', event);
  
  const action = event?.action;
  const item = event?.item;
  
  if (!action || !item) {
    console.error('❌ Action ou item manquant');
    return;
  }
  
  switch (action) {
    case 'edit':
      console.log('✏️ Modifier le ticket bonus:', item);
      editBonusTicket(item);
      break;
      
    case 'print':
      console.log('🖨️ Imprimer le ticket bonus:', item);
      printBonusTicket(item);
      break;
      
    case 'delete':
      console.log('🗑️ Supprimer le ticket bonus:', item);
      deleteBonusTicket(item);
      break;
      
    default:
      console.warn('⚠️ Action non reconnue:', action);
      alert(`Action "${action}" non reconnue`);
  }
};

// Actions des tickets
const addLoyaltyTicket = () => {
  showAddFidelityModal.value = true;
};

const addBonusTicket = () => {
  showAddBonusModal.value = true;
};

// Charger les manutentions du voyage
const loadHandlingOperations = async () => {
  if (!props.travel?.id) return;
  
  loadingHandling.value = true;
  try {
    const response = await handlingService.getTravelHandling(props.travel.id);
    handlingOperations.value = response.data || [];
  } catch (error) {
    console.error('Erreur lors du chargement des manutentions:', error);
    handlingOperations.value = [];
  } finally {
    loadingHandling.value = false;
  }
};

const addHandlingOperation = () => {
  selectedHandlingForEdit.value = null;
  showAddHandlingModal.value = true;
};

const editHandlingOperation = (operation: Handling) => {
  selectedHandlingForEdit.value = operation;
  showEditHandlingModal.value = true;
};

const deleteHandlingOperation = async (operation: Handling) => {
  if (!props.travel?.id || !confirm(`Êtes-vous sûr de vouloir supprimer l'opération #${operation.number} ?`)) {
    return;
  }
  
  try {
    // Utiliser le numéro de manutention pour la suppression
    await api.delete(`/travels/${props.travel.id}/handling/${operation.number}`);
    await loadHandlingOperations();
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    alert('Erreur lors de la suppression de l\'opération');
  }
};

const handleHandlingSubmit = async (data: HandlingCreateData) => {
  if (!props.travel?.id) return;
  
  try {
    if (selectedHandlingForEdit.value) {
      // Modification
      await handlingService.updateHandling(props.travel.id, {
        id: selectedHandlingForEdit.value.id,
        ...data
      });
    } else {
      // Création
      await handlingService.createHandling(props.travel.id, {
        ...data,
        travel_id: props.travel.id
      });
    }
    
    await loadHandlingOperations();
    showAddHandlingModal.value = false;
    showEditHandlingModal.value = false;
    selectedHandlingForEdit.value = null;
  } catch (error: any) {
    console.error('Erreur lors de la sauvegarde:', error);
    alert(error.response?.data?.message || 'Erreur lors de la sauvegarde de l\'opération');
  }
};

const getPackagesCount = (packagesJson: string): string => {
  try {
    const packages = typeof packagesJson === 'string' ? JSON.parse(packagesJson) : packagesJson;
    const items = packages.items || [];
    const total = items.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
    return `${items.length} colis (${total} articles)`;
  } catch {
    return 'N/A';
  }
};

// Méthodes pour les tickets de fidélité
const editFidelityTicket = (ticket: any) => {
  // TODO: Implémenter l'édition des tickets de fidélité
  console.log('Éditer le ticket de fidélité:', ticket);
};

const printFidelityTicket = async (ticket: any) => {
  try {
    if (!props.travel) return;
    
    const endpoint = `/travels/${props.travel.id}/tickets/fidelity?numbers=${ticket.number}`;
    const response = await api.get(endpoint, { responseType: 'blob' });
    
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);
    
    const printWindow = window.open(blobUrl, '_blank', 'width=800,height=600');
    
    if (printWindow) {
      let printTriggered = false;
      printWindow.onload = () => {
        if (printTriggered) return;
        printTriggered = true;
        printWindow.print();
      };
      
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    }
  } catch (error) {
    console.error('Erreur lors de l\'impression du ticket de fidélité:', error);
    alert('Erreur lors de l\'impression du ticket');
  }
};

const deleteFidelityTicket = async (ticket: any) => {
  if (!confirm('Êtes-vous sûr de vouloir supprimer ce ticket de fidélité ?')) return;
  
  try {
    if (!props.travel) return;
    
    await fidelityTicketService.deleteFidelityTicket(props.travel.id, ticket.id);
    await loadFidelityTickets(props.travel.id);
    
    console.log('Ticket de fidélité supprimé avec succès');
  } catch (error) {
    console.error('Erreur lors de la suppression du ticket de fidélité:', error);
    alert('Erreur lors de la suppression du ticket');
  }
};

// Méthodes pour les tickets bonus
const editBonusTicket = (ticket: any) => {
  // TODO: Implémenter l'édition des tickets bonus
  console.log('Éditer le ticket bonus:', ticket);
};

const printBonusTicket = async (ticket: any) => {
  try {
    if (!props.travel) return;
    
    const endpoint = `/travels/${props.travel.id}/tickets/bonus?numbers=${ticket.number}`;
    const response = await api.get(endpoint, { responseType: 'blob' });
    
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);
    
    const printWindow = window.open(blobUrl, '_blank', 'width=800,height=600');
    
    if (printWindow) {
      let printTriggered = false;
      printWindow.onload = () => {
        if (printTriggered) return;
        printTriggered = true;
        printWindow.print();
      };
      
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    }
  } catch (error) {
    console.error('Erreur lors de l\'impression du ticket bonus:', error);
    alert('Erreur lors de l\'impression du ticket');
  }
};

const deleteBonusTicket = async (ticket: any) => {
  if (!confirm('Êtes-vous sûr de vouloir supprimer ce ticket bonus ?')) return;
  
  try {
    if (!props.travel) return;
    
    await bonusTicketService.deleteBonusTicket(props.travel.id, ticket.id);
    await loadBonusTickets(props.travel.id);
    
    console.log('Ticket bonus supprimé avec succès');
  } catch (error) {
    console.error('Erreur lors de la suppression du ticket bonus:', error);
    alert('Erreur lors de la suppression du ticket');
  }
};

// Gestion de la soumission des formulaires de tickets
const handleFidelityTicketSubmit = async (ticketData: any) => {
  try {
    console.log('🔄 [TravelDetailModal] handleFidelityTicketSubmit - Début');
    console.log('🔄 [TravelDetailModal] ticketData reçu:', ticketData);
    console.log('🔄 [TravelDetailModal] props.travel:', props.travel);
    
    if (!props.travel) {
      console.error('❌ [TravelDetailModal] Aucun voyage sélectionné');
      alert('Erreur: Aucun voyage sélectionné');
      return;
    }
    
    console.log('🔄 [TravelDetailModal] Appel du service fidelityTicketService...');
    const result = await fidelityTicketService.createFidelityTicket(props.travel.id, ticketData);
    console.log('✅ [TravelDetailModal] Service appelé avec succès:', result);
    
    // Recharger les tickets de fidélité
    console.log('🔄 [TravelDetailModal] Rechargement des tickets de fidélité...');
    await loadFidelityTickets(props.travel.id);
    
    // Fermer le modal de création de ticket de fidélité
    showAddFidelityModal.value = false;
    
    console.log('✅ [TravelDetailModal] Ticket de fidélité créé avec succès');
    
  } catch (error: any) {
    console.error('❌ [TravelDetailModal] Erreur lors de la création du ticket de fidélité:', error);
    console.error('❌ [TravelDetailModal] Détails de l\'erreur:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    alert(`Erreur lors de la création du ticket de fidélité: ${error.message}`);
  }
};

const handleBonusTicketSubmit = async (ticketData: any) => {
  try {
    console.log('🔄 [TravelDetailModal] handleBonusTicketSubmit - Début');
    console.log('🔄 [TravelDetailModal] ticketData reçu:', ticketData);
    console.log('🔄 [TravelDetailModal] props.travel:', props.travel);
    
    if (!props.travel) {
      console.error('❌ [TravelDetailModal] Aucun voyage sélectionné');
      alert('Erreur: Aucun voyage sélectionné');
      return;
    }
    
    console.log('🔄 [TravelDetailModal] Appel du service bonusTicketService...');
    const result = await bonusTicketService.createBonusTicket(props.travel.id, ticketData);
    console.log('✅ [TravelDetailModal] Service appelé avec succès:', result);
    
    // Recharger les tickets bonus
    console.log('🔄 [TravelDetailModal] Rechargement des tickets bonus...');
    await loadBonusTickets(props.travel.id);
    
    // Fermer le modal de création de ticket bonus
    showAddBonusModal.value = false;
    
    console.log('✅ [TravelDetailModal] Ticket bonus créé avec succès');
    
  } catch (error: any) {
    console.error('❌ [TravelDetailModal] Erreur lors de la création du ticket bonus:', error);
    console.error('❌ [TravelDetailModal] Détails de l\'erreur:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    alert(`Erreur lors de la création du ticket bonus: ${error.message}`);
  }
};

// Actions d'impression directe
const printRouteManifest = async () => {
  try {
    console.log('🖨️ Impression du manifeste de route');
    
    if (!props.travel) {
      throw new Error('Aucun voyage sélectionné');
    }
    
    // Créer une fonction d'impression directe pour les manifestes
    await printDirectly(props.travel.id, 'road', 'slip');
    console.log('✅ Manifeste de route imprimé avec succès');
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'impression du manifeste de route:', error);
    alert(`Erreur lors de l'impression du manifeste de route: ${error.message}`);
  }
};

const printHandlingManifest = async () => {
  try {
    console.log('🖨️ Impression du manifeste de manutention');
    
    if (!props.travel) {
      throw new Error('Aucun voyage sélectionné');
    }
    
    // Créer une fonction d'impression directe pour les manifestes
    await printDirectly(props.travel.id, 'handling', 'slip');
    console.log('✅ Manifeste de manutention imprimé avec succès');
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'impression du manifeste de manutention:', error);
    alert(`Erreur lors de l'impression du manifeste de manutention: ${error.message}`);
  }
};

const printTickets = async () => {
  try {
    console.log('🖨️ Impression des billets');
    
    if (!props.travel) {
      throw new Error('Aucun voyage sélectionné');
    }
    
    // Créer une fonction d'impression directe pour les billets
    await printDirectly(props.travel.id, 'road', 'tickets');
    console.log('✅ Billets imprimés avec succès');
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'impression des billets:', error);
    alert(`Erreur lors de l'impression des billets: ${error.message}`);
  }
};

const printTicketsBatch = async () => {
  try {
    console.log('🖨️ Impression des billets en lot');
    
    if (!props.travel) {
      throw new Error('Aucun voyage sélectionné');
    }
    
    // Créer une fonction d'impression directe pour les billets
    await printDirectly(props.travel.id, 'road', 'tickets');
    console.log('✅ Billets en lot imprimés avec succès');
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'impression des billets en lot:', error);
    alert(`Erreur lors de l'impression des billets en lot: ${error.message}`);
  }
};

// Imprimer tous les tickets
const printAllTickets = async () => {
  try {
    console.log('🖨️ Impression de tous les tickets');
    
    if (!props.travel) {
      throw new Error('Aucun voyage sélectionné');
    }
    
    await printDirectly(props.travel.id, 'road', 'tickets');
    console.log('✅ Tous les tickets imprimés avec succès');
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'impression de tous les tickets:', error);
    alert(`Erreur lors de l'impression de tous les tickets: ${error.message}`);
  }
};

// Imprimer les tickets par type
const printTicketsByType = async (type: 'bus' | 'fidelity' | 'bonus') => {
  try {
    console.log(`🖨️ Impression des tickets ${type}`);
    
    if (!props.travel) {
      throw new Error('Aucun voyage sélectionné');
    }
    
    const endpoint = `/travels/${props.travel.id}/tickets/${type}`;
    const response = await api.get(endpoint, {
      responseType: 'blob'
    });
    
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);
    
    const printWindow = window.open(blobUrl, '_blank', 'width=800,height=600');
    
    if (printWindow) {
      let printTriggered = false;
      printWindow.onload = () => {
        if (printTriggered) {
          console.log('⚠️ Impression déjà déclenchée, ignoré');
          return;
        }
        printTriggered = true;
        try {
          printWindow.print();
          console.log('✅ Impression lancée automatiquement');
        } catch (printError) {
          console.error('❌ Erreur lors du lancement de l\'impression:', printError);
          alert('Erreur lors du lancement de l\'impression. Le PDF est ouvert dans une nouvelle fenêtre.');
        }
      };
      
      // Nettoyer l'URL après un délai
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 10000);
    }
    
    console.log(`✅ Tickets ${type} imprimés avec succès`);
  } catch (error: any) {
    console.error(`❌ Erreur lors de l'impression des tickets ${type}:`, error);
    alert(`Erreur lors de l'impression des tickets ${type}: ${error.message}`);
  }
};

// Fonction utilitaire pour l'impression directe
const printDirectly = async (travelId: number, type: 'road' | 'handling', document: 'slip' | 'tickets') => {
  try {
    const params = new URLSearchParams();
    params.append('format', 'A4');
    params.append('orientation', 'portrait');
    
    // Activer le mode debug si configuré
    if (import.meta.env.VITE_DEBUG === 'true') {
      params.append('debug', '1');
    }
    
    let endpoint = '';
    if (document === 'slip') {
      endpoint = type === 'road' ? 'slip/road' : 'slip/handling';
    } else {
      const ticketTypes = {
        road: 'tickets/bus',
        handling: 'tickets/handling'
      };
      endpoint = ticketTypes[type];
    }
    
    // Utiliser l'instance API centralisée pour éviter le double /api et gérer l'auth
    const url = `/travels/${travelId}/${endpoint}?${params.toString()}`;
    
    // Logs de debug côté client
    try {
      console.log('🖨️ [Print] URL Base:', api.defaults.baseURL);
      console.log('🖨️ [Print] Endpoint:', url);
      console.log('🖨️ [Print] Params:', Object.fromEntries(params as any));
    } catch (_) {}
    
    const response = await api.get(url, { responseType: 'blob' });
    
    try {
      console.log('🖨️ [Print] Réponse:', {
        status: response.status,
        headers: response.headers,
        size: response.data?.size,
        type: response.data?.type
      });
    } catch (_) {}

    // En mode debug, tenter un aperçu HTML (preview=1) pour journaliser le contenu renvoyé par l'API
    if (import.meta.env.VITE_DEBUG === 'true') {
      try {
        const previewParams = new URLSearchParams(params as any);
        previewParams.set('preview', '1');
        previewParams.set('debug', '1');
        const previewUrl = `/travels/${travelId}/${endpoint}?${previewParams.toString()}`;
        const previewResp = await api.get(previewUrl, { responseType: 'text' as any });
        const previewText = typeof previewResp.data === 'string' ? previewResp.data : '';
        console.log('🧪 [Print] Aperçu HTML (taille):', previewText.length);
        console.log('🧪 [Print] Aperçu HTML (extrait):', previewText.slice(0, 800));
      } catch (e) {
        console.warn('🧪 [Print] Impossible de récupérer l\'aperçu HTML de debug:', e);
      }
    }
    
    // Récupérer le PDF en tant que blob
    const blob = new Blob([response.data], { type: 'application/pdf' });
    
    if (blob.size === 0) {
      throw new Error('Le PDF généré est vide');
    }
    
    // Créer une URL temporaire pour le blob
    const blobUrl = window.URL.createObjectURL(blob);
    
    // Créer une nouvelle fenêtre et lancer l'impression
    const printWindow = window.open(blobUrl, '_blank', 'width=800,height=600');
    
    if (printWindow) {
      let printTriggered = false; // Protection contre les appels multiples
      
      printWindow.onload = () => {
        if (printTriggered) {
          console.log('⚠️ Impression déjà déclenchée, ignoré');
          return;
        }
        
        printTriggered = true;
        try {
          printWindow.print();
          console.log('✅ Impression lancée automatiquement');
        } catch (printError) {
          console.error('❌ Erreur lors du lancement de l\'impression:', printError);
          alert('Erreur lors du lancement de l\'impression. Le PDF est ouvert dans une nouvelle fenêtre.');
        }
      };
      
      printWindow.onerror = (error) => {
        console.error('❌ Erreur lors de l\'ouverture de la fenêtre:', error);
        alert('Erreur lors de l\'ouverture de la fenêtre d\'impression.');
      };
      
      // Nettoyer l'URL après 5 secondes
      setTimeout(() => {
        window.URL.revokeObjectURL(blobUrl);
        console.log('🧹 URL nettoyée');
      }, 5000);
      
    } else {
      // Fallback si les popups sont bloqués
      console.warn('⚠️ Popup bloqué, téléchargement du PDF');
      
      // Créer un lien de téléchargement
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${type}_${document}_${travelId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(blobUrl);
      alert('Popup bloqué. Le PDF a été téléchargé.');
    }
    
  } catch (error: any) {
    console.error('❌ Erreur lors de l\'impression directe:', error);
    throw new Error(`Erreur lors de l'impression: ${error.message}`);
  }
};

// Fonction pour éditer une réservation
const editReservation = (reservation: Reservation) => {
  console.log('✏️ [TravelDetailModal] editReservation - Début');
  console.log('✏️ [TravelDetailModal] editReservation - Reservation:', reservation);
  
  selectedReservationForEdit.value = reservation;
  showEditReservationModal.value = true;
  
  console.log('✅ [TravelDetailModal] editReservation - Modal d\'édition ouvert');
};

// Gestionnaire de succès de l'édition
const handleEditSuccess = async (updatedReservation: Reservation) => {
  console.log('✅ [TravelDetailModal] handleEditSuccess - Réservation mise à jour:', updatedReservation);
  
  // Fermer le modal d'édition
  showEditReservationModal.value = false;
  selectedReservationForEdit.value = null;
  
  // Recharger les réservations pour afficher les modifications
  if (props.travel) {
    await loadReservations(props.travel.id);
  }
  
  // Optionnel: afficher une notification de succès
  //alert(`Réservation #${updatedReservation.number} mise à jour avec succès !`);
};

// Gestionnaire d'erreur de l'édition
const handleEditError = (error: string) => {
  console.error('❌ [TravelDetailModal] handleEditError - Erreur:', error);
  alert(`Erreur lors de la mise à jour de la réservation: ${error}`);
};

// Fonction pour annuler l'édition
const handleEditCancel = () => {
  console.log('🚫 [TravelDetailModal] handleEditCancel - Annulation de l\'édition');
  showEditReservationModal.value = false;
  selectedReservationForEdit.value = null;
};


// Fonction pour imprimer le ticket d'une réservation spécifique
const printReservationTicket = async (reservation: Reservation) => {
  try {
    console.log('🖨️ [TravelDetailModal] printReservationTicket - Début');
    console.log('🖨️ [TravelDetailModal] printReservationTicket - Reservation:', reservation);
    
    if (!props.travel) {
      throw new Error('Aucun voyage sélectionné');
    }
    
    if (!reservation.number) {
      throw new Error('Numéro de réservation manquant');
    }
    
    // Déterminer le type de ticket basé sur le type de réservation
    let ticketType: 'bus' | 'bonus' | 'fidelity' = 'bus';
    
    switch (reservation.type) {
      case 'Bonus':
        ticketType = 'bonus';
        break;
      case 'Fidelity':
        ticketType = 'fidelity';
        break;
      case 'Normal':
      default:
        ticketType = 'bus';
        break;
    }
    
    console.log('🖨️ [TravelDetailModal] printReservationTicket - Ticket Type:', ticketType);
    console.log('🖨️ [TravelDetailModal] printReservationTicket - Travel ID:', props.travel.id);
    console.log('🖨️ [TravelDetailModal] printReservationTicket - Reservation Number:', reservation.number);
    
    const result = await printService.printCustomerTicket(
      props.travel.id,
      reservation.number,
      ticketType
    );
    
    if (result.success) {
      console.log('✅ [TravelDetailModal] printReservationTicket - Succès');
      // Optionnel: afficher une notification de succès
    } else {
      throw new Error(result.message || 'Erreur lors de l\'impression du ticket');
    }
    
  } catch (error: any) {
    console.error('❌ [TravelDetailModal] printReservationTicket - Erreur:', error);
    // Optionnel: afficher une notification d'erreur
    alert(`Erreur lors de l'impression du ticket: ${error.message}`);
  }
};

// Fonctions utilitaires pour l'affichage des types de réservation
const getReservationTypeClass = (type: string | undefined): string => {
  switch (type?.toLowerCase()) {
    case 'bonus':
      return 'bg-green-100 text-green-800';
    case 'fidelity':
      return 'bg-purple-100 text-purple-800';
    case 'normal':
    default:
      return 'bg-blue-100 text-blue-800';
  }
};

const getReservationTypeLabel = (type: string | undefined): string => {
  switch (type?.toLowerCase()) {
    case 'bonus':
      return 'Bonus';
    case 'fidelity':
      return 'Fidélité';
    case 'normal':
    default:
      return 'Normal';
  }
};




const getStatusClass = (status: string) => {
  const classes = {
    'confirmed': 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800',
    'pending': 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800',
    'cancelled': 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800'
  };
  return classes[status as keyof typeof classes] || classes.pending;
};

const getStatusLabel = (status: string) => {
  const labels = {
    'confirmed': 'Confirmé',
    'pending': 'En attente',
    'cancelled': 'Annulé'
  };
  return labels[status as keyof typeof labels] || status;
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatTime = (date: Date) => {
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Fonctions utilitaires pour les statuts des tickets de fidélité
const getFidelityStatusLabel = (status: string) => {
  switch (status) {
    case 'active': return 'Actif';
    case 'used': return 'Utilisé';
    case 'expired': return 'Expiré';
    case 'cancelled': return 'Annulé';
    default: return status;
  }
};

const getFidelityStatusClass = (status: string) => {
  switch (status) {
    case 'active': return 'bg-green-900 text-green-300 border border-green-700';
    case 'used': return 'bg-blue-900 text-blue-300 border border-blue-700';
    case 'expired': return 'bg-red-900 text-red-300 border border-red-700';
    case 'cancelled': return 'bg-gray-900 text-gray-300 border border-gray-700';
    default: return 'bg-gray-900 text-gray-300 border border-gray-700';
  }
};

// Fonctions utilitaires pour les statuts des tickets bonus
const getBonusStatusLabel = (status: string) => {
  switch (status) {
    case 'active': return 'Actif';
    case 'used': return 'Utilisé';
    case 'expired': return 'Expiré';
    case 'cancelled': return 'Annulé';
    default: return status;
  }
};

const getBonusStatusClass = (status: string) => {
  switch (status) {
    case 'active': return 'bg-green-900 text-green-300 border border-green-700';
    case 'used': return 'bg-blue-900 text-blue-300 border border-blue-700';
    case 'expired': return 'bg-red-900 text-red-300 border border-red-700';
    case 'cancelled': return 'bg-gray-900 text-gray-300 border border-gray-700';
    default: return 'bg-gray-900 text-gray-300 border border-gray-700';
  }
};

const getRefundStatusLabel = (status: string) => {
  const labels = {
    'Pending': 'En attente',
    'Processed': 'Effectué',
    'Rejected': 'Refusé',
    'None': 'Aucun'
  };
  return labels[status as keyof typeof labels] || status;
};
</script>
