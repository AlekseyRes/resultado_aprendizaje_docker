import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'

const EMPTY = {
  username: '',
  email: '',
  password: '',
  password_confirm: '',
}

export function RegisterPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const data = await api.register(form)
      signIn(data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page narrow">
      <section className="panel">
        <p className="eyebrow">Join the hub</p>
        <h1>Create your account</h1>
        <p className="muted">Passwords need 8+ characters, upper and lower case, a digit and a symbol.</p>
        <form onSubmit={handleSubmit} className="form">
          <label>Username
            <input autoComplete="username" value={form.username} onChange={update('username')} required />
          </label>
          <label>Email
            <input type="email" autoComplete="email" value={form.email} onChange={update('email')} required />
          </label>
          <label>Password
            <input type="password" autoComplete="new-password" value={form.password} onChange={update('password')} required />
          </label>
          <label>Confirm password
            <input type="password" autoComplete="new-password" value={form.password_confirm} onChange={update('password_confirm')} required />
          </label>
          {error && <p className="alert">{error}</p>}
          <button type="submit" className="button" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  )
}
