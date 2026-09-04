import { useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../services/firebase'

function Dashboard() {
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await signOut(auth)
      navigate('/login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <main className="page-shell">
      <section className="dashboard-card">
        <div className="login-brand-block">
          <p className="login-brand">MindMate</p>
          <p className="login-tagline">
            Listen • Understand • Support • Empower
          </p>
        </div>

        <div className="login-header">
          <h1>Welcome to MindMate</h1>
          <p className="login-message">
            Your student mental wellness support space.
          </p>
        </div>

        <div className="dashboard-grid">
          <button type="button" onClick={() => navigate('/chat')}>
            AI Chat
          </button>

          <button
            type="button"
            onClick={() => navigate('/recommendations')}
          >
            Recommendations
          </button>

          <button type="button" onClick={() => navigate('/resources')}>
            Resources
          </button>

          <button type="button" onClick={() => navigate('/profile')}>
            Profile & Privacy
          </button>
        </div>

        <button
          type="button"
          className="secondary-link"
          onClick={handleLogout}
        >
          Logout
        </button>
      </section>
    </main>
  )
}

export default Dashboard