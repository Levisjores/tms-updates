<template>
  <Teleport to="body">
    <Transition name="context-menu-fade">
      <div
        v-if="show"
        ref="menuRef"
        class="context-menu"
        :style="{ top: `${position.y}px`, left: `${position.x}px` }"
        @click.stop
      >
        <div
          v-for="(item, index) in items"
          :key="index"
          class="context-menu-item"
          :class="{ 
            'disabled': item.disabled,
            'danger': item.variant === 'danger',
            'separator': item.separator
          }"
          @click="!item.disabled && handleClick(item)"
        >
          <component 
            v-if="item.icon" 
            :is="item.icon" 
            class="context-menu-icon"
          />
          <span class="context-menu-label">{{ item.label }}</span>
          <span v-if="item.shortcut" class="context-menu-shortcut">{{ item.shortcut }}</span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import type { Component } from 'vue';

interface MenuItem {
  label: string;
  action: string;
  icon?: Component;
  shortcut?: string;
  disabled?: boolean;
  variant?: 'default' | 'danger';
  separator?: boolean;
}

interface Props {
  show: boolean;
  position: { x: number; y: number };
  items: MenuItem[];
}

interface Emits {
  (e: 'close'): void;
  (e: 'action', action: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const menuRef = ref<HTMLElement | null>(null);

const handleClick = (item: MenuItem) => {
  emit('action', item.action);
  emit('close');
};

const handleClickOutside = (event: MouseEvent) => {
  if (props.show && menuRef.value && !menuRef.value.contains(event.target as Node)) {
    emit('close');
  }
};

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.show) {
    emit('close');
  }
};

// Ajuster la position du menu pour qu'il reste dans la fenêtre
watch(() => props.show, (show) => {
  if (show && menuRef.value) {
    setTimeout(() => {
      if (!menuRef.value) return;
      
      const rect = menuRef.value.getBoundingClientRect();
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      // Ajuster horizontalement si nécessaire
      if (rect.right > windowWidth) {
        menuRef.value.style.left = `${windowWidth - rect.width - 10}px`;
      }
      
      // Ajuster verticalement si nécessaire
      if (rect.bottom > windowHeight) {
        menuRef.value.style.top = `${windowHeight - rect.height - 10}px`;
      }
    }, 0);
  }
});

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  document.addEventListener('contextmenu', handleClickOutside);
  document.addEventListener('keydown', handleEscape);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
  document.removeEventListener('contextmenu', handleClickOutside);
  document.removeEventListener('keydown', handleEscape);
});
</script>

<style scoped>
.context-menu {
  position: fixed;
  z-index: 9999;
  min-width: 200px;
  background: #1f2937;
  border: 1px solid #374151;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  padding: 4px;
  backdrop-filter: blur(10px);
}

.context-menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  color: #e5e7eb;
  font-size: 14px;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.15s ease;
  user-select: none;
}

.context-menu-item:hover:not(.disabled) {
  background: #374151;
  color: #ffffff;
}

.context-menu-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.context-menu-item.danger {
  color: #ef4444;
}

.context-menu-item.danger:hover:not(.disabled) {
  background: #7f1d1d;
  color: #fee2e2;
}

.context-menu-item.separator {
  height: 1px;
  padding: 0;
  margin: 4px 0;
  background: #374151;
  cursor: default;
}

.context-menu-item.separator:hover {
  background: #374151;
}

.context-menu-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.context-menu-label {
  flex: 1;
}

.context-menu-shortcut {
  font-size: 12px;
  color: #9ca3af;
  font-family: monospace;
}

/* Animations */
.context-menu-fade-enter-active,
.context-menu-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.context-menu-fade-enter-from {
  opacity: 0;
  transform: scale(0.95);
}

.context-menu-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>







