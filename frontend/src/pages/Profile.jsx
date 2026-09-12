import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { getCurrentUserToken } from '../services/auth'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

function Profile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [consentLoading, setConsentLoading] = useState(true)
  const [consentError, setConsentError] = useState('')
  const [consentSuccess, setConsentSuccess] = useState('')
  const [aiSupportConsent, setAiSupportConsent] = useState(false)
  const [privacyConsent, setPrivacyConsent] = useState(false)
  const [savingConsent, setSavingConsent] = useState(false)

  useEffect(() => {
    loadProfile()
    loadConsent()
  }, [])

  async function getToken() {
    try {
      const token = await getCurrentUserToken()

      if (!token) {
        throw new Error('User is not authenticated.')
      }

      return token
    } catch (authError) {
      navigate('/login')
      return null
    }
  }

  async function loadProfile() {
    try {
      setLoading(true)
      setError('')

      const token = await getToken()

      if (!token) {
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/users/profile`,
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

  async function loadConsent() {
    try {
      setConsentLoading(true)
      setConsentError('')
      setConsentSuccess('')

      const token = await getToken()

      if (!token) {
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/consent/`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error(
          `Failed to load consent settings: ${response.status}`
        )
      }

      const data = await response.json()
      setAiSupportConsent(Boolean(data.aiSupportConsent))
      setPrivacyConsent(Boolean(data.privacyConsent))
    } catch (requestError) {
      console.error('Consent loading error:', requestError)
      setConsentError(
        requestError.message || 'Unable to load consent settings.'
      )
    } finally {
      setConsentLoading(false)
    }
  }

  async function handleSaveConsent(event) {
    event.preventDefault()

    try {
      setSavingConsent(true)
      setConsentError('')
      setConsentSuccess('')

      const token = await getToken()

      if (!token) {
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/consent/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            aiSupportConsent,
            privacyConsent,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(
          `Failed to save consent settings: ${response.status}`
        )
      }

      const data = await response.json()
      setAiSupportConsent(Boolean(data.aiSupportConsent))
      setPrivacyConsent(Boolean(data.privacyConsent))
      setConsentSuccess('Consent settings saved successfully.')
    } catch (requestError) {
      console.error('Consent save error:', requestError)
      setConsentError(
        requestError.message || 'Unable to save consent settings.'
      )
    } finally {
      setSavingConsent(false)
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

        <div
          className="recommendation-card"
          style={{
            display: 'block',
            maxWidth: '560px',
            margin: '24px auto 0',
          }}
        >
          <div className="recommendation-body">
            <div className="recommendation-top">
              <span className="recommendation-type personalized">
                Privacy & Consent
              </span>
            </div>

            {consentLoading && (
              <div className="recommendations-state" style={{ marginTop: '16px' }}>
                Loading consent settings...
              </div>
            )}

            {!consentLoading && consentError && (
              <div className="recommendations-state error" style={{ marginTop: '16px' }}>
                {consentError}
              </div>
            )}

            {!consentLoading && !consentError && (
              <form onSubmit={handleSaveConsent} style={{ marginTop: '18px', display: 'grid', gap: '18px' }}>
                <div style={{ display: 'grid', gap: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', color: '#172033', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={aiSupportConsent}
                      onChange={(event) => setAiSupportConsent(event.target.checked)}
                    />
                    <span>
                      <span style={{ display: 'block', marginBottom: '4px' }}>AI Support Consent</span>
                      <small style={{ color: '#475569', fontWeight: 400, lineHeight: 1.5 }}>
                        This allows MindMate&apos;s AI support feature to process messages for providing responses.
                      </small>
                    </span>
                  </label>
                </div>

                <div style={{ display: 'grid', gap: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', color: '#172033', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={privacyConsent}
                      onChange={(event) => setPrivacyConsent(event.target.checked)}
                    />
                    <span>
                      <span style={{ display: 'block', marginBottom: '4px' }}>Privacy Consent</span>
                      <small style={{ color: '#475569', fontWeight: 400, lineHeight: 1.5 }}>
                        I agree to the application&apos;s privacy practices.
                      </small>
                    </span>
                  </label>
                </div>

                {consentSuccess && (
                  <div className="recommendations-state" style={{ margin: 0, background: '#ecfdf5', color: '#166534', borderColor: '#a7f3d0' }}>
                    {consentSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  className="recommendations-action-button"
                  disabled={savingConsent}
                  style={{ width: '100%' }}
                >
                  {savingConsent ? 'Saving...' : 'Save Consent Settings'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Profile
