/**
 * FinSight AI — Frontend Unit & Component Tests
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import NotFoundPage from '../pages/NotFoundPage'
import ErrorBoundary from '../components/ErrorBoundary'
import authReducer, { loginUser, forceLogout } from '../store/authSlice'

describe('FinSight AI — Frontend Unit Tests', () => {
  it('renders 404 Not Found Page correctly', () => {
    render(
      <BrowserRouter>
        <NotFoundPage />
      </BrowserRouter>
    )

    expect(screen.getByText('404')).toBeDefined()
    expect(screen.getByText('Page Not Found')).toBeDefined()
    expect(screen.getByText('Return to Dashboard')).toBeDefined()
  })

  it('renders ErrorBoundary fallback when a component crashes', () => {
    const ProblematicComponent = () => {
      throw new Error('Test Crash Error')
    }

    render(
      <ErrorBoundary>
        <ProblematicComponent />
      </ErrorBoundary>
    )

    expect(screen.getByText('Something went wrong')).toBeDefined()
    expect(screen.getByText('Test Crash Error')).toBeDefined()
  })

  it('handles authSlice loginUser.fulfilled and forceLogout state transitions', () => {
    const initialState = { user: null, accessToken: null, refreshToken: null, isAuthenticated: false }

    const loggedInState = authReducer(
      initialState,
      loginUser.fulfilled({
        user: { id: 1, email: 'admin@example.com', role: 'admin' },
        access: 'mock_access_token',
        refresh: 'mock_refresh_token',
      }, 'requestId', { email: 'admin@example.com', password: 'pass' })
    )

    expect(loggedInState.isAuthenticated).toBe(true)
    expect(loggedInState.user.email).toBe('admin@example.com')
    expect(loggedInState.accessToken).toBe('mock_access_token')

    const loggedOutState = authReducer(loggedInState, forceLogout())
    expect(loggedOutState.isAuthenticated).toBe(false)
    expect(loggedOutState.user).toBeNull()
  })
})
