<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-white mb-2">Paramètres</h1>
      <p class="text-gray-400">Configuration du système et préférences</p>
    </div>

    <!-- Navigation des onglets -->
    <div class="mb-8">
      <nav class="flex space-x-8">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'py-2 px-1 border-b-2 font-medium text-sm transition-colors',
            activeTab === tab.id
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
          ]"
        >
          {{ tab.label }}
        </button>
      </nav>
    </div>

    <!-- Contenu des onglets -->
    <div class="space-y-6">
      <!-- Paramètres Généraux -->
      <div v-if="activeTab === 'general'" class="space-y-6">
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Paramètres Généraux</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Nom de l'entreprise</label>
              <input
                v-model="settings.general.company_name"
                type="text"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="GALAXIE - TMS"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Devise par défaut</label>
              <select
                v-model="settings.general.default_currency"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="XAF">XAF - Franc CFA</option>
                <option value="EUR">EUR - Euro</option>
                <option value="USD">USD - Dollar US</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Fuseau horaire</label>
              <select
                v-model="settings.general.timezone"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Africa/Douala">Afrique/Douala (GMT+1)</option>
                <option value="UTC">UTC (GMT+0)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Paramètres d'Impression -->
      <div v-if="activeTab === 'printing'" class="space-y-6">
        <div class="card p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-semibold text-white">Configuration d'Impression</h3>
            <button
              @click="loadPrinters"
              class="px-3 py-1 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm"
              :disabled="loading"
            >
              🔄 Actualiser
            </button>
          </div>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Imprimante par défaut</label>
              <select
                v-model="settings.printing.default_printer"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                :disabled="loading"
              >
                <option value="">Sélectionner une imprimante</option>
                <option
                  v-for="printer in printers"
                  :key="printer.id"
                  :value="printer.id"
                  :disabled="printer.status !== 'online'"
                >
                  {{ printer.name }} ({{ printer.type }})
                  <span v-if="printer.status !== 'online'" class="text-red-400">- {{ printer.status }}</span>
                </option>
              </select>
              <p class="text-xs text-gray-400 mt-1">
                {{ printers.length }} imprimante(s) détectée(s) sur le système
                <span v-if="loading" class="text-blue-400"> - Actualisation en cours...</span>
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Destination des impressions</label>
              <select
                v-model="settings.printing.print_destination"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="local">Impression locale</option>
                <option value="network">Impression réseau</option>
                <option value="cloud">Impression cloud</option>
                <option value="pdf">Génération PDF uniquement</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Nombre de copies par défaut</label>
              <input
                v-model="settings.printing.print_copies"
                type="number"
                min="1"
                max="10"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">URL du Logo</label>
              <input
                v-model="settings.printing.logo_url"
                type="url"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/logo.png"
              />
              <p class="text-xs text-gray-400 mt-1">Laissez vide pour utiliser le logo par défaut</p>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Informations de l'Agence</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Numéros de téléphone</label>
              <div class="space-y-2">
                <div v-for="(phone, index) in settings.printing.agency_phones" :key="index" class="flex gap-2">
                  <input
                    v-model="settings.printing.agency_phones[index]"
                    type="tel"
                    class="flex-1 px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    :placeholder="`Téléphone ${index + 1}`"
                  />
                  <button
                    v-if="settings.printing.agency_phones.length > 1"
                    @click="removePhone(index)"
                    class="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                  >
                    ✕
                  </button>
                </div>
                <button
                  @click="addPhone"
                  class="w-full px-3 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors"
                >
                  + Ajouter un numéro
                </button>
              </div>
              <p class="text-xs text-gray-400 mt-1">Ces numéros apparaîtront sur tous les tickets imprimés</p>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Test d'Impression</h3>
          <div class="space-y-4">
            <p class="text-gray-400 text-sm">Testez la configuration d'impression actuelle</p>
            <div class="flex gap-4">
              <button
                @click="testPrint"
                class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                🖨️ Tester l'impression
              </button>
              <button
                @click="previewPrint"
                class="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors"
              >
                👁️ Aperçu
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Paramètres de Transport -->
      <div v-if="activeTab === 'transport'" class="space-y-6">
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Paramètres de Transport</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Nombre maximum de sièges par véhicule</label>
              <input
                v-model="settings.transport.max_seats"
                type="number"
                min="1"
                max="100"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Délai d'annulation (heures)</label>
              <input
                v-model="settings.transport.cancellation_delay"
                type="number"
                min="1"
                max="48"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div class="flex items-center">
              <input
                v-model="settings.transport.allow_overbooking"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label class="ml-2 block text-sm text-gray-300">Autoriser la surréservation</label>
            </div>
          </div>
        </div>
      </div>

      <!-- Paramètres de Notification -->
      <div v-if="activeTab === 'notifications'" class="space-y-6">
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Notifications</h3>
          <div class="space-y-4">
            <div class="flex items-center">
              <input
                v-model="settings.notifications.email_notifications"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label class="ml-2 block text-sm text-gray-300">Notifications par email</label>
            </div>
            <div class="flex items-center">
              <input
                v-model="settings.notifications.sms_notifications"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label class="ml-2 block text-sm text-gray-300">Notifications par SMS</label>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Email de notification</label>
              <input
                v-model="settings.notifications.notification_email"
                type="email"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="admin@tms.com"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Paramètres de Sécurité -->
      <div v-if="activeTab === 'security'" class="space-y-6">
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Sécurité</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Durée de session (minutes)</label>
              <input
                v-model="settings.security.session_timeout"
                type="number"
                min="15"
                max="480"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p class="text-xs text-gray-400 mt-1">
                Durée d'inactivité avant déconnexion automatique. Par défaut: 120 minutes (2 heures). 
                La session expire après cette période d'inactivité pour des raisons de sécurité.
              </p>
            </div>
            <div class="flex items-center">
              <input
                v-model="settings.security.require_strong_passwords"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label class="ml-2 block text-sm text-gray-300">Exiger des mots de passe forts</label>
            </div>
            <div class="flex items-center">
              <input
                v-model="settings.security.two_factor_auth"
                type="checkbox"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label class="ml-2 block text-sm text-gray-300">Authentification à deux facteurs</label>
            </div>
          </div>
        </div>
      </div>

      <!-- Préférences Utilisateur -->
      <div v-if="activeTab === 'preferences'" class="space-y-6">
        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Apparence</h3>
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Mode d'affichage</label>
                <p class="text-xs text-gray-400">Choisissez entre le mode clair et sombre</p>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-sm text-gray-400">
                  {{ theme === 'light' ? 'Clair' : 'Sombre' }}
                </span>
                <ThemeToggle />
              </div>
            </div>

            <div class="border-t border-gray-600 pt-4">
              <h4 class="text-sm font-medium text-gray-300 mb-2">Aperçu</h4>
              <div class="grid grid-cols-2 gap-4">
                <div class="p-3 rounded-lg bg-white text-gray-900 border">
                  <p class="text-sm font-medium">Mode Clair</p>
                  <p class="text-xs text-gray-600">Texte sur fond blanc</p>
                </div>
                <div class="p-3 rounded-lg bg-gray-800 text-white border border-gray-600">
                  <p class="text-sm font-medium">Mode Sombre</p>
                  <p class="text-xs text-gray-300">Texte sur fond sombre</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <h3 class="text-lg font-semibold text-white mb-4">Langue et Région</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Langue de l'interface</label>
              <select
                v-model="settings.preferences.language"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Format de date</label>
              <select
                v-model="settings.preferences.date_format"
                class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="DD/MM/YYYY">JJ/MM/AAAA (31/12/2024)</option>
                <option value="MM/DD/YYYY">MM/JJ/AAAA (12/31/2024)</option>
                <option value="YYYY-MM-DD">AAAA-MM-JJ (2024-12-31)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Sauvegarder les modifications -->
      <div class="flex justify-end space-x-4">
        <button
          @click="resetSettings"
          class="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors"
          :disabled="saving"
        >
          Réinitialiser
        </button>
        <button
          @click="saveSettings"
          class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
          :disabled="saving"
        >
          <span v-if="saving" class="animate-spin">⏳</span>
          {{ saving ? 'Sauvegarde...' : 'Sauvegarder' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { settingsService, type Printer, type AppSettings } from '@/services/settingsService';
import ThemeToggle from '@/components/ui/ThemeToggle.vue';
import { useTheme } from '@/composables/useTheme';

// État local
const activeTab = ref('general');
const loading = ref(false);
const saving = ref(false);
const printers = ref<Printer[]>([]);

// Thème
const { theme } = useTheme();

const tabs = [
  { id: 'general', label: 'Général' },
  { id: 'printing', label: 'Impression' },
  { id: 'transport', label: 'Transport' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'security', label: 'Sécurité' },
  { id: 'preferences', label: 'Préférences' },
];

// Paramètres par défaut
const settings = reactive<AppSettings>({
  general: {
    company_name: 'GALAXIE - TMS',
    default_currency: 'XAF',
    timezone: 'Africa/Douala',
  },
  printing: {
    default_printer: '',
    print_destination: 'local',
    logo_url: '',
    agency_phones: ['659 20 16 20', '699 22 36 99'],
    print_copies: 1,
  },
  transport: {
    max_seats: 50,
    cancellation_delay: 2,
    allow_overbooking: false,
  },
  notifications: {
    email_notifications: true,
    sms_notifications: false,
    notification_email: 'admin@tms.com',
  },
  security: {
    session_timeout: 120,
    require_strong_passwords: true,
    two_factor_auth: false,
  },
  preferences: {
    language: 'fr',
    date_format: 'DD/MM/YYYY',
  }
});

// Chargement initial
onMounted(async () => {
  await loadSettings();
  await loadPrinters();
});

// Chargement des paramètres
const loadSettings = async () => {
  loading.value = true;
  try {
    const data = await settingsService.getSettings();
    Object.assign(settings, data);
  } catch (error) {
    console.error('Erreur lors du chargement des paramètres:', error);
  } finally {
    loading.value = false;
  }
};

// Chargement des imprimantes
const loadPrinters = async () => {
  try {
    printers.value = await settingsService.getPrinters();
  } catch (error) {
    console.error('Erreur lors du chargement des imprimantes:', error);
  }
};

// Actions
const saveSettings = async () => {
  saving.value = true;
  try {
    const data = await settingsService.updateSettings(settings);
    Object.assign(settings, data);
    alert('Paramètres sauvegardés avec succès !');
  } catch (error) {
    console.error('Erreur lors de la sauvegarde:', error);
    alert('Erreur lors de la sauvegarde des paramètres');
  } finally {
    saving.value = false;
  }
};

// Fonctions pour gérer les numéros de téléphone
const addPhone = () => {
  settings.printing.agency_phones.push('');
};

const removePhone = (index: number) => {
  if (settings.printing.agency_phones.length > 1) {
    settings.printing.agency_phones.splice(index, 1);
  }
};

// Fonctions de test d'impression
const testPrint = async () => {
  try {
    const result = await settingsService.testPrint();
    alert(result.message);
  } catch (error) {
    console.error('Erreur lors du test d\'impression:', error);
    alert('Erreur lors du test d\'impression');
  }
};

const previewPrint = () => {
  alert('Fonction d\'aperçu d\'impression - À implémenter avec l\'API d\'impression');
};

const resetSettings = () => {
  if (confirm('Êtes-vous sûr de vouloir réinitialiser tous les paramètres ?')) {
    // Réinitialiser aux valeurs par défaut
    Object.assign(settings, {
      general: {
        company_name: 'GALAXIE - TMS',
        default_currency: 'XAF',
        timezone: 'Africa/Douala',
      },
      printing: {
        default_printer: '',
        print_destination: 'local',
        logo_url: '',
        agency_phones: ['659 20 16 20', '699 22 36 99'],
        print_copies: 1,
      },
      transport: {
        max_seats: 50,
        cancellation_delay: 2,
        allow_overbooking: false,
      },
      notifications: {
        email_notifications: true,
        sms_notifications: false,
        notification_email: 'admin@tms.com',
      },
      security: {
        session_timeout: 120,
        require_strong_passwords: true,
        two_factor_auth: false,
      },
      preferences: {
        language: 'fr',
        date_format: 'DD/MM/YYYY',
      }
    });
    alert('Paramètres réinitialisés !');
  }
};
</script>

<style scoped>
.card {
  background: #1f2937;
  border: 1px solid #374151;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
</style>
