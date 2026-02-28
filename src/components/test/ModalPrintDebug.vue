<template>
  <div class="modal-print-debug">
    <h2>🔍 Diagnostic - Impression Modal Réservation</h2>
    
    <div class="debug-section">
      <h3>État de l'Application</h3>
      <div class="status-grid">
        <div class="status-item" :class="{ success: appState.vue, error: !appState.vue }">
          <span class="status-icon">{{ appState.vue ? '✅' : '❌' }}</span>
          <span>Vue.js</span>
        </div>
        <div class="status-item" :class="{ success: appState.auth, error: !appState.auth }">
          <span class="status-icon">{{ appState.auth ? '✅' : '❌' }}</span>
          <span>Authentification</span>
        </div>
        <div class="status-item" :class="{ success: appState.api, error: !appState.api }">
          <span class="status-icon">{{ appState.api ? '✅' : '❌' }}</span>
          <span>API Backend</span>
        </div>
        <div class="status-item" :class="{ success: appState.popup, error: !appState.popup }">
          <span class="status-icon">{{ appState.popup ? '✅' : '❌' }}</span>
          <span>Popups</span>
        </div>
      </div>
    </div>

    <div class="debug-section">
      <h3>Test d'Impression Modal</h3>
      <div class="test-controls">
        <div class="form-group">
          <label>Travel ID:</label>
          <input v-model="testData.travelId" type="number" placeholder="2" />
        </div>
        <div class="form-group">
          <label>Réservation Number:</label>
          <input v-model="testData.reservationNumber" type="number" placeholder="1" />
        </div>
        <div class="form-group">
          <label>Type de Réservation:</label>
          <select v-model="testData.reservationType">
            <option value="Normal">Normal</option>
            <option value="Bonus">Bonus</option>
            <option value="Fidelity">Fidelity</option>
          </select>
        </div>
      </div>
      
      <div class="test-buttons">
        <button @click="testModalPrint" :disabled="loading">
          {{ loading ? '⏳ Test en cours...' : '🖨️ Tester Impression Modal' }}
        </button>
        <button @click="testDirectAPI" :disabled="loading">
          {{ loading ? '⏳ Test en cours...' : '🔗 Tester API Directe' }}
        </button>
        <button @click="testServiceCall" :disabled="loading">
          {{ loading ? '⏳ Test en cours...' : '⚙️ Tester Service' }}
        </button>
      </div>
      
      <div v-if="testResult" :class="['test-result', testResult.success ? 'success' : 'error']">
        <h4>{{ testResult.success ? '✅ Succès' : '❌ Échec' }}</h4>
        <p>{{ testResult.message }}</p>
        <details v-if="testResult.details">
          <summary>Détails techniques</summary>
          <pre>{{ testResult.details }}</pre>
        </details>
      </div>
    </div>

    <div class="debug-section">
      <h3>Logs de Diagnostic</h3>
      <div class="logs-container">
        <div v-for="(log, index) in logs" :key="index" :class="['log-entry', log.type]">
          <span class="log-time">{{ log.time }}</span>
          <span class="log-message">{{ log.message }}</span>
        </div>
      </div>
      <button @click="clearLogs" class="clear-logs-btn">Effacer les logs</button>
    </div>

    <div class="debug-section">
      <h3>Scénarios de Test Automatiques</h3>
      <div class="scenario-buttons">
        <button @click="runAllScenarios" :disabled="runningScenarios">
          {{ runningScenarios ? '⏳ Tests en cours...' : '🚀 Lancer Tous les Tests' }}
        </button>
        <button @click="testValidData" :disabled="runningScenarios">✅ Données Valides</button>
        <button @click="testInvalidTravel" :disabled="runningScenarios">❌ Voyage Invalide</button>
        <button @click="testInvalidReservation" :disabled="runningScenarios">❌ Réservation Invalide</button>
        <button @click="testNetworkError" :disabled="runningScenarios">🌐 Erreur Réseau</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { printService } from '@/services';

// État de l'application
const appState = ref({
  vue: false,
  auth: false,
  api: false,
  popup: false
});

// Données de test
const testData = ref({
  travelId: 2,
  reservationNumber: 1,
  reservationType: 'Normal'
});

// État du composant
const loading = ref(false);
const runningScenarios = ref(false);
const testResult = ref<{ success: boolean; message: string; details?: string } | null>(null);
const logs = ref<Array<{ time: string; message: string; type: 'info' | 'success' | 'error' | 'warning' }>>([]);

// Ajouter un log
const addLog = (message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') => {
  const now = new Date();
  const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
  logs.value.unshift({ time, message, type });
  
  // Limiter le nombre de logs
  if (logs.value.length > 50) {
    logs.value = logs.value.slice(0, 50);
  }
};

// Effacer les logs
const clearLogs = () => {
  logs.value = [];
};

