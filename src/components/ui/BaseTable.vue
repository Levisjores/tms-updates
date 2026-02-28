<template>
  <div class="modern-table-container">
    <!-- Header -->
    <div class="table-header">
      <div class="table-title-section">
        <h2 class="table-title">{{ title }}</h2>
        <p v-if="subtitle" class="table-subtitle">{{ subtitle }}</p>
      </div>
      <div class="table-actions">
        <button class="table-action-btn refresh" title="Actualiser" @click="refresh">
          <ArrowPathIcon />
        </button>
        <button class="table-action-btn add" title="Ajouter" @click="$emit('add')">
          <PlusIcon />
        </button>
      </div>
    </div>
    
    <!-- Search and Filters -->
    <div class="table-toolbar">
      <div class="table-search">
        <div class="search-input-container">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher..."
            class="table-search-input"
          />
          <button v-if="searchQuery" @click="searchQuery = ''" class="clear-search-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="table-stats">
        <span class="table-count">{{ filteredData.length }} élément{{ filteredData.length > 1 ? 's' : '' }}</span>
      </div>
    </div>
    
    <!-- Table -->
    <div class="table-wrapper">
      <table class="modern-table">
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              :class="{ 'sortable': column.sortable, 'sorted': sortKey === column.key }"
              @click="column.sortable ? handleSort(column.key) : null"
            >
              <div class="table-header-cell">
                <span class="column-label">{{ column.label }}</span>
                <template v-if="column.sortable">
                  <div class="sort-indicators">
                    <ChevronUpIcon
                      v-if="sortKey === column.key && sortOrder === 'asc'"
                      class="sort-icon active"
                    />
                    <ChevronDownIcon
                      v-else-if="sortKey === column.key && sortOrder === 'desc'"
                      class="sort-icon active"
                    />
                    <ChevronUpDownIcon
                      v-else
                      class="sort-icon inactive"
                    />
                  </div>
                </template>
              </div>
            </th>
            <th v-if="actions && actions.length > 0" class="actions-column">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in paginatedData"
            :key="item?.id || index"
            :class="{ 'selected': selectedRow === index, 'table-row': true }"
            @click="selectRow(index)"
            @dblclick="$emit('row-double-click', item)"
            @contextmenu.prevent="$emit('row-context-menu', $event, item)"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="table-cell"
            >
              <slot :name="column.key" :item="item" :value="getNestedValue(item, column.key)">
                {{ getNestedValue(item, column.key) }}
              </slot>
            </td>
            <td v-if="actions && actions.length > 0" class="actions-cell">
              <div class="action-buttons">
                <button
                  v-for="action in actions"
                  :key="action.name"
                  :class="['action-btn', action.variant || 'default']"
                  :title="action.label"
                  @click.stop="handleAction(action, item)"
                >
                  <component :is="action.icon" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      
      <!-- Empty State -->
      <div v-if="filteredData.length === 0" class="table-empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <h3 class="empty-title">Aucun élément trouvé</h3>
        <p class="empty-description">
          {{ searchQuery ? 'Aucun résultat pour votre recherche.' : 'Commencez par ajouter un nouvel élément.' }}
        </p>
        <BaseButton v-if="!searchQuery" variant="primary" @click="$emit('add')">
          Ajouter un élément
        </BaseButton>
      </div>
    </div>
    
    <!-- Pagination -->
    <div v-if="showPagination && totalPages > 1" class="modern-pagination">
      <div class="pagination-info">
        <span class="pagination-text">
          Affichage de {{ startIndex + 1 }} à {{ endIndex }} sur {{ filteredData.length }} éléments
        </span>
      </div>
      <div class="pagination-controls">
        <button 
          class="pagination-btn"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
        </button>
        <div class="pagination-pages">
          <button
            v-for="page in visiblePages"
            :key="page"
            :class="['pagination-page', { 'active': page === currentPage }]"
            @click="currentPage = page"
          >
            {{ page }}
          </button>
        </div>
        <button 
          class="pagination-btn"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="9,18 15,12 9,6"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ArrowPathIcon,
  PlusIcon,
  PencilIcon,
  MinusIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronUpDownIcon,
} from '@heroicons/vue/24/outline';
import BaseButton from './BaseButton.vue';
import type { TableColumn } from '@/types';

