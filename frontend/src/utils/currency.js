/**
 * FinSight AI — Currency Formatting Utility
 * All monetary values are displayed in Indian Rupees (INR).
 */

/**
 * Format a number as INR currency string.
 * @param {number|string} amount
 * @param {boolean} compact - Use compact notation (e.g. ₹1.2L)
 * @returns {string}
 */
export function formatINR(amount, compact = false) {
  const num = Number(amount) || 0
  if (compact && Math.abs(num) >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`
  }
  if (compact && Math.abs(num) >= 1000) {
    return `₹${(num / 1000).toFixed(1)}K`
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num)
}

/**
 * Returns current month as 'YYYY-MM' string.
 */
export function currentMonthStr() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

/**
 * Format a date string as 'Mon YYYY' (e.g. 'Jul 2026')
 */
export function formatMonthLabel(dateStr) {
  if (!dateStr) return ''
  const [y, m] = dateStr.split('-')
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${months[parseInt(m, 10) - 1]} ${y}`
}
