import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registerUser } from '../services/auth'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

function Register() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (loading) return

    setError('')
    setSuccess('')

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please confirm your password.')
      return
    }

    setLoading(true)

    try {
      // Create Firebase Authentication account
      const userCredential = await registerUser(email, password)
      const user = userCredential.user

      // Get Firebase ID token
      const idToken = await user.getIdToken()

      // Send profile information to FastAPI backend
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          fullName,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save user profile.')
      }

      setSuccess('Account created successfully. Redirecting to login...')

      setTimeout(() => {
        navigate('/login')
      }, 1200)
    } catch (err) {
      console.error('Registration error:', err)

      const code = err?.code || ''

      let message = 'Registration failed. Please try again.'

      if (code === 'auth/email-already-in-use') {
        message =
          'An account with this email already exists. Try logging in.'
      } else if (code === 'auth/invalid-email') {
        message = 'Please enter a valid email address.'
      } else if (code === 'auth/weak-password') {
        message = 'Password is too weak. Use at least 6 characters.'
      } else if (code === 'auth/network-request-failed') {
        message = 'Network error. Check your connection and try again.'
      } else if (err?.message === 'Failed to save user profile.') {
        message = 'Account created, but profile could not be saved. Please try again.'
      }

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-shell login-page-shell">
      <section
        className="login-card register-card"
        aria-labelledby="register-title"
      >
        <div className="login-brand-block">
          <p className="login-brand">MindMate</p>
          <p className="login-tagline">
            Listen • Understand • Support • Empower
          </p>
        </div>

        <div className="login-header">
          <h1 id="register-title">Create Your Account</h1>
          <p className="login-message">
            Create your account to get started with MindMate.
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

          {success && (
            <p
              className="form-message"
              role="status"
              style={{ color: '#0b7a3d' }}
            >
              {success}
            </p>
          )}

          <div className="input-group">
            <label htmlFor="fullName">Full Name</label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="register-email">Email Address</label>

            <input
              id="register-email"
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
              <label htmlFor="register-password">Password</label>

              <button
                type="button"
                className="password-toggle"
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="input-group">
            <div className="label-row">
              <label htmlFor="confirm-password">
                Confirm Password
              </label>

              <button
                type="button"
                className="password-toggle"
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                onClick={() =>
                  setShowConfirmPassword((prev) => !prev)
                }
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <input
              id="confirm-password"
              name="confirmPassword"
              type={
                showConfirmPassword ? 'text' : 'password'
              }
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
            />
          </div>

          <button
            type="submit"
            className="primary-button login-button"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="signup-prompt">
          Already have an account?{' '}

          <button
            type="button"
            className="text-link inline-text-button"
            onClick={() => navigate('/login')}
          >
            Login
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

export default Register