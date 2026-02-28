<template>
  <form @submit.prevent="handleSubmit">
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-1">
          Code *
        </label>
        <input
          v-model="form.code"
          type="text"
          required
          class="input"
          placeholder="Ex: SANG"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-1">
          Ville *
        </label>
        <input
          v-model="form.city"
          type="text"
          required
          class="input"
          placeholder="Ex: Sangmélima"
        />
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">
            Tarif Classique (FCFA) *
          </label>
          <input
            v-model.number="form.classic_price"
            type="number"
            required
            min="0"
            class="input"
            placeholder="1500"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">
            Tarif VIP (FCFA)
          </label>
          <input
            v-model.number="form.vip_price"
            type="number"
            min="0"
            class="input"
            placeholder="3000"
          />
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-1">
          Téléphone
        </label>
        <input
          v-model="form.phone"
          type="tel"
          class="input"
          placeholder="678181524"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-1">
          Péage (FCFA)
        </label>
        <input
          v-model.number="form.toll"
          type="number"
          min="0"
          class="input"
          placeholder="898"
        />
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Destination } from '@/types';

interface Props {
  destination?: Destination;
}

interface DestinationFormData {
  code: string;
  city: string;
  classic_price: number;
  vip_price: number;
  phone: string;
  toll: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: DestinationFormData];
}>();

const form = ref<DestinationFormData>({
  code: '',
  city: '',
  classic_price: 0,
  vip_price: 0,
  phone: '',
  toll: 0,
});

const handleSubmit = () => {
  console.log('📝 [DestinationForm] handleSubmit - Données du formulaire:', form.value);
  emit('submit', form.value);
};

// Exposer les données du formulaire pour le parent
const getFormData = () => {
  console.log('📤 [DestinationForm] getFormData - Retour des données:', form.value);
  return form.value;
};

// Charger les données si on édite une destination
watch(() => props.destination, (destination) => {
  if (destination) {
    form.value = {
      code: destination.code,
      city: destination.city,
      classic_price: destination.classic_price,
      vip_price: destination.vip_price,
      phone: destination.phone || '',
      toll: destination.toll || 0,
    };
  }
}, { immediate: true });

defineExpose({ 
  form,
  getFormData
});
</script>