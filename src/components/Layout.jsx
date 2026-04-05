import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getInitials, getAvatarColor } from '../utils/helpers'

const ADMIN_NAV = [
  { path: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
  { path: '/admin/users',     icon: '👥', label: 'Empleados' },
  { path: '/admin/loans',     icon: '💳', label: 'Préstamos' },
  { path: '/admin/finance',   icon: '📈', label: 'Finanzas'  },
  { path: '/admin/export',    icon: '📤', label: 'Exportar'  },
]
const EMP_NAV = [
  { path: '/employee/daily', icon: '📝', label: 'Registro' },
  { path: '/employee/loans', icon: '💳', label: 'Préstamos' },
]

export default function Layout({ children, title }) {
  const { currentUser, logout } = useApp()
  const navigate  = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const nav     = currentUser?.role === 'admin' ? ADMIN_NAV : EMP_NAV
  const isActive = p => pathname === p

  const go = p => { navigate(p); setOpen(false) }

  const color    = currentUser ? getAvatarColor(currentUser.name) : '#2D9B9B'
  const initials = currentUser ? getInitials(currentUser.name)    : '??'

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className="app-shell">
      {/* Overlay mobile */}
      <div
        className={`sidebar-overlay ${open ? 'open' : ''}`}
        onClick={() => setOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <h1>⚡ Control Empleados</h1>
          <p>v2.0 · {currentUser?.role === 'admin' ? 'Administrador' : 'Empleado'}</p>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Navegación</div>
          {nav.map(item => (
            <button
              key={item.path}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => go(item.path)}
            >
              <span className="ico">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="av av-sm" style={{ background: color, color: '#fff' }}>
              {initials}
            </div>
            <div className="user-chip-info">
              <div className="user-chip-name">{currentUser?.name}</div>
              <div className="user-chip-role">{currentUser?.role}</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Salir">⏏</button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content bg-circuit">
        {/* Top bar — solo desktop */}
        <header className="top-bar">
          <h2>{title}</h2>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>⏏ Salir</button>
        </header>

        {/* Mobile header — solo móvil */}
        <header className="show-mobile" style={{
          height: 54,
          background: 'rgba(31,41,55,.97)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(45,155,155,.1)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          gap: 12,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          flexShrink: 0,
        }}>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setOpen(true)}
            style={{ padding: 8 }}
          >
            ☰
          </button>
          <h2 style={{ fontFamily: 'var(--ft)', fontSize: 15, fontWeight: 700, flex: 1 }}>{title}</h2>
          <div className="av av-sm" style={{ background: color, color: '#fff', flexShrink: 0 }}>
            {initials}
          </div>
        </header>

        <div className="page-body">{children}</div>
      </div>

      {/* Bottom nav — solo móvil */}
      <nav className="mobile-nav">
        <div className="mobile-nav-inner">
          {nav.map(item => (
            <button
              key={item.path}
              className={`mob-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => go(item.path)}
            >
              <span className="ico">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
          <button className="mob-item" onClick={handleLogout}>
            <span className="ico">⏏</span>
            <span>Salir</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
