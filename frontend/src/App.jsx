import { Route, Routes, useNavigate } from 'react-router-dom'
import Chat from './pages/Chat'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Preferences from './pages/Preferences'
import Profile from './pages/Profile'
import Recommendations from './pages/Recommendations'
import Register from './pages/Register'
import Resources from './pages/Resources'

function LandingPage() {
  const navigate = useNavigate()

  return (
    <>
      <header className="topbar">
        <div className="brand" aria-label="MindMate home">
          MindMate
        </div>
      </header>

      <main className="page-shell">
        <section className="hero-card" aria-labelledby="mindmate-title">
          <p className="eyebrow">Student Mental Wellness Support</p>

          <h1 id="mindmate-title">MindMate</h1>

          <p className="tagline">
            Listen • Understand • Support • Empower
          </p>

          <p className="description">
            MindMate provides a supportive digital space for students to access
            wellness guidance, emotional support, and a calmer way to reflect on
            daily challenges.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={() => navigate('/login')}
          >
            Get Started
          </button>

          <p className="supporting-note">
            A supportive space for students — not a replacement for
            professional care.
          </p>
        </section>
      </main>
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/chat" element={<Chat />} />

      <Route path="/preferences" element={<Preferences />} />

      <Route
        path="/resources"
        element={<Resources />}
      />

      <Route
        path="/recommendations"
        element={<Recommendations />}
      />

      <Route path="/profile" element={<Profile />} />
    </Routes>
  )
}

export default App