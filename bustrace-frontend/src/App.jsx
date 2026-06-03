import { useEffect } from 'react'
import AppRoutes from './routes/AppRoutes.jsx'
import { useThemeStore } from './store/themeStore.js'
import { useAuthStore } from './store/authStore.js'

export default function App() {
  const { theme } = useThemeStore()
  const { checkSession } = useAuthStore()

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.remove('dark')
    } else {
      root.classList.add('dark')
    }
  }, [theme])

  useEffect(() => {
    checkSession()
  }, [checkSession])

  return <AppRoutes />
}
