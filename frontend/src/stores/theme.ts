import { create } from 'zustand'

let mediaListenerAttached = false

interface ThemeState {
  isDark: boolean
  toggleTheme: () => void
  setTheme: (dark: boolean) => void
  initialize: () => void
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  isDark: false,

  toggleTheme: () => {
    const next = !get().isDark
    set({ isDark: next })
    localStorage.setItem('theme', next ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', next)
  },

  setTheme: (dark) => {
    set({ isDark: dark })
    localStorage.setItem('theme', dark ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', dark)
  },

  initialize: () => {
    const saved = localStorage.getItem('theme')
    if (saved === 'dark') {
      get().setTheme(true)
    } else if (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      get().setTheme(true)
    }

    if (!mediaListenerAttached) {
      mediaListenerAttached = true
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
          get().setTheme(e.matches)
        }
      })
    }
  },
}))
