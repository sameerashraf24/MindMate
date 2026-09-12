import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { getCurrentUserToken } from '../services/auth'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

const FILTERS = [
  'All',
  'Study & Academic Stress',
  'Anxiety & Relaxation',
  'Sleep',
  'Emotional Support',
  'Crisis Support',
]

function Resources() {
  const navigate = useNavigate()

  const [resources, setResources] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadResources = async () => {
      try {
        setLoading(true)
        setError('')

        let token

        try {
          token = await getCurrentUserToken()
        } catch (authError) {
          setError('Authentication required. Please log in again.')
          return
        }

        if (!token) {
          throw new Error('User is not authenticated.')
        }

        const response = await fetch(
          `${API_BASE_URL}/resources/`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error(
            `Failed to load resources: ${response.status}`
          )
        }

        const data = await response.json()
        setResources(data.resources || [])
      } catch (requestError) {
        console.error('Resources loading error:', requestError)
        setError(
          requestError.message ||
            'Unable to load resources right now.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadResources()
  }, [])

  const filteredResources =
    selectedCategory === 'All'
      ? resources
      : resources.filter(
          (resource) => resource.category === selectedCategory
        )

  const getResourceIcon = (resource) => {
    const category = resource.category || ''
    const type = resource.type || ''

    if (category === 'Crisis Support') {
      return '🚨'
    }

    if (category === 'Anxiety & Relaxation') {
      return '🌿'
    }

    if (category === 'Sleep') {
      return '🌙'
    }

    if (category === 'Emotional Support') {
      return '💛'
    }

    if (category === 'Study & Academic Stress') {
      return '📚'
    }

    if (type === 'crisis') {
      return '🚨'
    }

    if (type === 'relaxation') {
      return '🌿'
    }

    if (type === 'support') {
      return '💛'
    }

    if (type === 'study') {
      return '📚'
    }

    if (type === 'wellness') {
      return '🌿'
    }

    return '📎'
  }

  return (
    <main className="recommendations-page">
      <header className="recommendations-header">
        <div className="recommendations-brand">
          <div className="recommendations-logo">💙</div>

          <div>
            <h1>MindMate</h1>
            <p>Student Wellness Resources</p>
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
            STUDENT SUPPORT
          </span>

          <h2>Resources for you 🌿</h2>

          <p>
            Helpful resources for study, relaxation, sleep,
            emotional support, and crisis situations.
          </p>
        </div>

        <div className="category-filter-row">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={
                selectedCategory === filter
                  ? 'category-filter active'
                  : 'category-filter'
              }
              onClick={() => setSelectedCategory(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {loading && (
          <div className="recommendations-state">
            Loading resources...
          </div>
        )}

        {!loading && error && (
          <div className="recommendations-state error">
            {error}
          </div>
        )}

        {!loading && !error && filteredResources.length === 0 && (
          <div className="recommendations-state">
            No resources available for this category.
          </div>
        )}

        {!loading && !error && filteredResources.length > 0 && (
          <div className="recommendations-grid">
            {filteredResources.map((resource, index) => (
              <article
                key={resource.id || `${resource.title}-${index}`}
                className="recommendation-card"
              >
                <div className="recommendation-icon">
                  {getResourceIcon(resource)}
                </div>

                <div className="recommendation-body">
                  <div className="recommendation-top">
                    <span className="recommendation-type wellness">
                      {resource.category || 'General'}
                    </span>
                  </div>

                  <h3>{resource.title}</h3>
                  <p>{resource.description}</p>

                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="resource-link"
                  >
                    Open Resource →
                  </a>
                </div>

                <span className="recommendation-arrow">→</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Resources
