/**
 * FinSight AI — 404 Not Found Page
 */

import { Link } from 'react-router-dom'
import { FileQuestion, ArrowLeft } from 'lucide-react'
import './NotFoundPage.css'

export default function NotFoundPage() {
  return (
    <div className="nf-container">
      <div className="nf-card">
        <div className="nf-icon-wrap">
          <FileQuestion size={40} />
        </div>
        <h1 className="nf-code">404</h1>
        <h2 className="nf-title">Page Not Found</h2>
        <p className="nf-desc">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link to="/dashboard" className="nf-btn">
          <ArrowLeft size={16} /> Return to Dashboard
        </Link>
      </div>
    </div>
  )
}
