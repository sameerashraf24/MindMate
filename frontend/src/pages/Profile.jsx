import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { getCurrentUserToken } from '../services/auth'

function Profile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    try {
      setLoading(true)
      setError('')

      let token

      try {
        token = await getCurrentUserToken()
      } catch (authError) {
        navigate('/login')
        return
      }

      if (!token) {
        throw new Error('User is not authenticated.')
      }

      const response = await fetch(
        'http://127.0.0.1:8000/users/profile',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error(
          `Failed to load profile: ${response.status}`
        )
      }

      const data = await response.json()
      setProfile(data)
    } catch (requestError) {
      console.error('Profile loading error:', requestError)
      setError(
        requestError.message || 'Unable to load your profile.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="recommendations-page">
      <header className="recommendations-header">
        <div className="recommendations-brand">
          <div className="recommendations-logo">👤</div>

          <div>
            <h1>MindMate</h1>
            <p>Profile & Account</p>
          </div>
        </div>

        <button
          type="button"
          className="recommendations-dashboard-button"
          onClick={() => navigate('/dashboard')}
        >
          ← Dashboard
        </button>
      </header>

      <section className="recommendations-content">
        <div className="recommendations-heading">
          <span className="recommendations-label">
            ACCOUNT
          </span>

          <h2>Profile</h2>

          <p>
            View your saved MindMate profile information.
          </p>
        </div>

        {loading && (
          <div className="recommendations-state">
            Loading your profile...
          </div>
        )}

        {!loading && error && (
          <div className="recommendations-state error">
            {error}
          </div>
        )}

        {!loading && !error && profile && (
          <div
            className="recommendation-card"
            style={{
              display: 'block',
              maxWidth: '560px',
              margin: '0 auto',
            }}
          >
            <div className="recommendation-body">
              <div className="recommendation-top">
                <span className="recommendation-type personalized">
                  Profile
                </span>
              </div>

              <div style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748b', marginBottom: '6px' }}>
                    Full Name
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#172033' }}>
                    {profile.fullName || 'Not available'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748b', marginBottom: '6px' }}>
                    Email
                  </div>
                  <div style={{ fontSize: '1rem', color: '#334155' }}>
                    {profile.email || 'Not available'}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748b', marginBottom: '6px' }}>
                    User ID
                  </div>
                  <div style={{ fontSize: '0.92rem', color: '#334155', wordBreak: 'break-word' }}>
                    {profile.userId || 'Not available'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

export default Profile
