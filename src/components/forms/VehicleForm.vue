<template>
  <form @submit.prevent="handleSubmit">
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-1">
          Nom *
        </label>
        <input
          v-model="form.name"
          type="text"
          required
          class="input"
          placeholder="Ex: Loko Express"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-1">
          Immatriculation *
        </label>
        <input
          v-model="form.reg_number"
          type="text"
          required
          class="input"
          placeholder="Ex: LT717"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-1">
          Classe *
        </label>
        <select
          v-model="form.class_code"
          required
          class="select"
        >
          <option value="">Sélectionner une classe</option>
          <option value="1">CLS (Classique)</option>
          <option value="2">VIP</option>
          <option value="3">Express</option>
        </select>
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-1">
          Nombre de sièges *
        </label>
        <input
          v-model.number="form.seat_count"
          type="number"
          required
          min="5"
          max="50"
          class="input"
          placeholder="35"
        />
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Vehicle } from '@/types';

interface Props {
  vehicle?: Vehicle;
}

interface VehicleFormData {
  name: string;
  reg_number: string;
  class_code: 'VIP' | 'CLS' | '';
  seat_count: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: VehicleFormData];
}>();

const form = ref<VehicleFormData>({
  name: '',
  reg_number: '',
  class_code: '',
  seat_count: 0,
});

const handleSubmit = () => {
  console.log('📝 [VehicleForm] handleSubmit - Données du formulaire:', form.value);
  emit('submit', form.value);
};

// Exposer les données du formulaire pour le parent
const getFormData = () => {
  console.log('📤 [VehicleForm] getFormData - Retour des données:', form.value);
  return form.value;
};

// Charger les données si on édite un véhicule
watch(() => props.vehicle, (vehicle) => {
  if (vehicle) {
    form.value = {
      name: vehicle.name,
      reg_number: vehicle.reg_number,
      class_code: vehicle.class_code,
      seat_count: vehicle.seat_count,
    };
  }
}, { immediate: true });

defineExpose({ 
  form,
  getFormData
});
</script>