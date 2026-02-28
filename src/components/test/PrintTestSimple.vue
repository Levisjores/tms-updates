<template>
  <div class="print-test-container">
    <h2>🧪 Test d'Impression Simple</h2>
    
    <div class="test-section">
      <h3>Test API Direct</h3>
      <button @click="testDirectAPI" :disabled="loading">
        {{ loading ? '⏳ Test en cours...' : '🔗 Tester API Directe' }}
      </button>
      <div v-if="result" :class="['result', result.success ? 'success' : 'error']">
        {{ result.message }}
      </div>
    </div>

    <div class="test-section">
      <h3>Test Service d'Impression</h3>
      <button @click="testPrintService" :disabled="loading">
        {{ loading ? '⏳ Test en cours...' : '🖨️ Tester Service d\'Impression' }}
      </button>
      <div v-if="serviceResult" :class="['result', serviceResult.success ? 'success' : 'error']">
        {{ serviceResult.message }}
      </div>
    </div>

    <div class="test-section">
      <h3>Test avec Données Réelles</h3>
      <div class="form-group">
        <label>Travel ID:</label>
        <input v-model="testTravelId" type="number" placeholder="2" />
      </div>
      <div class="form-group">
        <label>Réservation Number:</label>
        <input v-model="testReservationNumber" type="number" placeholder="1" />
      </div>
      <div class="form-group">
        <label>Type de Ticket:</label>
        <select v-model="testTicketType">
          <option value="bus">Bus</option>
          <option value="bonus">Bonus</option>
          <option value="fidelity">Fidelity</option>
        </select>
      </div>
      <button @click="testRealData" :disabled="loading">
        {{ loading ? '⏳ Test en cours...' : '🎯 Tester avec Données Réelles' }}
      </button>
      <div v-if="realResult" :class="['result', realResult.success ? 'success' : 'error']">
        {{ realResult.message }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { printService } from '@/services';

// État réactif
const loading = ref(false);
const result = ref<{ success: boolean; message: string } | null>(null);
const serviceResult = ref<{ success: boolean; message: string } | null>(null);
const realResult = ref<{ success: boolean; message: string } | null>(null);

// Paramètres de test
const testTravelId = ref(2);
const testReservationNumber = ref(1);
const testTicketType = ref<'bus' | 'bonus' | 'fidelity'>('bus');

// Test API directe
const testDirectAPI = async () => {
  loading.value = true;
  result.value = null;
  
  try {
    console.log('🧪 [PrintTestSimple] testDirectAPI - Début');
    
    const response = await fetch(`http://localhost:8000/api/travels/${testTravelId.value}/tickets/${testTicketType.value}?numbers=${testReservationNumber.value}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/pdf',
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const blob = await response.blob();
      console.log('✅ [PrintTestSimple] testDirectAPI - Succès, taille:', blob.size);
      
      // Ouvrir le PDF
      const blobUrl = URL.createObjectURL(blob);
      const printWindow = window.open(blobUrl, '_blank');
      
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
          setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
        };
      }
      
      result.value = {
        success: true,
        message: `✅ API directe fonctionne ! PDF généré (${blob.size} bytes)`
      };
    } else {
      const errorText = await response.text();
      console.error('❌ [PrintTestSimple] testDirectAPI - Erreur:', response.status, errorText);
      result.value = {
        success: false,
        message: `❌ Erreur API: ${response.status} - ${errorText}`
      };
    }
  } catch (error: any) {
    console.error('❌ [PrintTestSimple] testDirectAPI - Exception:', error);
    result.value = {
      success: false,
      message: `❌ Erreur: ${error.message}`
    };
  } finally {
    loading.value = false;
  }
};

// Test service d'impression
const testPrintService = async () => {
  loading.value = true;
  serviceResult.value = null;
  
  try {
    console.log('🧪 [PrintTestSimple] testPrintService - Début');
    
    const result = await printService.printCustomerTicket(
      testTravelId.value,
      testReservationNumber.value,
      testTicketType.value
    );
    
    console.log('🧪 [PrintTestSimple] testPrintService - Résultat:', result);
    
    serviceResult.value = {
      success: result.success,
      message: result.success ? '✅ Service d\'impression fonctionne !' : `❌ ${result.message}`
    };
  } catch (error: any) {
    console.error('❌ [PrintTestSimple] testPrintService - Exception:', error);
    serviceResult.value = {
      success: false,
      message: `❌ Erreur service: ${error.message}`
    };
  } finally {
    loading.value = false;
  }
};

// Test avec données réelles
const testRealData = async () => {
  loading.value = true;
  realResult.value = null;
  
  try {
    console.log('🧪 [PrintTestSimple] testRealData - Début');
    console.log('🧪 [PrintTestSimple] testRealData - Paramètres:', {
      travelId: testTravelId.value,
      reservationNumber: testReservationNumber.value,
      ticketType: testTicketType.value
    });
    
    const result = await printService.printCustomerTicket(
      testTravelId.value,
      testReservationNumber.value,
      testTicketType.value
    );
    
    console.log('🧪 [PrintTestSimple] testRealData - Résultat:', result);
    
    realResult.value = {
      success: result.success,
      message: result.success 
        ? `✅ Impression réussie ! Ticket ${testTicketType.value} pour la réservation #${testReservationNumber.value}`
        : `❌ ${result.message}`
    };
  } catch (error: any) {
    console.error('❌ [PrintTestSimple] testRealData - Exception:', error);
    realResult.value = {
      success: false,
      message: `❌ Erreur: ${error.message}`
    };
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.print-test-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.test-section {
  margin: 20px 0;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #f9f9f9;
}

.form-group {
  margin: 10px 0;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

button {
  background: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 5px;
  cursor: pointer;
  margin: 5px 0;
}

button:hover:not(:disabled) {
  background: #0056b3;
}

button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.result {
  margin-top: 10px;
  padding: 10px;
  border-radius: 4px;
  font-weight: bold;
}

.result.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.result.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

h2, h3 {
  color: #333;
}

h2 {
  text-align: center;
  margin-bottom: 30px;
}
</style>
