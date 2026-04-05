import { useState } from 'react'
import Layout from '../../components/Layout'
import Modal from '../../components/Modal'
import { useApp } from '../../context/AppContext'
import { getInitials, getAvatarColor, formatCurrency, formatDate, toDateStr } from '../../utils/helpers'

export default function Loans() {
  const { employees, loans, addLoan, deleteLoan, getEmployeeLoans, getActiveEmployees } = useApp()
  const [modal, setModal] = useState(false)
  const [filterEmp, setFilterEmp] = useState('all')
  const [confirmDel, setConfirmDel] = useState(null)
  const [form, setForm] = useState({
    employeeId: '',
    amount: '',
    date: toDateStr(new Date()),
    note: '',
  })

  const activeEmployees = getActiveEmployees()

  const filtered = filterEmp === 'all'
    ? [...loans].sort((a, b) => b.createdAt - a.createdAt)
    : getEmployeeLoans(filterEmp)

  const totalAll = loans.reduce((s, l) => s + l.amount, 0)
  const totalFiltered = filtered.reduce((s, l) => s + l.amount, 0)

  const openModal = () => {
    setForm({
      employeeId: activeEmployees[0]?.id || '',
      amount: '',
      date: toDateStr(new Date()),
      note: '',
    })
    setModal(true)
  }

  const handleSave = () => {
    if (!form.employeeId || !form.amount) return
    addLoan({
      employeeId: form.employeeId,
      amount: parseFloat(form.amount),
      date: form.date,
      note: form.note.trim(),
    })
    setModal(false)
  }

  const getEmp = (id) => employees.find(e => e.id === id)

  return (
    <Layout title="Préstamos">
      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 16 }}>
        <div className="card card-glow">
          <div className="card-title">Total préstamos</div>
          <div className="stat-value text-coral" style={{ fontSize: 22 }}>{formatCurrency(totalAll)}</div>
          <div className="stat-sub">{loans.length} registros</div>
        </div>
        <div className="card">
          <div className="card-title">Empleados con préstamos</div>
          <div className="stat-value">{new Set(loans.map(l => l.employeeId)).size}</div>
          <div className="stat-sub">de {activeEmployees.length} activos</div>
        </div>
        <div className="card">
          <div className="card-title">Promedio por préstamo</div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {loans.length > 0 ? formatCurrency(totalAll / loans.length) : '$0'}
          </div>
          <div className="stat-sub">por transacción</div>
        </div>
      </div>

      {/* Per-employee summary */}
      <div className="card mb-16">
        <div className="card-title">Por Empleado</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {activeEmployees.map(emp => {
            const empLoans = getEmployeeLoans(emp.id)
            const total = empLoans.reduce((s, l) => s + l.amount, 0)
            if (total === 0) return null
            return (
              <div key={emp.id} className="summary-row">
                <div className="flex-row">
                  <div
                    className="avatar avatar-sm"
                    style={{ background: getAvatarColor(emp.name), color: 'white' }}
                  >
                    {getInitials(emp.name)}
                  </div>
                  <span style={{ fontSize: 14 }}>{emp.name}</span>
                </div>
                <span style={{ fontWeight: 700, color: 'var(--coral)', fontFamily: 'var(--font-mono)' }}>
                  {formatCurrency(total)}
                </span>
              </div>
            )
          })}
          {loans.length === 0 && (
            <p style={{ color: 'var(--gray-light)', fontSize: 13, textAlign: 'center', padding: 12 }}>
              Sin préstamos registrados
            </p>
          )}
        </div>
      </div>

      {/* Filter + actions */}
      <div className="section-header">
        <div className="flex-row flex-wrap gap-8">
          <select
            className="form-input"
            style={{ width: 'auto', fontSize: 13 }}
            value={filterEmp}
            onChange={e => setFilterEmp(e.target.value)}
          >
            <option value="all">Todos los empleados</option>
            {activeEmployees.map(e => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          {filterEmp !== 'all' && (
            <span style={{ fontSize: 13, color: 'var(--coral)', fontWeight: 700 }}>
              Total: {formatCurrency(totalFiltered)}
            </span>
          )}
        </div>
        <button className="btn btn-coral btn-sm" onClick={openModal}>
          + Nuevo Préstamo
        </button>
      </div>

      {/* Loans list */}
      <div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <span className="icon">💳</span>
            <p>No hay préstamos registrados</p>
            <small>Los préstamos se agregan desde aquí</small>
          </div>
        ) : filtered.map(loan => {
          const emp = getEmp(loan.employeeId)
          if (!emp) return null
          return (
            <div key={loan.id} className="loan-card">
              <div className="flex-row" style={{ flex: 1, minWidth: 0 }}>
                <div
                  className="avatar avatar-sm"
                  style={{ background: getAvatarColor(emp.name), color: 'white', flexShrink: 0 }}
                >
                  {getInitials(emp.name)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{emp.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-light)', fontFamily: 'var(--font-mono)' }}>
                    {formatDate(loan.date)}
                  </div>
                  {loan.note && (
                    <div style={{ fontSize: 12, color: 'var(--beige)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {loan.note}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-row gap-8">
                <span className="loan-amount">{formatCurrency(loan.amount)}</span>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => setConfirmDel(loan)}
                  title="Eliminar préstamo"
                >
                  ✕
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add loan modal */}
      {modal && (
        <Modal title="💳 Nuevo Préstamo" onClose={() => setModal(false)}>
          <div className="form-group">
            <label className="form-label">Empleado *</label>
            <select
              className="form-input"
              value={form.employeeId}
              onChange={e => setForm({ ...form, employeeId: e.target.value })}
            >
              {activeEmployees.map(e => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Monto ($) *</label>
              <input
                type="number"
                className="form-input"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Fecha *</label>
              <input
                type="date"
                className="form-input"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Nota</label>
            <input
              className="form-input"
              value={form.note}
              onChange={e => setForm({ ...form, note: e.target.value })}
              placeholder="Motivo del préstamo..."
            />
          </div>
          <div className="flex-row" style={{ justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
            <button
              className="btn btn-coral"
              onClick={handleSave}
              disabled={!form.employeeId || !form.amount}
            >
              Registrar Préstamo
            </button>
          </div>
        </Modal>
      )}

      {/* Confirm delete */}
      {confirmDel && (
        <Modal title="⚠ Eliminar Préstamo" onClose={() => setConfirmDel(null)}>
          <p style={{ color: 'var(--gray-light)', fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>
            ¿Eliminar préstamo de <strong style={{ color: 'white' }}>{formatCurrency(confirmDel.amount)}</strong> de{' '}
            <strong style={{ color: 'white' }}>{getEmp(confirmDel.employeeId)?.name}</strong>?
          </p>
          <div className="flex-row" style={{ justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setConfirmDel(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => { deleteLoan(confirmDel.id); setConfirmDel(null) }}>
              Eliminar
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
