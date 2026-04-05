import { useState } from 'react'
import Layout from '../../components/Layout'
import Modal from '../../components/Modal'
import { useApp } from '../../context/AppContext'
import { getInitials, getAvatarColor, formatCurrency, formatDateTime } from '../../utils/helpers'

const EMPTY_FORM = { name: '', salary: '', pin: '', role: 'employee' }

export default function Users() {
  const { employees, addEmployee, updateEmployee, deleteEmployee, reactivateEmployee, removeEmployee, getEmployeeLoans } = useApp()
  const [modal, setModal] = useState(null) // null | 'add' | 'edit'
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [search, setSearch] = useState('')
  const [confirmDel, setConfirmDel] = useState(null)
  const [confirmRemove, setConfirmRemove] = useState(null)
  const [showInactive, setShowInactive] = useState(false)

  const filtered = employees.filter(e => {
    if (!showInactive && !e.active) return false
    return e.name.toLowerCase().includes(search.toLowerCase())
  })

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setModal('form')
  }

  const openEdit = (emp) => {
    setForm({ name: emp.name, salary: String(emp.salary || ''), pin: emp.pin, role: emp.role })
    setEditId(emp.id)
    setModal('form')
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    if (form.pin.length !== 4) return
    const data = {
      name: form.name.trim(),
      salary: parseFloat(form.salary) || 0,
      pin: form.pin,
      role: form.role,
    }
    if (editId) {
      updateEmployee(editId, data)
    } else {
      addEmployee(data)
    }
    setModal(null)
  }

  const handleDelete = (id) => {
    deleteEmployee(id)
    setConfirmDel(null)
  }

  return (
    <Layout title="Empleados">
      <div className="section-header">
        <div className="flex-row flex-wrap gap-8">
          <input
            className="form-input"
            style={{ width: 200, fontSize: 13 }}
            placeholder="🔍 Buscar..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <label className="flex-row" style={{ fontSize: 13, color: 'var(--gray-light)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showInactive}
              onChange={e => setShowInactive(e.target.checked)}
              style={{ marginRight: 6 }}
            />
            Ver inactivos
          </label>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>
          + Nuevo Empleado
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <span className="icon">👥</span>
            <p>No se encontraron empleados</p>
          </div>
        ) : filtered.map(emp => {
          const loans = getEmployeeLoans(emp.id)
          const totalLoans = loans.reduce((s, l) => s + l.amount, 0)
          return (
            <div
              key={emp.id}
              className="card"
              style={{ opacity: emp.active ? 1 : 0.55 }}
            >
              <div className="flex-between flex-wrap" style={{ gap: 12 }}>
                <div className="flex-row">
                  <div
                    className="avatar"
                    style={{ background: getAvatarColor(emp.name), color: 'white' }}
                  >
                    {getInitials(emp.name)}
                  </div>
                  <div>
                    <div className="flex-row gap-8">
                      <span style={{ fontWeight: 700, fontSize: 15 }}>{emp.name}</span>
                      <span className={`badge ${emp.role === 'admin' ? 'badge-admin' : 'badge-employee'}`}>
                        {emp.role === 'admin' ? '★ Admin' : 'Empleado'}
                      </span>
                      {!emp.active && <span className="badge badge-inactive">Inactivo</span>}
                    </div>
                    <div className="flex-row mt-4" style={{ gap: 14 }}>
                      <span className="text-mono" style={{ fontSize: 12, color: 'var(--turquoise)' }}>
                        {formatCurrency(emp.salary || 0)}/sem
                      </span>
                      {totalLoans > 0 && (
                        <span style={{ fontSize: 12, color: 'var(--coral)' }}>
                          Préstamos: {formatCurrency(totalLoans)}
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: 'var(--gray-light)', fontFamily: 'var(--font-mono)' }}>
                        PIN: ●●●●
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex-row gap-8">
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => openEdit(emp)}
                  >
                    ✏ Editar
                  </button>
                  {emp.active && emp.role !== 'admin' && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => setConfirmDel(emp)}
                    >
                      Desactivar
                    </button>
                  )}
                  {!emp.active && emp.role !== 'admin' && (
                    <>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => reactivateEmployee(emp.id)}
                      >
                        ✓ Reactivar
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirmRemove(emp)}
                      >
                        🗑 Eliminar
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Summary card */}
      <div className="card mt-16" style={{ background: 'rgba(45,155,155,0.06)' }}>
        <div className="card-title">Resumen de Nómina</div>
        <div className="flex-row flex-wrap" style={{ gap: 24 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--gray-light)' }}>Total empleados activos</div>
            <div style={{ fontWeight: 700, fontSize: 18 }}>
              {employees.filter(e => e.active && e.role === 'employee').length}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--gray-light)' }}>Nómina semanal total</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--turquoise)' }}>
              {formatCurrency(employees.filter(e => e.active && e.role === 'employee').reduce((s, e) => s + (e.salary || 0), 0))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--gray-light)' }}>Nómina mensual estimada</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--beige)' }}>
              {formatCurrency(employees.filter(e => e.active && e.role === 'employee').reduce((s, e) => s + (e.salary || 0), 0) * 4)}
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit modal */}
      {modal === 'form' && (
        <Modal
          title={editId ? '✏ Editar Empleado' : '+ Nuevo Empleado'}
          onClose={() => setModal(null)}
        >
          <div className="form-group">
            <label className="form-label">Nombre completo *</label>
            <input
              className="form-input"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Nombre del empleado"
            />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Sueldo semanal ($)</label>
              <input
                type="number"
                className="form-input"
                value={form.salary}
                onChange={e => setForm({ ...form, salary: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label className="form-label">PIN (4 dígitos) *</label>
              <input
                className="form-input text-mono"
                value={form.pin}
                onChange={e => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 4)
                  setForm({ ...form, pin: v })
                }}
                placeholder="0000"
                maxLength={4}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Rol</label>
            <select
              className="form-input"
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
            >
              <option value="employee">Empleado</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          {form.pin.length > 0 && form.pin.length < 4 && (
            <p style={{ color: 'var(--warning)', fontSize: 12, marginBottom: 8 }}>
              El PIN debe tener exactamente 4 dígitos
            </p>
          )}
          <div className="flex-row" style={{ justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={!form.name.trim() || form.pin.length !== 4}
            >
              {editId ? 'Guardar cambios' : 'Crear empleado'}
            </button>
          </div>
        </Modal>
      )}

      {/* Confirm deactivate */}
      {confirmDel && (
        <Modal title="⚠ Desactivar empleado" onClose={() => setConfirmDel(null)}>
          <p style={{ marginBottom: 20, fontSize: 14, color: 'var(--gray-light)', lineHeight: 1.6 }}>
            ¿Desactivar a <strong style={{ color: 'white' }}>{confirmDel.name}</strong>?
            El empleado no podrá iniciar sesión, pero sus registros se conservan.
          </p>
          <div className="flex-row" style={{ justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setConfirmDel(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => handleDelete(confirmDel.id)}>
              Desactivar
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  )
}