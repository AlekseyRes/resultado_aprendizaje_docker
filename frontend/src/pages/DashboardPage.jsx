import { useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export function DashboardPage() {
  const { user, token, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <main className="page narrow">
      <section className="panel">
        <p className="eyebrow">Authenticated area</p>
        <h1>Dashboard</h1>
        <p className="muted">This data comes from the protected /api/v1/auth/me/ endpoint.</p>
        <dl className="summary">
          <div><dt>Username</dt><dd>{user?.username}</dd></div>
          <div><dt>Email</dt><dd>{user?.email}</dd></div>
          <div><dt>User ID</dt><dd>{user?.id}</dd></div>
          <div><dt>Token</dt><dd className="mono">{token?.slice(0, 18)}…</dd></div>
        </dl>
        <p className="success">Session active. The token is stored in localStorage.</p>
        <button
          type="button"
          className="button ghost"
          onClick={() => {
            signOut()
            navigate('/')
          }}
        >
          Log out
        </button>
      </section>
    </main>
  )
}
