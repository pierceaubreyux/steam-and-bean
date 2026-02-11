import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, checkAdmin } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const cred = await login(email, password)
      const adminStatus = await checkAdmin(cred.user.uid)
      if (!adminStatus) {
        setError('This account does not have admin access.')
        setLoading(false)
        return
      }
      navigate('/admin/dashboard')
    } catch (err) {
      setError(
        err.code === 'auth/invalid-credential'
          ? 'Invalid email or password'
          : 'Failed to sign in. Please try again.'
      )
    }
    setLoading(false)
  }

  return (
    <div className="auth-page admin-auth">
      <Link to="/" className="back-link">&larr; Back</Link>
      <div className="auth-card">
        <div className="admin-badge">Staff</div>
        <h2>Staff Login</h2>
        <p className="auth-subtitle">Access the loyalty scanner</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Staff Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="staff@steamandbean.com"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Your password"
              required
            />
          </div>
          <button type="submit" className="btn btn-admin btn-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Staff Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