// Vérifier l'état de l'application
const checkApplicationState = async () => {
  addLog('🔍 Vérification de l\'état de l\'application', 'info');
  
  // Vue.js
  appState.value.vue = !!window.Vue;
  addLog(`Vue.js: ${appState.value.vue ? '✅ Détecté' : '❌ Non détecté'}`, appState.value.vue ? 'success' : 'error');
  
  // Authentification
  const token = localStorage.getItem('auth_token');
  appState.value.auth = !!token;
  addLog(`Authentification: ${appState.value.auth ? '✅ Token présent' : '❌ Token manquant'}`, appState.value.auth ? 'success' : 'error');
  
  // API Backend
  try {
    const response = await fetch('http://localhost:8000/api/travels', {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    appState.value.api = response.ok;
    addLog(`API Backend: ${appState.value.api ? '✅ Accessible' : '❌ Inaccessible'}`, appState.value.api ? 'success' : 'error');
  } catch (error) {
    appState.value.api = false;
    addLog(`API Backend: ❌ Erreur - ${error.message}`, 'error');
  }
  
  // Popups
  try {
    const testWindow = window.open('', '_blank');
    if (testWindow) {
      testWindow.close();
      appState.value.popup = true;
      addLog('Popups: ✅ Autorisés', 'success');
    } else {
      appState.value.popup = false;
      addLog('Popups: ❌ Bloqués', 'error');
    }
  } catch (error) {
    appState.value.popup = false;
    addLog(`Popups: ❌ Erreur - ${error.message}`, 'error');
  }
};

// Tester l'impression depuis le modal (simulation)
const testModalPrint = async () => {
  loading.value = true;
  testResult.value = null;
  addLog('🖨️ Test d\'impression depuis le modal', 'info');
  
  try {
    // Simuler la fonction printReservationTicket du modal
    const mockReservation = {
      id: 1,
      number: testData.value.reservationNumber,
      type: testData.value.reservationType,
      travel_id: testData.value.travelId
    };
    
    addLog(`Réservation simulée: #${mockReservation.number} (${mockReservation.type})`, 'info');
    
    // Déterminer le type de ticket
    let ticketType: 'bus' | 'bonus' | 'fidelity' = 'bus';
    switch (mockReservation.type) {
      case 'Bonus': ticketType = 'bonus'; break;
      case 'Fidelity': ticketType = 'fidelity'; break;
      case 'Normal': default: ticketType = 'bus'; break;
    }
    
    addLog(`Type de ticket détecté: ${ticketType}`, 'info');
    
    // Appel au service d'impression
    const result = await printService.printCustomerTicket(
      mockReservation.travel_id,
      mockReservation.number,
      ticketType
    );
    
    if (result.success) {
      testResult.value = {
        success: true,
        message: 'Impression réussie depuis le modal !',
        details: `Travel ID: ${mockReservation.travel_id}, Reservation: ${mockReservation.number}, Type: ${ticketType}`
      };
      addLog('✅ Impression réussie depuis le modal', 'success');
    } else {
      throw new Error(result.message || 'Erreur lors de l\'impression');
    }
    
  } catch (error: any) {
    testResult.value = {
      success: false,
      message: `Erreur d'impression: ${error.message}`,
      details: error.stack
    };
    addLog(`❌ Erreur d'impression: ${error.message}`, 'error');
  } finally {
    loading.value = false;
  }
};

// Tester l'API directe
const testDirectAPI = async () => {
  loading.value = true;
  testResult.value = null;
  addLog('🔗 Test API directe', 'info');
  
  try {
    let ticketType = 'bus';
    switch (testData.value.reservationType) {
      case 'Bonus': ticketType = 'bonus'; break;
      case 'Fidelity': ticketType = 'fidelity'; break;
      case 'Normal': default: ticketType = 'bus'; break;
    }
    
    const url = `http://localhost:8000/api/travels/${testData.value.travelId}/tickets/${ticketType}?numbers=${testData.value.reservationNumber}`;
    addLog(`URL API: ${url}`, 'info');
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/pdf',
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const blob = await response.blob();
      testResult.value = {
        success: true,
        message: `API directe fonctionne ! PDF généré (${blob.size} bytes)`,
        details: `Status: ${response.status}, Type: ${blob.type}`
      };
      addLog(`✅ API directe OK - ${blob.size} bytes`, 'success');
    } else {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }
    
  } catch (error: any) {
    testResult.value = {
      success: false,
      message: `Erreur API directe: ${error.message}`,
      details: error.stack
    };
    addLog(`❌ Erreur API: ${error.message}`, 'error');
  } finally {
    loading.value = false;
  }
};

// Tester l'appel du service
const testServiceCall = async () => {
  loading.value = true;
  testResult.value = null;
  addLog('⚙️ Test appel du service', 'info');
  
  try {
    let ticketType: 'bus' | 'bonus' | 'fidelity' = 'bus';
    switch (testData.value.reservationType) {
      case 'Bonus': ticketType = 'bonus'; break;
      case 'Fidelity': ticketType = 'fidelity'; break;
      case 'Normal': default: ticketType = 'bus'; break;
    }
    
    addLog(`Appel du service avec: Travel ID ${testData.value.travelId}, Reservation ${testData.value.reservationNumber}, Type ${ticketType}`, 'info');
    
    const result = await printService.printCustomerTicket(
      testData.value.travelId,
      testData.value.reservationNumber,
      ticketType
    );
    
    if (result.success) {
      testResult.value = {
        success: true,
        message: 'Service d\'impression fonctionne !',
        details: `Résultat: ${JSON.stringify(result, null, 2)}`
      };
      addLog('✅ Service d\'impression OK', 'success');
    } else {
      throw new Error(result.message || 'Erreur du service');
    }
    
  } catch (error: any) {
    testResult.value = {
      success: false,
      message: `Erreur du service: ${error.message}`,
      details: error.stack
    };
    addLog(`❌ Erreur service: ${error.message}`, 'error');
  } finally {
    loading.value = false;
  }
};

// Scénarios de test automatiques
const testValidData = async () => {
  addLog('🧪 Test avec données valides', 'info');
  testData.value = { travelId: 2, reservationNumber: 1, reservationType: 'Normal' };
  await testModalPrint();
};

const testInvalidTravel = async () => {
  addLog('🧪 Test avec voyage invalide', 'info');
  testData.value = { travelId: 999, reservationNumber: 1, reservationType: 'Normal' };
  await testModalPrint();
};

const testInvalidReservation = async () => {
  addLog('🧪 Test avec réservation invalide', 'info');
  testData.value = { travelId: 2, reservationNumber: 999, reservationType: 'Normal' };
  await testModalPrint();
};

const testNetworkError = async () => {
  addLog('🧪 Test erreur réseau simulée', 'info');
  // Simuler une erreur réseau en modifiant temporairement l'URL
  const originalUrl = 'http://localhost:8000/api';
  // Note: Dans un vrai test, on pourrait mocker la requête
  addLog('⚠️ Test d\'erreur réseau non implémenté dans cette version', 'warning');
};

const runAllScenarios = async () => {
  runningScenarios.value = true;
  addLog('🚀 Lancement de tous les scénarios de test', 'info');
  
  const scenarios = [
    { name: 'Données valides', fn: testValidData },
    { name: 'Voyage invalide', fn: testInvalidTravel },
    { name: 'Réservation invalide', fn: testInvalidReservation },
    { name: 'Erreur réseau', fn: testNetworkError }
  ];
  
  for (const scenario of scenarios) {
    addLog(`🔄 Exécution: ${scenario.name}`, 'info');
    try {
      await scenario.fn();
    } catch (error) {
      addLog(`❌ Erreur dans ${scenario.name}: ${error.message}`, 'error');
    }
    await new Promise(resolve => setTimeout(resolve, 1000)); // Pause entre les tests
  }
  
  runningScenarios.value = false;
  addLog('🏁 Tous les scénarios terminés', 'success');
};

// Initialisation
onMounted(async () => {
  await checkApplicationState();
});
</script>

<style scoped>
.modal-print-debug {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.debug-section {
  margin: 20px 0;
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #f9f9f9;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin: 15px 0;
}

.status-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border-radius: 6px;
  font-weight: 500;
}

.status-item.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-item.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.status-icon {
  margin-right: 10px;
  font-size: 18px;
}

.form-group {
  margin: 10px 0;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.test-buttons {
  display: flex;
  gap: 10px;
  margin: 20px 0;
  flex-wrap: wrap;
}

.scenario-buttons {
  display: flex;
  gap: 10px;
  margin: 15px 0;
  flex-wrap: wrap;
}

button {
  background: #007bff;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

button:hover:not(:disabled) {
  background: #0056b3;
}

button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.test-result {
  margin: 20px 0;
  padding: 15px;
  border-radius: 6px;
  border-left: 4px solid;
}

.test-result.success {
  background: #d4edda;
  color: #155724;
  border-left-color: #28a745;
}

.test-result.error {
  background: #f8d7da;
  color: #721c24;
  border-left-color: #dc3545;
}

.test-result details {
  margin-top: 10px;
}

.test-result pre {
  background: rgba(0,0,0,0.1);
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
  margin-top: 10px;
}

.logs-container {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  padding: 10px;
}

.log-entry {
  display: flex;
  margin: 5px 0;
  padding: 5px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
}

.log-entry.info {
  background: #e3f2fd;
  color: #1565c0;
}

.log-entry.success {
  background: #e8f5e8;
  color: #2e7d32;
}

.log-entry.error {
  background: #ffebee;
  color: #c62828;
}

.log-entry.warning {
  background: #fff3e0;
  color: #ef6c00;
}

.log-time {
  margin-right: 10px;
  font-weight: bold;
  min-width: 80px;
}

.clear-logs-btn {
  background: #6c757d;
  margin-top: 10px;
}

.clear-logs-btn:hover:not(:disabled) {
  background: #545b62;
}

h2, h3 {
  color: #333;
  margin-bottom: 15px;
}

h2 {
  text-align: center;
  border-bottom: 2px solid #007bff;
  padding-bottom: 10px;
}
</style>
