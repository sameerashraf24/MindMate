import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Register() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (
    <main className="page-shell login-page-shell">
      <section className="login-card register-card" aria-labelledby="register-title">
        <div className="login-brand-block">
          <p className="login-brand">MindMate</p>
          <p className="login-tagline">Listen • Understand • Support • Empower</p>
        </div>

        <div className="login-header">
          <h1 id="register-title">Create Your Account</h1>
          <p className="login-message">Create your account to get started with MindMate.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              autoComplete="name"
              required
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
            />
          </div>

          <div className="input-group">
            <div className="label-row">
              <label htmlFor="register-password">Password</label>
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
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              autoComplete="new-password"
              required
            />
          </div>

          <div className="input-group">
            <div className="label-row">
              <label htmlFor="confirm-password">Confirm Password</label>
              <button
                type="button"
                className="password-toggle"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
            />
          </div>

          <button type="submit" className="primary-button login-button">
            Create Account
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

        <button type="button" className="secondary-link" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </section>
    </main>
  )
}

export default Register
