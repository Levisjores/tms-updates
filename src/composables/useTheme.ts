import { ref, watch, onMounted, readonly } from 'vue'

export type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'tms-theme'

export function useTheme() {
  const theme = ref<Theme>('light')

  // Appliquer le thème au document
  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement

    if (newTheme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }

    // Mettre à jour la meta theme-color pour les navigateurs mobiles
    const metaThemeColor = document.querySelector('meta[name="theme-color"]')
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', newTheme === 'dark' ? '#1f2937' : '#ffffff')
    }

    theme.value = newTheme
  }

  // Basculer entre les thèmes
  const toggleTheme = () => {
    const newTheme = theme.value === 'light' ? 'dark' : 'light'
    applyTheme(newTheme)
    saveTheme(newTheme)
  }

  // Sauvegarder le thème dans localStorage
  const saveTheme = (newTheme: Theme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme)
    } catch (error) {
      console.warn('Impossible de sauvegarder le thème dans localStorage:', error)
    }
  }

  // Charger le thème depuis localStorage
  const loadTheme = (): Theme => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY)
      if (saved === 'dark' || saved === 'light') {
        return saved
      }
    } catch (error) {
      console.warn('Impossible de charger le thème depuis localStorage:', error)
    }

    // Détection automatique basée sur les préférences système
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  // Initialisation - appliquer immédiatement (avant le montage)
  const savedTheme = loadTheme()
  applyTheme(savedTheme)

  // Initialisation au montage aussi (pour s'assurer)
  onMounted(() => {
    const currentTheme = loadTheme()
    applyTheme(currentTheme)
  })

  // Watcher pour sauvegarder automatiquement les changements
  watch(theme, (newTheme) => {
    saveTheme(newTheme)
    applyTheme(newTheme)
  })

  return {
    theme: readonly(theme),
    toggleTheme,
    applyTheme
  }
}
