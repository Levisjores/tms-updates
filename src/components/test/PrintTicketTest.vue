<template>
  <div class="p-6 bg-gray-900 min-h-screen">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-2xl font-bold text-white mb-6">Test d'Impression de Tickets</h1>
      
      <!-- Informations du voyage -->
      <div class="bg-gray-800 rounded-lg p-4 mb-6">
        <h2 class="text-lg font-semibold text-white mb-4">Informations du Voyage</h2>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1">ID du Voyage</label>
            <input
              v-model="travelId"
              type="number"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              placeholder="Ex: 1"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1">Numéro de Réservation</label>
            <input
              v-model="reservationNumber"
              type="number"
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              placeholder="Ex: 123"
            />
          </div>
        </div>
      </div>

      <!-- Type de ticket -->
      <div class="bg-gray-800 rounded-lg p-4 mb-6">
        <h2 class="text-lg font-semibold text-white mb-4">Type de Ticket</h2>
        <div class="grid grid-cols-3 gap-4">
          <label class="flex items-center space-x-2 cursor-pointer">
            <input
              v-model="ticketType"
              type="radio"
              value="bus"
              class="text-blue-600"
            />
            <span class="text-white">Bus (Normal)</span>
          </label>
          <label class="flex items-center space-x-2 cursor-pointer">
            <input
              v-model="ticketType"
              type="radio"
              value="bonus"
              class="text-blue-600"
            />
            <span class="text-white">Bonus</span>
          </label>
          <label class="flex items-center space-x-2 cursor-pointer">
            <input
              v-model="ticketType"
              type="radio"
              value="fidelity"
              class="text-blue-600"
            />
            <span class="text-white">Fidélité</span>
          </label>
        </div>
      </div>

      <!-- Boutons de test -->
      <div class="bg-gray-800 rounded-lg p-4 mb-6">
        <h2 class="text-lg font-semibold text-white mb-4">Actions de Test</h2>
        <div class="flex flex-wrap gap-4">
          <PrintTicketButton
            :travel-id="parseInt(travelId) || 0"
            :reservation-number="parseInt(reservationNumber) || 0"
            :variant="'primary'"
            :label="'Imprimer Ticket'"
            :show-label="true"
            :show-dropdown="true"
            @print="handlePrint"
            @download="handleDownload"
            @error="handleError"
          />
          
          <button
            @click="testDirectPrint"
            :disabled="loading"
            class="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors disabled:opacity-50"
          >
            <svg v-if="!loading" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
            </svg>
            <div v-else class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            <span>Test Direct</span>
          </button>
        </div>
      </div>

      <!-- Logs -->
      <div class="bg-gray-800 rounded-lg p-4">
        <h2 class="text-lg font-semibold text-white mb-4">Logs</h2>
        <div class="bg-black rounded-md p-4 max-h-64 overflow-y-auto">
          <pre class="text-green-400 text-sm whitespace-pre-wrap">{{ logs }}</pre>
        </div>
        <button
          @click="clearLogs"
          class="mt-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm"
        >
          Effacer les logs
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import PrintTicketButton from '@/components/ui/PrintTicketButton.vue';
import { printService } from '@/services/printService';

// État du composant
const travelId = ref('1');
const reservationNumber = ref('123');
const ticketType = ref<'bus' | 'bonus' | 'fidelity'>('bus');
const loading = ref(false);
const logs = ref('');

// Fonction pour ajouter des logs
const addLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString();
  logs.value += `[${timestamp}] ${message}\n`;
};

// Gestionnaires d'événements
const handlePrint = (type: string) => {
  addLog(`✅ Impression réussie - Type: ${type}`);
};

const handleDownload = () => {
  addLog('✅ Téléchargement réussi');
};

const handleError = (error: string) => {
  addLog(`❌ Erreur: ${error}`);
};

// Test direct d'impression
const testDirectPrint = async () => {
  loading.value = true;
  addLog('🔄 Test d\'impression directe...');
  
  try {
    const result = await printService.printCustomerTicket(
      parseInt(travelId.value) || 1,
      parseInt(reservationNumber.value) || 123,
      ticketType.value
    );
    
    if (result.success) {
      addLog('✅ Impression directe réussie');
    } else {
      addLog(`❌ Impression directe échouée: ${result.message}`);
    }
  } catch (error: any) {
    addLog(`❌ Erreur impression directe: ${error.message}`);
  } finally {
    loading.value = false;
  }
};

// Effacer les logs
const clearLogs = () => {
  logs.value = '';
};

// Log initial
addLog('🚀 Composant de test d\'impression initialisé');
</script>
