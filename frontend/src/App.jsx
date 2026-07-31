/**
 * FinSight AI — Root Application Component
 * Phase 2: Routes with auth guards wired up.
 */

import { useEffect } from 'react'
import { useDispatch } from 'react-redux'

import { forceLogout } from './store/authSlice'
import AppRoutes from './routes'
import ErrorBoundary from './components/ErrorBoundary'

export default function App() {
  const dispatch = useDispatch()

  // Listen for the custom event fired by api.js when refresh fails
  useEffect(() => {
    const handler = () => dispatch(forceLogout())
    window.addEventListener('fs:auth:expired', handler)
    return () => window.removeEventListener('fs:auth:expired', handler)
  }, [dispatch])

  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  )
}
