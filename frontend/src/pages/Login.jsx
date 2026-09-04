import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (
    <main className="page-shell login-page-shell">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand-block">
          <p className="login-brand">MindMate</p>
          <p className="login-tagline">Listen • Understand • Support • Empower</p>
        </div>

        <div className="login-header">
          <h1 id="login-title">Welcome Back</h1>
          <p className="login-message">
            Sign in to continue to your MindMate support space.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email address"
              autoComplete="email"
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
            />
          </div>

          <div className="form-row">
            <a href="#" className="text-link" onClick={(event) => event.preventDefault()}>
              Forgot password?
            </a>
          </div>

          <button type="submit" className="primary-button login-button">
            Login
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

        <button type="button" className="secondary-link" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </section>
    </main>
  )
}

export default Login
