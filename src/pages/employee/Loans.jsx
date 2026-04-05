import Layout from '../../components/Layout'
import { useApp } from '../../context/AppContext'
import { formatCurrency, formatDate, getInitials, getAvatarColor } from '../../utils/helpers'

export default function EmployeeLoans() {
  const { currentUser, getEmployeeLoans } = useApp()
  const loans = getEmployeeLoans(currentUser.id)
  const total = loans.reduce((s, l) => s + l.amount, 0)

  return (
    <Layout title="Mis Préstamos">
      {/* Header card */}
      <div className="card card-glow mb-16" style={{ background: 'rgba(255,107,74,0.07)', borderColor: 'rgba(255,107,74,0.2)' }}>
        <div className="flex-row">
          <div
            className="avatar avatar-lg"
            style={{ background: getAvatarColor(currentUser.name), color: 'white' }}
          >
            {getInitials(currentUser.name)}
          </div>
          <div>
            <div style={{ fontSize: 14, color: 'var(--gray-light)' }}>Total en préstamos</div>
            <div style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: 28, color: 'var(--coral)' }}>
              {formatCurrency(total)}
            </div>
            <div style={{ fontSize: 12, color: 'var(--gray-light)', marginTop: 2 }}>
              {loans.length} préstamo{loans.length !== 1 ? 's' : ''} registrado{loans.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </div>

      {loans.length === 0 ? (
        <div className="empty-state card">
          <span className="icon">✅</span>
          <p>Sin préstamos registrados</p>
          <small>Aquí aparecerán los préstamos asignados por el administrador</small>
        </div>
      ) : (
        <div>
          {loans.map(loan => (
            <div key={loan.id} className="loan-card">
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--gray-light)' }}>
                  {formatDate(loan.date)}
                </div>
                {loan.note && (
                  <div style={{ fontSize: 14, marginTop: 4, color: 'var(--beige)' }}>
                    {loan.note}
                  </div>
                )}
              </div>
              <span className="loan-amount">{formatCurrency(loan.amount)}</span>
            </div>
          ))}

          <div className="card mt-16" style={{ background: 'rgba(255,107,74,0.06)' }}>
            <div className="summary-row">
              <span>Total préstamos</span>
              <span style={{ fontWeight: 800, color: 'var(--coral)', fontFamily: 'var(--font-mono)' }}>
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          <div style={{ marginTop: 12, fontSize: 12, color: 'var(--gray-light)', textAlign: 'center', lineHeight: 1.6 }}>
            Para cualquier consulta sobre tus préstamos, contacta al administrador.
          </div>
        </div>
      )}
    </Layout>
  )
}
