import { signOut } from 'firebase/auth'
import { useNavigate } from 'react-router-dom'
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
          <h1>Welcome to MindMate 👋</h1>
          <p className="login-message">
            Your student mental wellness support space.
          </p>
        </div>

        <div className="dashboard-grid">

          <button
            type="button"
            className="dashboard-option"
            onClick={() => navigate('/chat')}
          >
            <span className="dashboard-option-icon">💬</span>

            <span className="dashboard-option-content">
              <strong>AI Chat</strong>
              <small>
                Talk with your AI wellness companion
              </small>
            </span>

            <span className="dashboard-option-arrow">→</span>
          </button>

          <button
            type="button"
            className="dashboard-option"
            onClick={() => navigate('/recommendations')}
          >
            <span className="dashboard-option-icon">✨</span>

            <span className="dashboard-option-content">
              <strong>Recommendations</strong>
              <small>
                Get personalized suggestions for you
              </small>
            </span>

            <span className="dashboard-option-arrow">→</span>
          </button>

          <button
            type="button"
            className="dashboard-option"
            onClick={() => navigate('/resources')}
          >
            <span className="dashboard-option-icon">📚</span>

            <span className="dashboard-option-content">
              <strong>Resources</strong>
              <small>
                Explore helpful student wellness resources
              </small>
            </span>

            <span className="dashboard-option-arrow">→</span>
          </button>

          <button
            type="button"
            className="dashboard-option"
            onClick={() => navigate('/profile')}
          >
            <span className="dashboard-option-icon">👤</span>

            <span className="dashboard-option-content">
              <strong>Profile & Privacy</strong>
              <small>
                Manage your profile and privacy settings
              </small>
            </span>

            <span className="dashboard-option-arrow">→</span>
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