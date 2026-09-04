import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginUser } from '../services/auth'

function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (loading) return

    setError('')
    setLoading(true)

    try {
      await loginUser(email, password)
      navigate('/dashboard')
    } catch (err) {
      const code = err?.code || ''
      let message = 'Login failed. Please try again.'

      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/user-not-found' ||
        code === 'auth/wrong-password'
      ) {
        message = 'Invalid email or password. Please try again.'
      } else if (code === 'auth/invalid-email') {
        message = 'Please enter a valid email address.'
      } else if (code === 'auth/too-many-requests') {
        message = 'Too many login attempts. Please try again later.'
      } else if (code === 'auth/network-request-failed') {
        message = 'Network error. Check your connection and try again.'
      }

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-shell login-page-shell">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand-block">
          <p className="login-brand">MindMate</p>
          <p className="login-tagline">
            Listen • Understand • Support • Empower
          </p>
        </div>

        <div className="login-header">
          <h1 id="login-title">Welcome Back</h1>
          <p className="login-message">
            Sign in to continue to your MindMate support space.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && (
            <p
              className="form-message"
              role="alert"
              style={{ color: '#b00020' }}
            >
              {error}
            </p>
          )}

          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email address"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <div className="label-row">
              <label htmlFor="password">Password</label>

              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-row">
            <button
              type="button"
              className="text-link"
              onClick={() => setError('Password reset will be added next.')}
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="primary-button login-button"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="signup-prompt">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            className="text-link inline-text-button"
            onClick={() => navigate('/register')}
          >
            Create an account
          </button>
        </p>

        <button
          type="button"
          className="secondary-link"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </section>
    </main>
  )
}

export default Login