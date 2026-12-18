import { useCallback, useLayoutEffect, useMemo, useState } from 'react'
import { ThemeContext } from './contexts.js'

const THEME_STORAGE_KEY = 'plantora-theme'
const THEME_SELECTION_KEY = 'plantora-theme-selected'

function getInitialTheme() {
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
    const wasExplicitlySelected = window.localStorage.getItem(THEME_SELECTION_KEY) === 'true'
    return storedTheme === 'dark' && wasExplicitlySelected ? 'dark' : 'light'
  } catch (error) {
    console.warn('Plantora could not read the saved theme preference.', error)
    return 'light'
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const toggleTheme = useCallback(() => {
    try {
      window.localStorage.setItem(THEME_SELECTION_KEY, 'true')
    } catch (error) {
      console.warn('Plantora could not save the explicit theme selection.', error)
    }

    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))
  }, [])

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#141b16' : '#f3efe6')

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch (error) {
      console.warn('Plantora could not save the theme preference.', error)
    }
  }, [theme])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

