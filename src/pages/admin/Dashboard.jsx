import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import Layout from '../../components/Layout'
import Modal from '../../components/Modal'
import {
  getCurrentWeekDates, getWeekDays, formatDate, formatShortDate,
  getDayLetter, getDayName, isFutureDate, isToday,
  getInitials, getAvatarColor, formatCurrency, toDateStr
} from '../../utils/helpers'

export default function Dashboard() {
  const {
    getActiveEmployees, getOrCreateWeek, weeks,
    getAttendanceForDate, setAttendance, updateAttendance,
    closeWeek, openWeek, loans, attendance,
  } = useApp()

  const [weekStart, setWeekStart] = useState(() => getCurrentWeekDates().start)
  const [selectedCell, setSelectedCell] = useState(null)
  const [closeModal, setCloseModal]   = useState(false)
  const [openModal,  setOpenModal]    = useState(false)
  const [totalPaid, setTotalPaid]     = useState('')
  const [tab, setTab]                 = useState('table') // 'table' | 'feed'

  const week    = getOrCreateWeek(weekStart)
  const weekDays = getWeekDays(weekStart)
  const employees = getActiveEmployees()
  const isLocked  = week.status === 'paid'

  const prevWeek = () => {
    const d = new Date(weekStart + 'T00:00:00'); d.setDate(d.getDate() - 7)
    setWeekStart(toDateStr(d))
  }
  const nextWeek = () => {
    const d = new Date(weekStart + 'T00:00:00'); d.setDate(d.getDate() + 7)
    setWeekStart(toDateStr(d))
  }

  const openCell = (emp, date) => {
    if (isFutureDate(date)) return
    const record = getAttendanceForDate(emp.id, date)
    setSelectedCell({ emp, date, record })
  }

  const totalSalaries    = employees.reduce((s, e) => s + (e.salary || 0), 0)
  const totalLoansWeek   = loans.filter(l => l.date >= weekStart && l.date <= week.endDate).reduce((s, l) => s + l.amount, 0)
  const presentTotal     = weekDays.reduce((cnt, d) =>
    cnt + employees.filter(e => getAttendanceForDate(e.id, d)?.present).length, 0)

  // Feed: todos los registros de esta semana ordenados por fecha desc
  const weekRecords = attendance
    .filter(a => a.weekId === week.id && a.description)
    .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt)

  const handleCloseWeek = () => {
    setTotalPaid(String(employees.reduce((s, e) => s + (e.salary || 0), 0)))
    setCloseModal(true)
  }
  const confirmClose = () => {
    closeWeek(week.id, parseFloat(totalPaid) || 0)
    setCloseModal(false)
  }

  return (
    <Layout title="Dashboard">
      {/* KPIs */}
      <div className="g4 mb12">
        {[
          { title: 'Empleados', val: employees.length, sub: 'activos', c: 'var(--teal)' },
          { title: 'Asistencias', val: presentTotal, sub: 'esta semana', c: 'var(--success)' },
          { title: 'Nómina',  val: formatCurrency(totalSalaries), sub: 'semanal', c: '#fff' },
          { title: 'Préstamos', val: formatCurrency(totalLoansWeek), sub: 'esta semana', c: 'var(--coral)' },
        ].map(s => (
          <div key={s.title} className="card">
            <div className="card-title">{s.title}</div>
            <div className="stat-val" style={{ color: s.c, fontSize: typeof s.val === 'string' ? 18 : 28 }}>{s.val}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Week nav */}
      <div className="week-nav">
        <button className="btn btn-ghost btn-sm" onClick={prevWeek}>‹</button>
        <div className="week-dates">{formatShortDate(weekStart)} — {formatShortDate(week.endDate)}</div>
        <button className="btn btn-ghost btn-sm" onClick={() => setWeekStart(getCurrentWeekDates().start)}>Hoy</button>
        <button className="btn btn-ghost btn-sm" onClick={nextWeek}>›</button>
        <span className={`badge ${week.status === 'paid' ? 'badge-paid' : 'badge-open'}`}>
          {week.status === 'paid' ? '✓ Pagada' : '○ Abierta'}
        </span>
        {week.status === 'open' && (
          <button className="btn btn-coral btn-sm no-print" onClick={handleCloseWeek}>
            🔒 Cerrar
          </button>
        )}
        {week.status === 'paid' && (
          <button className="btn btn-ghost btn-sm no-print" onClick={() => setOpenModal(true)}>
            🔓 Reabrir
          </button>
        )}
      </div>

      {/* Tab selector */}
      <div className="fr mb12" style={{ gap: 6, background: 'var(--dark2)', padding: 4, borderRadius: 'var(--rs)', width: 'fit-content' }}>
        {[
          { id: 'table', label: '📋 Tabla' },
          { id: 'feed',  label: `📰 Actividad (${weekRecords.length})` },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: '7px 14px',
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              background: tab === t.id ? 'var(--teal)' : 'none',
              color: tab === t.id ? '#fff' : 'var(--gray2)',
              border: 'none',
              transition: 'var(--tr)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'table' ? (
        /* ── Tabla de asistencia ── */
        <div className="card card-glow">
          <div className="table-wrap">
            <table className="data-table" style={{ minWidth: 460 }}>
              <thead>
                <tr>
                  <th style={{ minWidth: 130 }}>Empleado</th>
                  {weekDays.map(date => (
                    <th key={date} style={{ textAlign: 'center', padding: '9px 4px' }}>
                      <div style={{ fontSize: 11 }}>{getDayLetter(date)}</div>
                      <div style={{
                        fontSize: 10,
                        color: isToday(date) ? 'var(--teal)' : 'var(--gray)',
                        fontWeight: isToday(date) ? 700 : 400,
                      }}>
                        {new Date(date + 'T00:00:00').getDate()}
                      </div>
                    </th>
                  ))}
                  <th style={{ textAlign: 'center' }}>✓</th>
                </tr>
              </thead>
              <tbody>
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="empty-state">
                      <span className="ei">👥</span>Sin empleados
                    </td>
                  </tr>
                ) : employees.map(emp => {
                  const presents = weekDays.filter(d => getAttendanceForDate(emp.id, d)?.present).length
                  return (
                    <tr key={emp.id}>
                      <td>
                        <div className="fr">
                          <div className="av av-sm" style={{ background: getAvatarColor(emp.name), color: '#fff' }}>
                            {getInitials(emp.name)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{emp.name}</div>
                            <div style={{ fontSize: 10, color: 'var(--gray2)', fontFamily: 'var(--fm)' }}>
                              {formatCurrency(emp.salary || 0)}
                            </div>
                          </div>
                        </div>
                      </td>
                      {weekDays.map(date => {
                        const rec    = getAttendanceForDate(emp.id, date)
                        const future = isFutureDate(date)
                        const cls    = rec ? (rec.present ? 'present' : 'absent') : 'empty'
                        const sym    = rec ? (rec.present ? '✓' : '✗') : '—'
                        const title  = rec?.description ? `${rec.present ? '✓' : '✗'} ${rec.description}` : 'Sin registro — toca para agregar'
                        return (
                          <td key={date} style={{ textAlign: 'center', padding: '7px 3px' }}>
                            <div
                              className={`att-cell ${cls} ${future ? 'future' : ''}`}
                              onClick={() => !future && openCell(emp, date)}
                              title={title}
                            >
                              {sym}
                            </div>
                          </td>
                        )
                      })}
                      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--success)', fontFamily: 'var(--fm)', fontSize: 12 }}>
                        {presents}/7
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: 11, color: 'var(--gray)', marginTop: 10, textAlign: 'center' }}>
            Toca cualquier celda para ver o editar el registro del día
          </p>
        </div>
      ) : (
        /* ── Feed de actividad ── */
        <div className="card card-glow">
          <div className="card-title" style={{ marginBottom: 4 }}>
            Registros de empleados — {formatShortDate(weekStart)} al {formatShortDate(week.endDate)}
          </div>
          {weekRecords.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 0' }}>
              <span className="ei">📭</span>
              <p>Sin registros esta semana</p>
              <small>Los empleados aún no han registrado su actividad</small>
            </div>
          ) : weekRecords.map(rec => {
            const emp = employees.find(e => e.id === rec.employeeId)
            if (!emp) return null
            return (
              <div
                key={rec.id}
                className="feed-item"
                onClick={() => openCell(emp, rec.date)}
              >
                <div className={`feed-dot ${rec.present ? 'present' : 'absent'}`}>
                  {rec.present ? '✓' : '✗'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="fr gap6" style={{ flexWrap: 'wrap' }}>
                    <div className="av av-sm" style={{ background: getAvatarColor(emp.name), color: '#fff' }}>
                      {getInitials(emp.name)}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{emp.name}</span>
                    <span className={`badge ${rec.present ? 'badge-paid' : 'badge-admin'}`}>
                      {rec.present ? 'Presente' : 'Ausente'}
                    </span>
                  </div>
                  <div className="feed-meta">{getDayName(rec.date, false)} {formatShortDate(rec.date)}</div>
                  {rec.description && <div className="feed-desc">"{rec.description}"</div>}
                  {rec.note && (
                    <div style={{ fontSize: 11, color: 'var(--beige)', marginTop: 3 }}>
                      📌 {rec.note}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Cell modal */}
      {selectedCell && (
        <CellModal
          emp={selectedCell.emp}
          date={selectedCell.date}
          record={selectedCell.record}
          weekId={week.id}
          isLocked={isLocked}
          onClose={() => setSelectedCell(null)}
          onSave={data => {
            if (selectedCell.record) updateAttendance(selectedCell.record.id, data)
            else setAttendance({ ...data, employeeId: selectedCell.emp.id, weekId: week.id, date: selectedCell.date })
            setSelectedCell(null)
          }}
        />
      )}

      {/* Close week modal */}
      {closeModal && (
        <Modal title="🔒 Cerrar Semana" onClose={() => setCloseModal(false)}>
          <p style={{ color: 'var(--gray2)', fontSize: 13, marginBottom: 14, lineHeight: 1.6 }}>
            La semana quedará marcada como pagada y no podrá editarse.
          </p>
          <div className="card mb12">
            {[
              ['Semana', `${formatShortDate(weekStart)} — ${formatShortDate(week.endDate)}`],
              ['Empleados', employees.length],
              ['Nómina estimada', formatCurrency(totalSalaries)],
              ['Préstamos semana', formatCurrency(totalLoansWeek)],
            ].map(([k, v]) => (
              <div key={k} className="summary-row">
                <span>{k}</span>
                <span style={{ fontWeight: 600, fontFamily: 'var(--fm)', fontSize: 13 }}>{v}</span>
              </div>
            ))}
          </div>
          <div className="form-group">
            <label className="form-label">Total Pagado ($)</label>
            <input
              type="number"
              className="form-input"
              value={totalPaid}
              onChange={e => setTotalPaid(e.target.value)}
              placeholder="0.00"
              autoFocus
            />
          </div>
          <div className="fr mt12" style={{ gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={() => setCloseModal(false)}>Cancelar</button>
            <button className="btn btn-coral" onClick={confirmClose}>🔒 Confirmar Pago</button>
          </div>
        </Modal>
      )}
      {/* Open week modal */}
      {openModal && (
        <Modal title="🔓 Reabrir Semana" onClose={() => setOpenModal(false)}>
          <p style={{ color: 'var(--gray2)', fontSize: 13, marginBottom: 20, lineHeight: 1.6 }}>
            La semana volverá a estar <strong style={{ color: 'var(--teal)' }}>abierta y editable</strong>.
            El monto de pago registrado se borrará y podrás volver a cerrarla cuando sea necesario.
          </p>
          <div className="card mb12" style={{ background: 'rgba(45,155,155,.05)' }}>
            <div className="summary-row">
              <span>Semana</span>
              <span style={{ fontFamily: 'var(--fm)', fontSize: 13 }}>
                {formatShortDate(weekStart)} — {formatShortDate(week.endDate)}
              </span>
            </div>
            <div className="summary-row">
              <span>Total pagado registrado</span>
              <span style={{ fontWeight: 700, color: 'var(--coral)' }}>
                {formatCurrency(week.totalPaid)}
              </span>
            </div>
          </div>
          <div className="fr mt12" style={{ gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={() => setOpenModal(false)}>Cancelar</button>
            <button
              className="btn btn-primary"
              onClick={() => { openWeek(week.id); setOpenModal(false) }}
            >
              🔓 Confirmar Reapertura
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  )
}

function CellModal({ emp, date, record, weekId, isLocked, onClose, onSave }) {
  const [present,     setPresent]     = useState(record ? record.present : true)
  const [description, setDescription] = useState(record?.description || '')
  const [note,        setNote]        = useState(record?.note || '')
  const [editing,     setEditing]     = useState(!record)

  return (
    <Modal title={`${emp.name}`} onClose={onClose}>
      <div style={{ fontSize: 12, color: 'var(--gray2)', marginBottom: 16, fontFamily: 'var(--fm)' }}>
        {getDayName(date, false)} · {formatDate(date)}
        {isLocked && <span className="badge badge-paid" style={{ marginLeft: 8 }}>🔒 Cerrada</span>}
      </div>

      {editing && !isLocked ? (
        <>
          <div className="form-group">
            <label className="form-label">Asistencia</label>
            <div className="att-toggle">
              <button className={`att-option ${present ? 'yes' : ''}`}  onClick={() => setPresent(true)}>✓ Presente</button>
              <button className={`att-option ${!present ? 'no' : ''}`}  onClick={() => setPresent(false)}>✗ Ausente</button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Descripción</label>
            <textarea className="form-input" value={description} onChange={e => setDescription(e.target.value)} placeholder="¿Qué hizo hoy?" />
          </div>
          <div className="form-group">
            <label className="form-label">Nota interna</label>
            <input className="form-input" value={note} onChange={e => setNote(e.target.value)} placeholder="Nota opcional..." />
          </div>
          <div className="fr mt12" style={{ gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" onClick={() => onSave({ present, description, note })}>Guardar</button>
          </div>
        </>
      ) : record ? (
        <>
          <span className={`badge ${record.present ? 'badge-paid' : 'badge-admin'}`} style={{ fontSize: 13, marginBottom: 14, display: 'inline-block' }}>
            {record.present ? '✓ Presente' : '✗ Ausente'}
          </span>
          {record.description && (
            <div style={{ marginBottom: 12 }}>
              <div className="form-label mb8">Descripción</div>
              <p style={{ fontSize: 14, lineHeight: 1.6, background: 'rgba(255,255,255,.03)', padding: 12, borderRadius: 'var(--rs)', borderLeft: '3px solid var(--teal)' }}>
                {record.description}
              </p>
            </div>
          )}
          {record.note && (
            <div>
              <div className="form-label mb8">Nota</div>
              <p style={{ fontSize: 13, color: 'var(--beige)' }}>📌 {record.note}</p>
            </div>
          )}
          {!isLocked && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>✏ Editar</button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state" style={{ padding: '20px 0' }}>
          <span className="ei">📭</span>
          <p>Sin registro para este día</p>
          {!isLocked && (
            <button className="btn btn-primary mt12" onClick={() => setEditing(true)}>+ Agregar</button>
          )}
        </div>
      )}
    </Modal>
  )
}