interface TableAction {
  name: string;
  label: string;
  icon: any;
  variant?: 'default' | 'danger' | 'primary' | 'secondary' | 'accent' | string;
}

interface Props {
  title: string;
  subtitle?: string;
  columns: TableColumn[];
  data: any[];
  actions?: TableAction[];
  searchable?: boolean;
  showAddButton?: boolean;
  showPagination?: boolean;
  itemsPerPage?: number;
}

const props = withDefaults(defineProps<Props>(), {
  actions: () => [],
  searchable: true,
  showAddButton: true,
  showPagination: true,
  itemsPerPage: 10,
});

const emit = defineEmits<{
  add: [];
  action: [{ action: string; item: any }];
  'row-context-menu': [event: MouseEvent, item: any];
  'row-double-click': [any];
  refresh: [];
}>();

const searchQuery = ref('');
const sortKey = ref('');
const sortOrder = ref<'asc' | 'desc'>('asc');
const currentPage = ref(1);
const selectedRow = ref<number | null>(null);

const filteredData = computed(() => {
  // S'assurer que props.data est un tableau
  const dataArray = Array.isArray(props.data) ? props.data : [];
  let result = [...dataArray];
  
  // Recherche
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(item =>
      props.columns.some(column => {
        const value = getNestedValue(item, column.key);
        return String(value).toLowerCase().includes(query);
      })
    );
  }
  
  // Tri
  if (sortKey.value) {
    result.sort((a, b) => {
      const aValue = getNestedValue(a, sortKey.value);
      const bValue = getNestedValue(b, sortKey.value);
      
      if (aValue < bValue) return sortOrder.value === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder.value === 'asc' ? 1 : -1;
      return 0;
    });
  }
  
  return result;
});

const totalPages = computed(() => Math.ceil(filteredData.value.length / props.itemsPerPage));

const paginatedData = computed(() => {
  if (!props.showPagination) return filteredData.value;
  
  const start = (currentPage.value - 1) * props.itemsPerPage;
  const end = start + props.itemsPerPage;
  return filteredData.value.slice(start, end);
});

const startIndex = computed(() => (currentPage.value - 1) * props.itemsPerPage);
const endIndex = computed(() => Math.min(startIndex.value + props.itemsPerPage, filteredData.value.length));

const visiblePages = computed(() => {
  const pages = [];
  const total = totalPages.value;
  const current = currentPage.value;
  
  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i);
    }
  } else {
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i);
      pages.push('...');
      pages.push(total);
    } else if (current >= total - 3) {
      pages.push(1);
      pages.push('...');
      for (let i = total - 4; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push('...');
      for (let i = current - 1; i <= current + 1; i++) pages.push(i);
      pages.push('...');
      pages.push(total);
    }
  }
  
  return pages;
});

const getNestedValue = (obj: any, path: string) => {
  try {
    if (!obj || !path) return '';
    
    // Si le path ne contient pas de point, accès direct
    if (!path.includes('.')) {
      return obj[path] || '';
    }
    
    // Accès imbriqué sécurisé
    return path.split('.').reduce((current, key) => {
      if (current === null || current === undefined) return '';
      return current[key] || '';
    }, obj);
  } catch (error) {
    
    return '';
  }
};

const handleSort = (key: string) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortKey.value = key;
    sortOrder.value = 'asc';
  }
};

const selectRow = (index: number) => {
  selectedRow.value = selectedRow.value === index ? null : index;
};

const refresh = () => {
  searchQuery.value = '';
  sortKey.value = '';
  sortOrder.value = 'asc';
  currentPage.value = 1;
  selectedRow.value = null;
  // Émettre un événement pour que le parent recharge les données
  emit('refresh');
};

const handleAction = (action: TableAction, item: any) => {
  emit('action', { action: action.name, item });
};
</script>
