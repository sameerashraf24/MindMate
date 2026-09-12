import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { getCurrentUserToken } from '../services/auth'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

function Recommendations() {
  const navigate = useNavigate()

  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadRecommendations()
  }, [])

  async function loadRecommendations() {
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
        `${API_BASE_URL}/recommendations/`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error(
          `Failed to load recommendations: ${response.status}`
        )
      }

      const data = await response.json()

      setRecommendations(data.recommendations || [])
    } catch (requestError) {
      console.error(
        'Recommendations loading error:',
        requestError
      )

      setError(
        requestError.message ||
          'Unable to load recommendations.'
      )
    } finally {
      setLoading(false)
    }
  }

  function getRecommendationDestination(recommendation) {
    const text = [
      recommendation?.type,
      recommendation?.title,
      recommendation?.description,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    if (
      text.includes('study') ||
      text.includes('anxiety') ||
      text.includes('wellness') ||
      text.includes('stress') ||
      text.includes('social') ||
      text.includes('support') ||
      text.includes('crisis') ||
      recommendation?.type === 'crisis'
    ) {
      return '/resources'
    }

    return '/chat'
  }

  return (
    <main className="recommendations-page">

      <header className="recommendations-header">

        <div className="recommendations-brand">
          <div className="recommendations-logo">
            ✨
          </div>

          <div>
            <h1>MindMate</h1>
            <p>Personalized Student Wellness</p>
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
            PERSONALIZED SUPPORT
          </span>

          <h2>
            Recommendations for you ✨
          </h2>

          <p>
            Small steps and helpful suggestions based on
            your conversations and preferences.
          </p>

        </div>

        {loading && (
          <div className="recommendations-state">
            Loading your recommendations...
          </div>
        )}

        {!loading && error && (
          <div className="recommendations-state error">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          recommendations.length === 0 && (
            <div className="recommendations-state">
              No recommendations available right now.
            </div>
          )}

        {!loading &&
          !error &&
          recommendations.length > 0 && (
            <div className="recommendations-grid">

              {recommendations.map(
                (recommendation, index) => (
                  <article
                    key={`${recommendation.title}-${index}`}
                    className="recommendation-card"
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate(
                        getRecommendationDestination(recommendation)
                      )
                    }
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        navigate(
                          getRecommendationDestination(recommendation)
                        )
                      }
                    }}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.transform =
                        'translateY(-2px)'
                      event.currentTarget.style.boxShadow =
                        '0 12px 24px rgba(15, 23, 42, 0.12)'
                      event.currentTarget.style.cursor = 'pointer'
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.transform = 'none'
                      event.currentTarget.style.boxShadow = 'none'
                      event.currentTarget.style.cursor = 'default'
                    }}
                    style={{
                      cursor: 'pointer',
                      transition:
                        'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                  >

                    <div className="recommendation-icon">
                      {recommendation.type === 'study'
                        ? '📚'
                        : recommendation.type ===
                            'personalized'
                          ? '✨'
                          : '🌿'}
                    </div>

                    <div className="recommendation-body">

                      <div className="recommendation-top">
                        <span
                          className={`recommendation-type ${recommendation.type}`}
                        >
                          {recommendation.type}
                        </span>
                      </div>

                      <h3>
                        {recommendation.title}
                      </h3>

                      <p>
                        {recommendation.description}
                      </p>

                    </div>

                    <span className="recommendation-arrow">
                      →
                    </span>

                  </article>
                )
              )}

            </div>
          )}

      </section>

    </main>
  )
}

export default Recommendations