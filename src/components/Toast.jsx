import { useApp } from '../context/AppContext'

const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' }

export default function ToastContainer() {
  const { toasts } = useApp()
  if (!toasts.length) return null
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span>{icons[t.type]}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  )
}
