<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Nom</label>
        <input
          v-model="formData.name"
          type="text"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Nom du client"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Prénom</label>
        <input
          v-model="formData.first_name"
          type="text"
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Prénom du client"
        />
      </div>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Numéro CNI/Passeport</label>
        <input
          v-model="formData.nic_number"
          type="text"
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Numéro de pièce d'identité"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Type de pièce</label>
        <select
          v-model="formData.nic_type"
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="None">Aucun</option>
          <option value="NIC">CNI</option>
          <option value="Recipe">Reçu</option>
          <option value="Passeport">Passeport</option>
        </select>
      </div>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Email</label>
        <input
          v-model="formData.email"
          type="email"
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="client@email.com"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">Téléphone</label>
        <input
          v-model="formData.phone"
          type="tel"
          required
          class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="+237 123 456 789"
        />
      </div>
    </div>
    
    <div>
      <label class="block text-sm font-medium text-gray-300 mb-2">Statut</label>
      <select
        v-model="formData.status"
        required
        class="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="active">Actif</option>
        <option value="inactive">Inactif</option>
        <option value="blocked">Bloqué</option>
      </select>
    </div>
    
    <div class="flex justify-end space-x-3 pt-4">
      <button
        type="button"
        @click="$emit('cancel')"
        class="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-700 transition-colors"
      >
        Annuler
      </button>
      <button
        type="submit"
        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
      >
        {{ customer ? 'Modifier' : 'Créer' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Customer } from '@/types';

interface Props {
  customer?: Customer;
}

interface Emits {
  (e: 'submit', data: Partial<Customer>): void;
  (e: 'cancel'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formData = ref<Partial<Customer>>({
  name: '',
  email: '',
  phone: '',
  nic_number: '',
  nic_type: 'None',
  status: 'active',
});

// Initialiser le formulaire avec les données du client
watch(() => props.customer, (newCustomer) => {
  if (newCustomer) {
    formData.value = { ...newCustomer };
  } else {
    formData.value = {
      name: '',
      first_name: '',
      email: '',
      phone: '',
      nic_number: '',
      nic_type: 'None',
      status: 'active',
    };
  }
}, { immediate: true });

const handleSubmit = () => {
  emit('submit', formData.value);
};
</script>

