import { useState } from 'react'
import Layout from '../../components/Layout'
import { useApp } from '../../context/AppContext'
import {
  formatCurrency, formatDate, formatShortDate, getWeekDays,
  getDayLetter, getDayName, getInitials, getAvatarColor, toDateStr
} from '../../utils/helpers'

export default function Export() {
  const { weeks, employees, attendance, loans, getActiveEmployees } = useApp()
  const [printing, setPrinting] = useState(null)
  const activeEmps = getActiveEmployees()

  const sortedWeeks = [...weeks].sort((a, b) => b.startDate.localeCompare(a.startDate))

  /* ── genera HTML y abre ventana de impresión ── */
  const printWeek = (week) => {
    setPrinting(week.id)
    const days = getWeekDays(week.startDate)
    const rows = activeEmps.map(emp => {
      const dayData = days.map(date => {
        const rec = attendance.find(a => a.employeeId === emp.id && a.date === date)
        return { date, rec }
      })
      const presents = dayData.filter(d => d.rec?.present).length
      return { emp, dayData, presents }
    })
    const weekLoans = loans.filter(l => l.date >= week.startDate && l.date <= week.endDate)
    const salaryTotal = activeEmps.reduce((s, e) => s + (e.salary || 0), 0)

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Semana ${formatShortDate(week.startDate)} – ${formatShortDate(week.endDate)}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',Arial,sans-serif;color:#111;font-size:12px;padding:20px}
    h1{font-size:18px;font-weight:700;margin-bottom:2px;color:#111}
    .subtitle{color:#666;font-size:12px;margin-bottom:16px}
    .badge{display:inline-block;padding:2px 10px;border-radius:12px;font-size:10px;font-weight:700;text-transform:uppercase}
    .badge-paid{background:#d1fae5;color:#065f46}
    .badge-open{background:#dbeafe;color:#1e40af}
    .summary{display:flex;gap:24px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;margin-bottom:16px}
    .summary-item{display:flex;flex-direction:column;gap:2px}
    .summary-label{font-size:10px;color:#64748b;text-transform:uppercase;letter-spacing:.5px}
    .summary-value{font-size:16px;font-weight:700;color:#111}
    table{width:100%;border-collapse:collapse;margin-bottom:16px}
    th{background:#f1f5f9;padding:8px 10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#475569;border-bottom:2px solid #e2e8f0}
    td{padding:9px 10px;border-bottom:1px solid #f1f5f9;vertical-align:middle}
    tr:last-child td{border-bottom:none}
    .present{color:#059669;font-weight:700;font-size:14px}
    .absent{color:#dc2626;font-weight:700;font-size:14px}
    .empty{color:#94a3b8;font-size:14px}
    .employee-name{font-weight:600;font-size:13px}
    .section-title{font-size:13px;font-weight:700;margin-bottom:8px;margin-top:16px;padding-bottom:4px;border-bottom:2px solid #e2e8f0;color:#334155}
    .desc-cell{font-size:11px;color:#64748b;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .footer{margin-top:20px;font-size:10px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:8px}
    @media print{body{padding:10px}}
  </style>
</head>
<body>
  <h1>⚡ Control de Asistencia Semanal</h1>
  <div class="subtitle">
    ${formatShortDate(week.startDate)} al ${formatShortDate(week.endDate)}
    &nbsp;&nbsp;<span class="badge ${week.status === 'paid' ? 'badge-paid' : 'badge-open'}">
      ${week.status === 'paid' ? '✓ Semana Pagada' : '○ Semana Abierta'}
    </span>
  </div>

  <div class="summary">
    <div class="summary-item">
      <span class="summary-label">Empleados</span>
      <span class="summary-value">${activeEmps.length}</span>
    </div>
    <div class="summary-item">
      <span class="summary-label">Nómina semanal</span>
      <span class="summary-value">${formatCurrency(salaryTotal)}</span>
    </div>
    ${week.status === 'paid' ? `
    <div class="summary-item">
      <span class="summary-label">Total pagado</span>
      <span class="summary-value" style="color:#059669">${formatCurrency(week.totalPaid)}</span>
    </div>` : ''}
    ${weekLoans.length > 0 ? `
    <div class="summary-item">
      <span class="summary-label">Préstamos</span>
      <span class="summary-value" style="color:#dc2626">${formatCurrency(weekLoans.reduce((s, l) => s + l.amount, 0))}</span>
    </div>` : ''}
  </div>

  <div class="section-title">Tabla de Asistencia</div>
  <table>
    <thead>
      <tr>
        <th style="text-align:left">Empleado</th>
        ${days.map(d => `<th style="text-align:center">${getDayLetter(d)}<br/><span style="font-weight:400">${new Date(d + 'T00:00:00').getDate()}</span></th>`).join('')}
        <th style="text-align:center">Total</th>
        <th style="text-align:right">Sueldo</th>
      </tr>
    </thead>
    <tbody>
      ${rows.map(({ emp, dayData, presents }) => `
        <tr>
          <td class="employee-name">${emp.name}</td>
          ${dayData.map(({ rec }) => rec
            ? `<td style="text-align:center"><span class="${rec.present ? 'present' : 'absent'}">${rec.present ? '✓' : '✗'}</span></td>`
            : `<td style="text-align:center"><span class="empty">–</span></td>`
          ).join('')}
          <td style="text-align:center;font-weight:700">${presents}/7</td>
          <td style="text-align:right;font-weight:600">${formatCurrency(emp.salary || 0)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="section-title">Detalle de Actividades</div>
  <table>
    <thead>
      <tr>
        <th style="text-align:left">Empleado</th>
        <th style="text-align:left">Día</th>
        <th style="text-align:center">Asist.</th>
        <th style="text-align:left">Descripción</th>
        <th style="text-align:left">Nota</th>
      </tr>
    </thead>
    <tbody>
      ${rows.flatMap(({ emp, dayData }) =>
        dayData
          .filter(({ rec }) => rec)
          .map(({ date, rec }) => `
            <tr>
              <td class="employee-name">${emp.name}</td>
              <td style="font-size:11px;color:#64748b">${getDayName(date, false)} ${new Date(date + 'T00:00:00').getDate()}</td>
              <td style="text-align:center"><span class="${rec.present ? 'present' : 'absent'}">${rec.present ? '✓' : '✗'}</span></td>
              <td class="desc-cell">${rec.description || '—'}</td>
              <td style="font-size:11px;color:#8b5cf6">${rec.note || '—'}</td>
            </tr>
          `)
      ).join('')}
    </tbody>
  </table>

  ${weekLoans.length > 0 ? `
  <div class="section-title">Préstamos de la Semana</div>
  <table>
    <thead>
      <tr>
        <th style="text-align:left">Empleado</th>
        <th style="text-align:left">Fecha</th>
        <th style="text-align:right">Monto</th>
        <th style="text-align:left">Nota</th>
      </tr>
    </thead>
    <tbody>
      ${weekLoans.map(l => {
        const emp = employees.find(e => e.id === l.employeeId)
        return `<tr>
          <td class="employee-name">${emp?.name || '—'}</td>
          <td style="font-size:11px;color:#64748b">${formatDate(l.date)}</td>
          <td style="text-align:right;font-weight:700;color:#dc2626">${formatCurrency(l.amount)}</td>
          <td class="desc-cell">${l.note || '—'}</td>
        </tr>`
      }).join('')}
      <tr style="background:#fef2f2">
        <td colspan="2" style="font-weight:700;text-align:right">TOTAL PRÉSTAMOS</td>
        <td style="text-align:right;font-weight:800;color:#dc2626">${formatCurrency(weekLoans.reduce((s, l) => s + l.amount, 0))}</td>
        <td></td>
      </tr>
    </tbody>
  </table>` : ''}

  <div class="footer">
    Generado el ${new Date().toLocaleString('es-MX')} · Control de Empleados v2.0
  </div>
</body>
</html>`

    const win = window.open('', '_blank')
    win.document.write(html)
    win.document.close()
    win.focus()
    setTimeout(() => { win.print(); setPrinting(null) }, 500)
  }

  const printAllLoans = () => {
    const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"/>
<title>Reporte de Préstamos</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Arial,sans-serif;color:#111;font-size:12px;padding:20px}
  h1{font-size:18px;font-weight:700;margin-bottom:4px}
  .subtitle{color:#666;font-size:12px;margin-bottom:16px}
  table{width:100%;border-collapse:collapse}
  th{background:#f1f5f9;padding:8px;font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;border-bottom:2px solid #e2e8f0}
  td{padding:9px 8px;border-bottom:1px solid #f1f5f9}
  tfoot td{font-weight:700;background:#fef2f2}
  .footer{margin-top:16px;font-size:10px;color:#94a3b8;padding-top:8px;border-top:1px solid #e2e8f0}
</style></head><body>
  <h1>💳 Reporte de Préstamos</h1>
  <div class="subtitle">
    Total: ${formatCurrency(loans.reduce((s, l) => s + l.amount, 0))} · ${loans.length} registros
  </div>
  <table>
    <thead>
      <tr><th>Empleado</th><th>Fecha</th><th style="text-align:right">Monto</th><th>Nota</th></tr>
    </thead>
    <tbody>
      ${[...loans].sort((a, b) => b.date.localeCompare(a.date)).map(l => {
        const emp = employees.find(e => e.id === l.employeeId)
        return `<tr>
          <td style="font-weight:600">${emp?.name || '—'}</td>
          <td style="color:#64748b">${formatDate(l.date)}</td>
          <td style="text-align:right;font-weight:700;color:#dc2626">${formatCurrency(l.amount)}</td>
          <td style="color:#64748b">${l.note || '—'}</td>
        </tr>`
      }).join('')}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="2" style="text-align:right">TOTAL</td>
        <td style="text-align:right;color:#dc2626">${formatCurrency(loans.reduce((s, l) => s + l.amount, 0))}</td>
        <td></td>
      </tr>
    </tfoot>
  </table>
  <div class="footer">Generado el ${new Date().toLocaleString('es-MX')} · Control de Empleados v2.0</div>
</body></html>`
    const win = window.open('', '_blank')
    win.document.write(html)
    win.document.close()
    setTimeout(() => win.print(), 400)
  }

  const printEmployeeReport = (emp) => {
    const empLoans   = loans.filter(l => l.employeeId === emp.id)
    const empRecords = attendance.filter(a => a.employeeId === emp.id)
    const totalLoans = empLoans.reduce((s, l) => s + l.amount, 0)

    const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"/>
<title>Reporte ${emp.name}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Arial,sans-serif;color:#111;font-size:12px;padding:20px}
  h1{font-size:18px;font-weight:700;margin-bottom:2px}
  .subtitle{color:#666;font-size:12px;margin-bottom:16px}
  .info-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;margin-bottom:16px;display:flex;gap:24px}
  .info-item{display:flex;flex-direction:column;gap:2px}
  .info-label{font-size:10px;color:#64748b;text-transform:uppercase}
  .info-value{font-size:16px;font-weight:700}
  table{width:100%;border-collapse:collapse;margin-bottom:16px}
  th{background:#f1f5f9;padding:8px;font-size:10px;font-weight:700;text-transform:uppercase;color:#475569;border-bottom:2px solid #e2e8f0}
  td{padding:8px;border-bottom:1px solid #f1f5f9}
  .section-title{font-size:13px;font-weight:700;margin:16px 0 8px;padding-bottom:4px;border-bottom:2px solid #e2e8f0}
  .footer{margin-top:16px;font-size:10px;color:#94a3b8;padding-top:8px;border-top:1px solid #e2e8f0}
</style></head><body>
  <h1>📋 Reporte de Empleado</h1>
  <div class="subtitle">${emp.name}</div>
  <div class="info-card">
    <div class="info-item">
      <span class="info-label">Sueldo semanal</span>
      <span class="info-value" style="color:#0d9488">${formatCurrency(emp.salary || 0)}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Registros totales</span>
      <span class="info-value">${empRecords.length}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Asistencias</span>
      <span class="info-value" style="color:#059669">${empRecords.filter(r => r.present).length}</span>
    </div>
    <div class="info-item">
      <span class="info-label">Total préstamos</span>
      <span class="info-value" style="color:#dc2626">${formatCurrency(totalLoans)}</span>
    </div>
  </div>

  <div class="section-title">Historial de Registros</div>
  <table>
    <thead><tr><th>Fecha</th><th style="text-align:center">Asist.</th><th>Descripción</th><th>Nota</th></tr></thead>
    <tbody>
      ${[...empRecords].sort((a, b) => b.date.localeCompare(a.date)).map(r => `
        <tr>
          <td style="color:#64748b">${formatDate(r.date)}</td>
          <td style="text-align:center;font-weight:700;color:${r.present ? '#059669' : '#dc2626'}">${r.present ? '✓' : '✗'}</td>
          <td>${r.description || '—'}</td>
          <td style="color:#7c3aed">${r.note || '—'}</td>
        </tr>`).join('')}
    </tbody>
  </table>

  ${empLoans.length > 0 ? `
  <div class="section-title">Préstamos</div>
  <table>
    <thead><tr><th>Fecha</th><th style="text-align:right">Monto</th><th>Nota</th></tr></thead>
    <tbody>
      ${empLoans.map(l => `
        <tr>
          <td style="color:#64748b">${formatDate(l.date)}</td>
          <td style="text-align:right;font-weight:700;color:#dc2626">${formatCurrency(l.amount)}</td>
          <td>${l.note || '—'}</td>
        </tr>`).join('')}
      <tr style="background:#fef2f2">
        <td style="font-weight:700;text-align:right">TOTAL</td>
        <td style="text-align:right;font-weight:800;color:#dc2626">${formatCurrency(totalLoans)}</td>
        <td></td>
      </tr>
    </tbody>
  </table>` : ''}

  <div class="footer">Generado el ${new Date().toLocaleString('es-MX')} · Control de Empleados v2.0</div>
</body></html>`
    const win = window.open('', '_blank')
    win.document.write(html)
    win.document.close()
    setTimeout(() => win.print(), 400)
  }

  return (
    <Layout title="Exportar PDF">
      {/* Weekly reports */}
      <div className="card card-glow mb16">
        <div className="card-title">📋 Reportes Semanales</div>
        <p style={{ fontSize: 13, color: 'var(--gray2)', marginBottom: 16, lineHeight: 1.6 }}>
          Incluye tabla de asistencia, detalle de actividades registradas por empleado, préstamos y resumen financiero.
        </p>
        {sortedWeeks.length === 0 ? (
          <p style={{ color: 'var(--gray)', fontSize: 13 }}>Sin semanas registradas</p>
        ) : sortedWeeks.map(week => (
          <div
            key={week.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              background: 'rgba(255,255,255,.03)',
              border: '1px solid rgba(255,255,255,.07)',
              borderRadius: 'var(--rs)',
              marginBottom: 8,
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div className="fr gap8">
              <span className={`badge ${week.status === 'paid' ? 'badge-paid' : 'badge-open'}`}>
                {week.status === 'paid' ? '✓' : '○'}
              </span>
              <span style={{ fontFamily: 'var(--fm)', fontSize: 12 }}>
                {formatShortDate(week.startDate)} — {formatShortDate(week.endDate)}
              </span>
              {week.status === 'paid' && (
                <span style={{ fontSize: 12, color: 'var(--teal)', fontWeight: 700 }}>
                  {formatCurrency(week.totalPaid)}
                </span>
              )}
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => printWeek(week)}
              disabled={printing === week.id}
              style={{ flexShrink: 0 }}
            >
              {printing === week.id ? '⏳ Generando...' : '🖨 Imprimir PDF'}
            </button>
          </div>
        ))}
      </div>

      {/* Per-employee reports */}
      <div className="card mb16">
        <div className="card-title">👤 Reporte por Empleado</div>
        <p style={{ fontSize: 13, color: 'var(--gray2)', marginBottom: 14, lineHeight: 1.6 }}>
          Historial completo de registros y préstamos de cada empleado.
        </p>
        {employees.filter(e => e.active && e.role === 'employee').map(emp => (
          <div
            key={emp.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '11px 14px',
              background: 'rgba(255,255,255,.025)',
              border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 'var(--rs)',
              marginBottom: 8,
              gap: 12,
            }}
          >
            <div className="fr">
              <div className="av av-sm" style={{ background: getAvatarColor(emp.name), color: '#fff' }}>
                {getInitials(emp.name)}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{emp.name}</div>
                <div style={{ fontSize: 11, color: 'var(--gray2)' }}>
                  {attendance.filter(a => a.employeeId === emp.id).length} registros ·{' '}
                  {loans.filter(l => l.employeeId === emp.id).length} préstamos
                </div>
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => printEmployeeReport(emp)}
            >
              🖨 PDF
            </button>
          </div>
        ))}
      </div>

      {/* Loans report */}
      <div className="card mb16">
        <div className="card-title">💳 Reporte de Préstamos</div>
        <div className="fb">
          <div>
            <span style={{ fontSize: 13, color: 'var(--gray2)' }}>
              {loans.length} préstamos · Total: {' '}
              <strong style={{ color: 'var(--coral)' }}>
                {formatCurrency(loans.reduce((s, l) => s + l.amount, 0))}
              </strong>
            </span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={printAllLoans}>
            🖨 Imprimir PDF
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="card">
        <div className="card-title">📊 Estado del Sistema</div>
        <div className="g4" style={{ textAlign: 'center' }}>
          {[
            ['👥', employees.filter(e => e.active).length, 'Empleados'],
            ['📅', weeks.length,      'Semanas'],
            ['📝', attendance.length, 'Registros'],
            ['💳', loans.length,      'Préstamos'],
          ].map(([icon, val, label]) => (
            <div key={label} style={{ padding: '12px 4px' }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
              <div style={{ fontFamily: 'var(--ft)', fontWeight: 800, fontSize: 22 }}>{val}</div>
              <div style={{ fontSize: 11, color: 'var(--gray2)' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
