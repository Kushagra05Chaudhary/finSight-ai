/**
 * FinSight AI — Global React Error Boundary
 * Catches unhandled rendering crashes gracefully and displays a user-friendly recovery screen.
 */

import React from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import './ErrorBoundary.css'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('FinSight AI — Unhandled UI Exception:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/dashboard'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="eb-container">
          <div className="eb-card">
            <div className="eb-icon-wrap">
              <AlertTriangle size={32} />
            </div>
            <h1 className="eb-title">Something went wrong</h1>
            <p className="eb-desc">
              An unexpected application error occurred. We've logged this issue and our team has been notified.
            </p>
            {this.state.error?.message && (
              <div className="eb-details">
                <code>{this.state.error.message}</code>
              </div>
            )}
            <div className="eb-actions">
              <button className="eb-btn eb-btn--primary" onClick={this.handleReset}>
                <Home size={16} /> Return to Dashboard
              </button>
              <button className="eb-btn eb-btn--secondary" onClick={() => window.location.reload()}>
                <RefreshCw size={16} /> Reload Page
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
