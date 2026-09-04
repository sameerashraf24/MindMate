import { Link } from 'react-router-dom'

function Login() {
  return (
    <main className="page-shell login-page-shell">
      <section className="login-card" aria-labelledby="login-title">
        <p className="eyebrow">MindMate</p>
        <h1 id="login-title">Login</h1>
        <p className="login-message">
          Login functionality will be added in the next step.
        </p>

        <Link to="/" className="secondary-link">
          Back to Home
        </Link>
      </section>
    </main>
  )
}

export default Login
