export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

export function getCurrentWeekDates() {
  const now = new Date()
  const day = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return {
    start: toDateStr(monday),
    end: toDateStr(sunday),
  }
}

export function toDateStr(date) {
  return date.toISOString().split('T')[0]
}

export function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

export function getWeekDays(startDate) {
  return Array.from({ length: 7 }, (_, i) => addDays(startDate, i))
}

export function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatShortDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}

export function getDayName(dateStr, short = true) {
  const d = new Date(dateStr + 'T00:00:00')
  const name = d.toLocaleDateString('es-MX', { weekday: short ? 'short' : 'long' })
  return name.charAt(0).toUpperCase() + name.slice(1).replace('.', '')
}

export function getDayLetter(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('es-MX', { weekday: 'short' }).charAt(0).toUpperCase()
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDateTime(ts) {
  return new Date(ts).toLocaleString('es-MX', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function getAvatarColor(name) {
  const colors = [
    '#2D9B9B', '#FF6B4A', '#3B7D7D', '#E85D3F',
    '#6B8CFF', '#FFB347', '#7EC8A4', '#C77DFF',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

export function getInitials(name) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

export function getMonthName(monthIndex) {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  return months[monthIndex]
}

export function isFutureDate(dateStr) {
  const today = toDateStr(new Date())
  return dateStr > today
}

export function isToday(dateStr) {
  return dateStr === toDateStr(new Date())
}
