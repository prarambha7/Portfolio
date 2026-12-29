import { useEffect, useState } from 'react'

export type Theme = 'day' | 'sunset' | 'night'
const colors = { day: '#f8f5ed', sunset: '#060912', night: '#070e21' }
const storageKey = 'patan-theme'

export function useTheme() {
  // The header is prerendered. Read the palette applied by index.html after hydration.
  const [theme, setTheme] = useState<Theme>('sunset')

  function apply(value: Theme) {
    document.documentElement.dataset.theme = value
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors[value])
    setTheme(value)
  }

  useEffect(() => {
    function refresh(value?: string | null) {
      apply(value === 'night' || value === 'day' ? value : 'sunset')
    }
    function sync(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) refresh(event.newValue)
    }
    refresh(document.documentElement.dataset.theme)
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function chooseTheme(value: Theme) {
    apply(value)
    try {
      localStorage.setItem(storageKey, value)
    } catch {
      // The current visit still uses the selected palette.
    }
  }

  return { theme, chooseTheme }
}
