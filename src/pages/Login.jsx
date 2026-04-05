import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getInitials, getAvatarColor } from '../utils/helpers'

export default function Login() {
  const { employees, login, toast } = useApp()
  const navigate = useNavigate()
  const [selected, setSelected] = useState(null)
  const [pin, setPin] = useState('')
  const [shake, setShake] = useState(false)

  const activeEmps = employees.filter(e => e.active)

  const handleSelect = (emp) => {
    setSelected(emp)
    setPin('')
  }

  const handleKey = (digit) => {
    if (pin.length >= 4) return
    const newPin = pin + digit
    setPin(newPin)
    if (newPin.length === 4) {
      setTimeout(() => attemptLogin(selected, newPin), 150)
    }
  }

  const handleDel = () => setPin(p => p.slice(0, -1))

  const attemptLogin = (emp, p) => {
    const result = login(emp.id, p)
    if (result.success) {
      navigate(result.role === 'admin' ? '/admin/dashboard' : '/employee/daily')
    } else {
      setShake(true)
      setPin('')
      toast('PIN incorrecto', 'error')
      setTimeout(() => setShake(false), 500)
    }
  }

  return (
    <div
      className="bg-circuit"
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div style={{ fontSize: 44, marginBottom: 8 }}>⚡</div>
        <h1 style={{
          fontFamily: 'var(--font-title)',
          fontSize: 26,
          fontWeight: 800,
          color: 'var(--turquoise)',
          letterSpacing: '-0.5px',
        }}>
          Control de Empleados
        </h1>
        <p style={{ color: 'var(--gray-light)', marginTop: 6, fontSize: 14 }}>
          {selected ? 'Ingresa tu PIN de acceso' : 'Selecciona tu perfil'}
        </p>
      </div>

      {!selected ? (
        /* Employee grid */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: 12,
          width: '100%',
          maxWidth: 520,
        }}>
          {activeEmps.map(emp => (
            <button
              key={emp.id}
              onClick={() => handleSelect(emp)}
              style={{
                background: 'var(--dark-2)',
                border: '1px solid rgba(45,155,155,0.2)',
                borderRadius: 'var(--radius)',
                padding: '20px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
                transition: 'var(--transition)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--turquoise)'
                e.currentTarget.style.boxShadow = 'var(--shadow-glow)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(45,155,155,0.2)'
                e.currentTarget.style.boxShadow = 'none'
                e.currentTarget.style.transform = 'none'
              }}
            >
              <div
                className="avatar avatar-lg"
                style={{ background: getAvatarColor(emp.name), color: 'white' }}
              >
                {getInitials(emp.name)}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13, color: 'white' }}>{emp.name}</div>
                <div style={{ marginTop: 4 }}>
                  <span className={`badge ${emp.role === 'admin' ? 'badge-admin' : 'badge-employee'}`}>
                    {emp.role === 'admin' ? '★ Admin' : 'Empleado'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        /* PIN pad */
        <div
          style={{
            background: 'var(--dark-2)',
            border: '1px solid rgba(45,155,155,0.2)',
            borderRadius: 'var(--radius-lg)',
            padding: 28,
            width: '100%',
            maxWidth: 320,
            animation: shake ? 'shakeX 0.4s' : 'scaleIn 0.2s cubic-bezier(.4,0,.2,1)',
          }}
        >
          {/* Selected user */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div
              className="avatar"
              style={{ background: getAvatarColor(selected.name), color: 'white' }}
            >
              {getInitials(selected.name)}
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{selected.name}</div>
              <button
                onClick={() => setSelected(null)}
                style={{ background: 'none', border: 'none', color: 'var(--turquoise)', fontSize: 12, cursor: 'pointer', padding: 0 }}
              >
                ← Cambiar
              </button>
            </div>
          </div>

          {/* PIN dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 28 }}>
            {[0,1,2,3].map(i => (
              <div key={i} className={`pin-dot ${i < pin.length ? 'filled' : ''}`} />
            ))}
          </div>

          {/* Numpad */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[1,2,3,4,5,6,7,8,9].map(n => (
              <button
                key={n}
                onClick={() => handleKey(String(n))}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'white',
                  fontSize: 20,
                  fontWeight: 600,
                  padding: '16px',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                  fontFamily: 'var(--font-mono)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(45,155,155,0.2)'
                  e.currentTarget.style.borderColor = 'rgba(45,155,155,0.4)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                }}
              >
                {n}
              </button>
            ))}
            <button
              onClick={handleDel}
              style={{
                background: 'rgba(255,71,87,0.1)',
                border: '1px solid rgba(255,71,87,0.2)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--error)',
                fontSize: 18,
                padding: '16px',
                cursor: 'pointer',
                transition: 'var(--transition)',
              }}
            >
              ⌫
            </button>
            <button
              onClick={() => handleKey('0')}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 'var(--radius-sm)',
                color: 'white',
                fontSize: 20,
                fontWeight: 600,
                padding: '16px',
                cursor: 'pointer',
                transition: 'var(--transition)',
                fontFamily: 'var(--font-mono)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(45,155,155,0.2)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
              }}
            >
              0
            </button>
            <button
              onClick={() => pin.length === 4 && attemptLogin(selected, pin)}
              disabled={pin.length !== 4}
              style={{
                background: pin.length === 4 ? 'var(--turquoise)' : 'rgba(255,255,255,0.04)',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                color: 'white',
                fontSize: 20,
                padding: '16px',
                cursor: pin.length === 4 ? 'pointer' : 'default',
                transition: 'var(--transition)',
                boxShadow: pin.length === 4 ? 'var(--shadow-glow)' : 'none',
              }}
            >
              ✓
            </button>
          </div>

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--gray-light)' }}>
            Demo: Admin PIN <span className="text-mono text-turquoise">0000</span>
          </div>
        </div>
      )}

      <style>{`
        @keyframes shakeX {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-10px)}
          40%{transform:translateX(10px)}
          60%{transform:translateX(-8px)}
          80%{transform:translateX(8px)}
        }
      `}</style>
    </div>
  )
}
