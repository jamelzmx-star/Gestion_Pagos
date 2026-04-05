import { useState } from 'react'
import Layout from '../../components/Layout'
import { useApp } from '../../context/AppContext'
import {
  getCurrentWeekDates, getWeekDays, getDayName, getDayLetter,
  formatDate, isToday, isFutureDate, toDateStr, getInitials, getAvatarColor
} from '../../utils/helpers'

export default function EmployeeDaily() {
  const {
    currentUser, getOrCreateWeek, getAttendanceForDate,
    setAttendance, updateAttendance,
  } = useApp()

  const { start } = getCurrentWeekDates()
  const week      = getOrCreateWeek(start)
  const weekDays  = getWeekDays(start)
  const isLocked  = week.status === 'paid'

  const todayStr = toDateStr(new Date())
  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [editMode, setEditMode]         = useState(false)
  const [saving, setSaving]             = useState(false)

  const currentRecord = getAttendanceForDate(currentUser.id, selectedDate)

  const [form, setForm] = useState(() => ({
    present:     currentRecord?.present ?? true,
    description: currentRecord?.description ?? '',
    note:        currentRecord?.note ?? '',
  }))

  const switchDate = (date) => {
    const rec = getAttendanceForDate(currentUser.id, date)
    setSelectedDate(date)
    setForm({ present: rec?.present ?? true, description: rec?.description ?? '', note: rec?.note ?? '' })
    setEditMode(!rec)
  }

  const handleSave = async () => {
    setSaving(true)
    const rec = getAttendanceForDate(currentUser.id, selectedDate)
    if (rec) updateAttendance(rec.id, { ...form })
    else     setAttendance({ employeeId: currentUser.id, weekId: week.id, date: selectedDate, ...form })
    setSaving(false)
    setEditMode(false)
  }

  const rec = getAttendanceForDate(currentUser.id, selectedDate)

  const presents  = weekDays.filter(d =>  getAttendanceForDate(currentUser.id, d)?.present).length
  const absents   = weekDays.filter(d => { const r = getAttendanceForDate(currentUser.id, d); return r && !r.present }).length
  const noReg     = weekDays.filter(d => !isFutureDate(d) && !getAttendanceForDate(currentUser.id, d)).length

  return (
    <Layout title="Mi Registro">
      {/* Header */}
      <div className="card card-teal card-glow mb12">
        <div className="fr">
          <div className="av av-lg" style={{ background: getAvatarColor(currentUser.name), color: '#fff' }}>
            {getInitials(currentUser.name)}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>{currentUser.name}</div>
            <div className="fr mt4" style={{ gap: 8 }}>
              <span className={`badge ${isLocked ? 'badge-paid' : 'badge-open'}`}>
                {isLocked ? '🔒 Semana cerrada' : '○ Semana abierta'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Week summary chips */}
      <div className="fr fw mb12" style={{ gap: 10 }}>
        {[
          { label: 'Asistí',    val: presents,  c: 'var(--success)', bg: 'rgba(16,185,129,.1)',  b: 'rgba(16,185,129,.2)' },
          { label: 'Falté',     val: absents,   c: 'var(--error)',   bg: 'rgba(239,68,68,.08)', b: 'rgba(239,68,68,.18)' },
          { label: 'Pendiente', val: noReg,     c: 'var(--gray2)',   bg: 'rgba(255,255,255,.04)', b: 'rgba(255,255,255,.08)' },
        ].map(item => (
          <div
            key={item.label}
            style={{ flex: 1, minWidth: 80, padding: '12px 10px', textAlign: 'center', borderRadius: 'var(--rs)', background: item.bg, border: `1px solid ${item.b}` }}
          >
            <div style={{ fontFamily: 'var(--ft)', fontWeight: 800, fontSize: 26, color: item.c, lineHeight: 1 }}>{item.val}</div>
            <div style={{ fontSize: 11, color: item.c, marginTop: 4, opacity: .8 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Day strip */}
      <div className="card mb12">
        <div className="card-title" style={{ marginBottom: 12 }}>Días de la semana</div>
        <div className="week-strip">
          {weekDays.map(date => {
            const r      = getAttendanceForDate(currentUser.id, date)
            const future = isFutureDate(date)
            const today  = isToday(date)
            const active = selectedDate === date

            let cls = ''
            if (active)  cls += ' active'
            if (today)   cls += ' today'
            if (future)  cls += ' future'
            if (r?.present === true  && !active) cls += ' has-yes'
            if (r?.present === false && !active) cls += ' has-no'

            return (
              <button
                key={date}
                className={`day-btn ${cls}`}
                onClick={() => !future && switchDate(date)}
                style={{ background: active ? 'rgba(45,155,155,.15)' : undefined }}
              >
                <span className="day-letter">{getDayLetter(date)}</span>
                <span className="day-num">{new Date(date + 'T00:00:00').getDate()}</span>
                <span className="day-sym">
                  {r ? (r.present ? '✓' : '✗') : (future ? '' : '·')}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Record card */}
      <div className="card">
        <div className="fb mb12">
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>
              {getDayName(selectedDate, false)}
              {isToday(selectedDate) && (
                <span style={{ marginLeft: 8, fontSize: 10, color: 'var(--teal)', fontFamily: 'var(--fm)', background: 'rgba(45,155,155,.15)', padding: '2px 8px', borderRadius: 12 }}>
                  HOY
                </span>
              )}
            </div>
            <div style={{ fontSize: 11, color: 'var(--gray)', marginTop: 3, fontFamily: 'var(--fm)' }}>
              {formatDate(selectedDate)}
            </div>
          </div>
          {rec && !isLocked && !editMode && (
            <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(true)}>✏ Editar</button>
          )}
        </div>

        {isLocked ? (
          rec ? (
            <div>
              <span className={`badge ${rec.present ? 'badge-paid' : 'badge-admin'}`} style={{ fontSize: 13, marginBottom: 14, display: 'inline-block' }}>
                {rec.present ? '✓ Presente' : '✗ Ausente'}
              </span>
              {rec.description && (
                <p style={{ fontSize: 14, lineHeight: 1.6, padding: '12px 14px', background: 'rgba(255,255,255,.03)', borderRadius: 'var(--rs)', borderLeft: '3px solid var(--teal)' }}>
                  {rec.description}
                </p>
              )}
              {rec.note && <p style={{ fontSize: 12, color: 'var(--beige)', marginTop: 10 }}>📌 {rec.note}</p>}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '20px 0' }}>
              <span className="ei">🔒</span>
              <p>Semana cerrada — sin registro</p>
            </div>
          )
        ) : (editMode || !rec) ? (
          /* Formulario */
          <div>
            {/* Asistencia toggle grande */}
            <div className="form-group">
              <label className="form-label">¿Asististe hoy?</label>
              <div className="att-toggle">
                <button
                  className={`att-option ${form.present ? 'yes' : ''}`}
                  onClick={() => setForm({ ...form, present: true })}
                  style={{ fontSize: 17, padding: 18 }}
                >
                  ✓ Sí, asistí
                </button>
                <button
                  className={`att-option ${!form.present ? 'no' : ''}`}
                  onClick={() => setForm({ ...form, present: false })}
                  style={{ fontSize: 17, padding: 18 }}
                >
                  ✗ No asistí
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">¿Qué hiciste hoy? *</label>
              <textarea
                className="form-input"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Describe brevemente tus actividades del día..."
                rows={4}
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nota para el admin</label>
              <input
                className="form-input"
                value={form.note}
                onChange={e => setForm({ ...form, note: e.target.value })}
                placeholder="Algo que el admin deba saber (opcional)..."
              />
            </div>

            <div className="fr mt12" style={{ gap: 10 }}>
              {rec && (
                <button className="btn btn-ghost" onClick={() => setEditMode(false)} style={{ flex: 1 }}>
                  Cancelar
                </button>
              )}
              <button
                className="btn btn-primary btn-lg"
                onClick={handleSave}
                disabled={saving}
                style={{ flex: 2 }}
              >
                {saving ? '⏳ Guardando...' : rec ? '💾 Guardar cambios' : '✓ Registrar día'}
              </button>
            </div>
          </div>
        ) : (
          /* Vista de registro guardado */
          <div>
            <span
              className={`badge ${rec.present ? 'badge-paid' : 'badge-admin'}`}
              style={{ fontSize: 13, marginBottom: 14, display: 'inline-block' }}
            >
              {rec.present ? '✓ Presente' : '✗ Ausente'}
            </span>
            {rec.description ? (
              <div style={{ padding: '14px', background: 'rgba(255,255,255,.03)', borderRadius: 'var(--rs)', borderLeft: '3px solid var(--teal)', marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--gray)', fontFamily: 'var(--fm)', marginBottom: 6 }}>DESCRIPCIÓN</div>
                <p style={{ fontSize: 14, lineHeight: 1.6 }}>{rec.description}</p>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--gray)', fontStyle: 'italic', marginBottom: 10 }}>Sin descripción registrada</p>
            )}
            {rec.note && (
              <div style={{ padding: '10px 14px', background: 'rgba(244,214,168,.07)', borderRadius: 'var(--rs)', borderLeft: '3px solid var(--beige)' }}>
                <div style={{ fontSize: 11, color: 'var(--gray)', fontFamily: 'var(--fm)', marginBottom: 4 }}>NOTA</div>
                <p style={{ fontSize: 13, color: 'var(--beige)' }}>{rec.note}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}
