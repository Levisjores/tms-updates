<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="buttonClasses"
    @click="handleClick"
  >
    <component
      v-if="icon && iconPosition === 'left'"
      :is="icon"
      class="w-4 h-4"
      :class="iconClasses"
    />
    <span v-if="$slots.default || label" :class="textClasses">
      <slot>{{ label }}</slot>
    </span>
    <component
      v-if="icon && iconPosition === 'right'"
      :is="icon"
      class="w-4 h-4"
      :class="iconClasses"
    />
  </button>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue';

interface Props {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning' | 'ghost' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  icon?: any;
  iconPosition?: 'left' | 'right';
  label?: string;
  fullWidth?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  type: 'button',
  iconPosition: 'left',
  fullWidth: false,
});

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const buttonClasses = computed(() => {
  const baseClasses = [
    'inline-flex',
    'items-center',
    'justify-center',
    'font-medium',
    'rounded-md',
    'transition-colors',
    'focus:outline-none',
    'focus:ring-2',
    'focus:ring-offset-2',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
  ];

  // Size classes
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  // Variant classes
  const variantClasses = {
    primary: [
      'bg-blue-600',
      'text-white',
      'hover:bg-blue-700',
      'focus:ring-blue-500',
      'border',
      'border-blue-600',
    ],
    secondary: [
      'bg-gray-600',
      'text-white',
      'hover:bg-gray-700',
      'focus:ring-gray-500',
      'border',
      'border-gray-600',
    ],
    danger: [
      'bg-red-600',
      'text-white',
      'hover:bg-red-700',
      'focus:ring-red-500',
      'border',
      'border-red-600',
    ],
    success: [
      'bg-green-600',
      'text-white',
      'hover:bg-green-700',
      'focus:ring-green-500',
      'border',
      'border-green-600',
    ],
    warning: [
      'bg-yellow-600',
      'text-white',
      'hover:bg-yellow-700',
      'focus:ring-yellow-500',
      'border',
      'border-yellow-600',
    ],
    ghost: [
      'bg-transparent',
      'text-gray-300',
      'hover:bg-gray-700',
      'focus:ring-gray-500',
      'border',
      'border-gray-600',
    ],
    accent: [
      'bg-gradient-to-r',
      'from-purple-600',
      'to-blue-600',
      'text-white',
      'hover:from-purple-700',
      'hover:to-blue-700',
      'focus:ring-purple-500',
      'border',
      'border-purple-600',
    ],
  };

  const classes = [
    ...baseClasses,
    sizeClasses[props.size],
    ...variantClasses[props.variant],
  ];

  if (props.fullWidth) {
    classes.push('w-full');
  }

  if (props.icon && !props.label && !slots.default) {
    // Icon-only button
    classes.push('p-2');
  }

  return classes.join(' ');
});

const textClasses = computed(() => {
  const classes = [];
  
  if (props.icon && (props.label || slots.default)) {
    classes.push(props.iconPosition === 'left' ? 'ml-2' : 'mr-2');
  }
  
  return classes.join(' ');
});

const iconClasses = computed(() => {
  const classes = [];
  
  if (props.icon && (props.label || slots.default)) {
    // Icon with text
  } else {
    // Icon only
  }
  
  return classes.join(' ');
});

const handleClick = (event: MouseEvent) => {
  if (!props.disabled) {
    emit('click', event);
  }
};
</script>