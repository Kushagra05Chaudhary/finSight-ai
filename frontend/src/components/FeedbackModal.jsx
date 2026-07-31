/**
 * FinSight AI — User Feedback Submission & Ticket History Modal
 */

import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { MessageSquare, Send, X, CheckCircle, Clock } from 'lucide-react'
import { submitUserFeedback, fetchMyUserFeedback } from '../store/adminSlice'
import './FeedbackModal.css'

export default function FeedbackModal({ isOpen, onClose }) {
  const dispatch = useDispatch()
  const { myFeedback, loading } = useSelector((state) => state.admin)

  const [activeTab, setActiveTab] = useState('submit')
  const [formData, setFormData] = useState({ subject: '', category: 'general', message: '' })
  const [successMsg, setSuccessMsg] = useState(null)
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    if (isOpen) {
      dispatch(fetchMyUserFeedback())
    }
  }, [isOpen, dispatch])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)

    if (!formData.subject.trim() || !formData.message.trim()) {
      setErrorMsg('Please fill in both subject and message.')
      return
    }

    dispatch(submitUserFeedback(formData))
      .unwrap()
      .then(() => {
        setSuccessMsg('Your feedback has been submitted successfully!')
        setFormData({ subject: '', category: 'general', message: '' })
        dispatch(fetchMyUserFeedback())
      })
      .catch((err) => setErrorMsg(err))
  }

  const tickets = myFeedback?.results || []

  return (
    <div className="fb-modal-overlay">
      <div className="fb-modal">
        <div className="fb-modal__header">
          <div className="fb-modal__title-wrap">
            <MessageSquare size={20} color="#6366f1" />
            <h3>FinSight AI Help & Feedback</h3>
          </div>
          <button className="fb-modal__close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="fb-modal__tabs">
          <button
            className={`fb-tab ${activeTab === 'submit' ? 'fb-tab--active' : ''}`}
            onClick={() => setActiveTab('submit')}
          >
            Submit Feedback
          </button>
          <button
            className={`fb-tab ${activeTab === 'history' ? 'fb-tab--active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            My Tickets ({tickets.length})
          </button>
        </div>

        <div className="fb-modal__body">
          {activeTab === 'submit' ? (
            <form onSubmit={handleSubmit} className="fb-form">
              {successMsg && (
                <div className="fb-alert fb-alert--success">
                  <CheckCircle size={16} /> <span>{successMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="fb-alert fb-alert--error">
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="fb-label">Feedback Category</label>
                <select
                  className="fb-input"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="general">General Feedback</option>
                  <option value="bug">Bug Report</option>
                  <option value="feature_request">Feature Request</option>
                  <option value="support">Customer Support</option>
                </select>
              </div>

              <div>
                <label className="fb-label">Subject</label>
                <input
                  type="text"
                  className="fb-input"
                  placeholder="Brief summary of your feedback or issue..."
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="fb-label">Message Details</label>
                <textarea
                  className="fb-input"
                  rows={4}
                  placeholder="Describe your issue, suggestion, or question in detail..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                />
              </div>

              <div className="fb-modal__footer">
                <button type="button" className="fb-btn fb-btn--secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="fb-btn fb-btn--primary" disabled={loading}>
                  <Send size={15} /> Send Feedback
                </button>
              </div>
            </form>
          ) : (
            <div className="fb-history-list">
              {tickets.length > 0 ? (
                tickets.map((ticket) => (
                  <div key={ticket.id} className="fb-history-card">
                    <div className="fb-history-card__header">
                      <span className="fb-history-card__subject">{ticket.subject}</span>
                      <span className={`fb-status-pill fb-status-pill--${ticket.status}`}>
                        {ticket.status_display || ticket.status}
                      </span>
                    </div>
                    <p className="fb-history-card__msg">{ticket.message}</p>
                    {ticket.admin_notes && (
                      <div className="fb-history-card__reply">
                        <strong>Support Team Response:</strong> {ticket.admin_notes}
                      </div>
                    )}
                    <span className="fb-history-card__time">
                      <Clock size={12} /> {new Date(ticket.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="fb-empty">You haven't submitted any feedback tickets yet.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
