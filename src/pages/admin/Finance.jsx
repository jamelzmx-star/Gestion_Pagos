import { useMemo } from 'react'
import Layout from '../../components/Layout'
import { useApp } from '../../context/AppContext'
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { formatCurrency, formatShortDate, getMonthName } from '../../utils/helpers'

const TOOLTIP_STYLE = {
  background: '#232f42',
  border: '1px solid rgba(45,155,155,0.3)',
  borderRadius: 8,
  color: 'white',
  fontSize: 13,
}

export default function Finance() {
  const { weeks, loans, getActiveEmployees } = useApp()

  const paidWeeks = weeks.filter(w => w.status === 'paid').sort((a, b) => a.startDate.localeCompare(b.startDate))

  // Weekly chart data (last 12 paid weeks)
  const weeklyData = useMemo(() => {
    return paidWeeks.slice(-12).map(w => ({
      label: formatShortDate(w.startDate),
      total: w.totalPaid,
      semana: formatShortDate(w.startDate) + ' – ' + formatShortDate(w.endDate),
    }))
  }, [paidWeeks])

  // Monthly aggregation
  const monthlyData = useMemo(() => {
    const map = {}
    paidWeeks.forEach(w => {
      const d = new Date(w.startDate + 'T00:00:00')
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const label = `${getMonthName(d.getMonth())} ${d.getFullYear()}`
      if (!map[key]) map[key] = { label, total: 0 }
      map[key].total += w.totalPaid
    })
    return Object.values(map).slice(-6)
  }, [paidWeeks])

  // Summary totals
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()

  const yearTotal = paidWeeks
    .filter(w => new Date(w.startDate + 'T00:00:00').getFullYear() === currentYear)
    .reduce((s, w) => s + w.totalPaid, 0)

  const monthTotal = paidWeeks
    .filter(w => {
      const d = new Date(w.startDate + 'T00:00:00')
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth
    })
    .reduce((s, w) => s + w.totalPaid, 0)

  const lastWeekTotal = paidWeeks.length > 0 ? paidWeeks[paidWeeks.length - 1].totalPaid : 0

  const totalLoans = loans.reduce((s, l) => s + l.amount, 0)

  const employees = getActiveEmployees()
  const weeklySalaryTotal = employees.reduce((s, e) => s + (e.salary || 0), 0)

  return (
    <Layout title="Finanzas">
      {/* KPI Cards */}
      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="card card-glow">
          <div className="card-title">Última semana pagada</div>
          <div className="stat-value text-turquoise" style={{ fontSize: 22 }}>
            {formatCurrency(lastWeekTotal)}
          </div>
          <div className="stat-sub">
            {paidWeeks.length > 0 ? formatShortDate(paidWeeks[paidWeeks.length - 1].startDate) : 'Sin datos'}
          </div>
        </div>
        <div className="card">
          <div className="card-title">Este mes</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{formatCurrency(monthTotal)}</div>
          <div className="stat-sub">{getMonthName(currentMonth)} {currentYear}</div>
        </div>
        <div className="card">
          <div className="card-title">Este año</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{formatCurrency(yearTotal)}</div>
          <div className="stat-sub">{currentYear}</div>
        </div>
        <div className="card">
          <div className="card-title">Total préstamos</div>
          <div className="stat-value text-coral" style={{ fontSize: 22 }}>{formatCurrency(totalLoans)}</div>
          <div className="stat-sub">{loans.length} transacciones</div>
        </div>
      </div>

      {/* Nómina proyectada */}
      <div className="card mb-16" style={{ background: 'rgba(45,155,155,0.06)', borderColor: 'rgba(45,155,155,0.25)' }}>
        <div className="card-title">Proyección de Nómina</div>
        <div className="flex-row flex-wrap" style={{ gap: 28 }}>
          {[
            { label: 'Semanal', value: weeklySalaryTotal, color: 'var(--turquoise)' },
            { label: 'Mensual (×4)', value: weeklySalaryTotal * 4, color: 'var(--beige)' },
            { label: 'Anual (×52)', value: weeklySalaryTotal * 52, color: 'var(--coral)' },
          ].map(item => (
            <div key={item.label}>
              <div style={{ fontSize: 12, color: 'var(--gray-light)' }}>{item.label}</div>
              <div style={{ fontWeight: 800, fontSize: 20, color: item.color, fontFamily: 'var(--font-title)' }}>
                {formatCurrency(item.value)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly line chart */}
      <div className="card mb-16">
        <div className="card-title">Gasto Semanal (últimas semanas pagadas)</div>
        {weeklyData.length < 2 ? (
          <div className="empty-state" style={{ padding: '32px 0' }}>
            <span className="icon">📈</span>
            <p>Se necesitan al menos 2 semanas cerradas para mostrar la gráfica</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weeklyData} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#8896ab', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#8896ab', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `$${(v/1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={v => [formatCurrency(v), 'Total Pagado']}
                labelFormatter={l => `Semana: ${l}`}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#2D9B9B"
                strokeWidth={2.5}
                dot={{ fill: '#2D9B9B', r: 4 }}
                activeDot={{ r: 6, fill: '#FF6B4A' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Monthly bar chart */}
      <div className="card mb-16">
        <div className="card-title">Gasto Mensual (últimos 6 meses)</div>
        {monthlyData.length < 1 ? (
          <div className="empty-state" style={{ padding: '32px 0' }}>
            <span className="icon">📊</span>
            <p>Sin datos suficientes aún</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#8896ab', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#8896ab', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `$${(v/1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                formatter={v => [formatCurrency(v), 'Total Pagado']}
              />
              <Bar dataKey="total" fill="#FF6B4A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Weeks history table */}
      <div className="card">
        <div className="card-title">Historial de Semanas</div>
        {weeks.length === 0 ? (
          <p style={{ color: 'var(--gray-light)', fontSize: 13, padding: '12px 0' }}>Sin semanas registradas</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Semana</th>
                  <th>Estado</th>
                  <th>Total Pagado</th>
                  <th className="hide-mobile">Fecha de Pago</th>
                </tr>
              </thead>
              <tbody>
                {[...weeks].sort((a, b) => b.startDate.localeCompare(a.startDate)).map(w => (
                  <tr key={w.id}>
                    <td className="text-mono" style={{ fontSize: 12 }}>
                      {formatShortDate(w.startDate)} – {formatShortDate(w.endDate)}
                    </td>
                    <td>
                      <span className={`badge ${w.status === 'paid' ? 'badge-paid' : 'badge-open'}`}>
                        {w.status === 'paid' ? '✓ Pagada' : '○ Abierta'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: w.status === 'paid' ? 'var(--turquoise)' : 'var(--gray-light)' }}>
                      {w.status === 'paid' ? formatCurrency(w.totalPaid) : '—'}
                    </td>
                    <td className="hide-mobile" style={{ fontSize: 12, color: 'var(--gray-light)' }}>
                      {w.paidAt ? new Date(w.paidAt).toLocaleDateString('es-MX') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}
