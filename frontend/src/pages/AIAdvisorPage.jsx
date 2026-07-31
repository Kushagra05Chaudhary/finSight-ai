/**
 * FinSight AI — AI Advisor Page
 */

import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Bot, Send, Trash2, RefreshCw, MessageCircleQuestion, AlertCircle } from "lucide-react"

import {
  askAIQuestion,
  clearAIError,
  deleteAIChat,
  fetchAIChats,
  fetchAIInsights,
} from "../store/aiSlice"
import { formatINR } from "../utils/currency"
import "./AIAdvisorPage.css"

const SUGGESTED_QUESTIONS = [
  "Where am I overspending?",
  "How can I save more this month?",
  "Suggest a budget for next month.",
  "Which subscriptions should I review?",
  "Summarize my financial health.",
]

function insightText(insights) {
  if (!insights) return []

  const cards = []
  const top = insights.highest_spending_category
  cards.push({
    key: "highest",
    title: "Top Spending Category",
    value: top?.category || "N/A",
    detail: top?.amount ? formatINR(top.amount) : "No spending data yet",
  })

  cards.push({
    key: "budget",
    title: "Budget Warnings",
    value: `${insights.budget_warnings?.length || 0}`,
    detail: (insights.budget_warnings || []).slice(0, 2).map((b) => b.category).join(", ") || "All tracked budgets are stable",
  })

  const increase = insights.spending_increase
  cards.push({
    key: "spend",
    title: "30-Day Spending Trend",
    value: `${increase?.change_percentage ?? 0}%`,
    detail: increase?.is_unusual_increase
      ? "Unusual increase detected versus prior period"
      : "No unusual increase detected",
  })

  cards.push({
    key: "savings",
    title: "Savings Rate",
    value: `${insights.savings_rate_observation?.savings_rate_percentage ?? 0}%`,
    detail: insights.savings_rate_observation?.observation || "No observation available",
  })

  cards.push({
    key: "bill",
    title: "Upcoming Bill",
    value: insights.upcoming_bill_reminder?.title || "No upcoming bills",
    detail: insights.upcoming_bill_reminder
      ? `${formatINR(insights.upcoming_bill_reminder.amount)} due ${insights.upcoming_bill_reminder.due_date}`
      : "",
  })

  return cards
}

export default function AIAdvisorPage() {
  const dispatch = useDispatch()
  const { insights, chats, loadingInsights, loadingChats, asking, deletingChatId, error } = useSelector((state) => state.ai)

  const [question, setQuestion] = useState("")

  useEffect(() => {
    dispatch(fetchAIInsights())
    dispatch(fetchAIChats())
  }, [dispatch])

  const cards = useMemo(() => insightText(insights), [insights])

  const submitQuestion = async (value) => {
    const q = (value || question).trim()
    if (!q) return

    const result = await dispatch(askAIQuestion(q))
    if (!result.error) {
      setQuestion("")
      dispatch(clearAIError())
    }
  }

  return (
    <div className="ai-page">
      <div className="page-header ai-header">
        <div className="page-header__icon ai-header__icon">
          <Bot size={22} />
        </div>
        <div>
          <h1 className="page-header__title">AI Advisor</h1>
          <p className="page-header__sub">
            Suggestions are informational and educational, not professional financial advice.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>
            {error.error || error.message || "AI advisor is unavailable right now."}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ marginLeft: "auto" }}
            onClick={() => {
              dispatch(clearAIError())
              dispatch(fetchAIInsights())
            }}
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      <section>
        <h2 className="ai-section-title">Deterministic Insights</h2>
        {loadingInsights && !insights ? (
          <div className="ai-loading">Loading insights...</div>
        ) : (
          <div className="ai-insight-grid">
            {cards.map((card) => (
              <article key={card.key} className="ai-insight-card">
                <p className="ai-insight-card__title">{card.title}</p>
                <p className="ai-insight-card__value">{card.value}</p>
                <p className="ai-insight-card__detail">{card.detail}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="ai-suggested">
        <h2 className="ai-section-title">Try Asking</h2>
        <div className="ai-chip-list">
          {SUGGESTED_QUESTIONS.map((item) => (
            <button key={item} type="button" className="ai-chip" onClick={() => submitQuestion(item)}>
              <MessageCircleQuestion size={14} /> {item}
            </button>
          ))}
        </div>
      </section>

      <section className="ai-chat-layout">
        <aside className="ai-history-panel">
          <div className="ai-history-panel__head">
            <h3>Saved Chats</h3>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => dispatch(fetchAIChats())}>
              <RefreshCw size={14} />
            </button>
          </div>

          {loadingChats && chats.length === 0 ? (
            <p className="ai-muted">Loading chat history...</p>
          ) : chats.length === 0 ? (
            <p className="ai-muted">No chats yet. Ask your first question.</p>
          ) : (
            <div className="ai-history-list">
              {chats.map((chat) => (
                <div key={chat.id} className="ai-history-item">
                  <div className="ai-history-item__q">{chat.question}</div>
                  <div className="ai-history-item__meta">
                    <span>{new Date(chat.created_at).toLocaleString()}</span>
                    <button
                      type="button"
                      className="cat-icon-btn cat-icon-btn--danger"
                      disabled={deletingChatId === chat.id}
                      onClick={() => dispatch(deleteAIChat(chat.id))}
                      title="Delete chat"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

        <div className="ai-chat-main">
          <div className="ai-chat-box">
            {chats.length === 0 ? (
              <p className="ai-muted">Your AI answers will appear here.</p>
            ) : (
              chats.map((chat) => (
                <article key={chat.id} className="ai-chat-entry">
                  <p className="ai-chat-entry__question">Q: {chat.question}</p>
                  <p className="ai-chat-entry__answer">A: {chat.answer}</p>
                </article>
              ))
            )}
          </div>

          <form
            className="ai-chat-form"
            onSubmit={(e) => {
              e.preventDefault()
              submitQuestion()
            }}
          >
            <textarea
              className="form-input ai-chat-form__input"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a finance question..."
              maxLength={1200}
            />
            <button type="submit" className="btn btn-primary" disabled={asking || !question.trim()}>
              {asking ? <span className="spinner spinner--brand" style={{ width: 16, height: 16 }} /> : <Send size={16} />}
              <span>{asking ? "Asking..." : "Ask AI"}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
