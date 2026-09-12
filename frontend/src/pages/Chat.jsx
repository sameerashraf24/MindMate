import { onAuthStateChanged } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { getCurrentUserToken } from '../services/auth'
import { auth } from '../services/firebase'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

function Chat() {
  const navigate = useNavigate()

  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [conversationId, setConversationId] = useState(null)
  const [conversations, setConversations] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingConversations, setIsLoadingConversations] =
    useState(true)
  const [error, setError] = useState('')
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] =
    useState(false)

  // Load previous conversations when Chat page opens.
  // Wait for Firebase auth to be ready so a hard refresh does not
  // render the empty-state before the authenticated user is available.
  useEffect(() => {
    const loadConversations = async () => {
      try {
        const token = await getCurrentUserToken()

        const response = await fetch(
          `${API_BASE_URL}/chat/conversations`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error(
            `Failed to load conversations: ${response.status}`
          )
        }

        const data = await response.json()

        setConversations(data.conversations || [])
      } catch (requestError) {
        console.error(
          'Conversation loading error:',
          requestError
        )
      } finally {
        setIsLoadingConversations(false)
      }
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setConversations([])
        setIsLoadingConversations(false)
        return
      }

      loadConversations()
    })

    return () => unsubscribe()
  }, [])

  // Load messages for selected conversation
  const handleSelectConversation = async (
    selectedConversationId
  ) => {
    if (isLoading) return

    setError('')
    setIsLoading(true)

    try {
      const token = await getCurrentUserToken()

      const response = await fetch(
        `${API_BASE_URL}/chat/conversations/${selectedConversationId}/messages`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error(
          `Failed to load conversation: ${response.status}`
        )
      }

      const data = await response.json()

      const loadedMessages = (data.messages || []).map(
        (item) => ({
          id: item.messageId,
          sender: item.sender,
          content: item.content,
        })
      )

      setMessages(loadedMessages)
      setConversationId(selectedConversationId)
      setMessage('')
    } catch (requestError) {
      console.error(
        'Conversation loading error:',
        requestError
      )

      setError(
        'Unable to load this conversation. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleSend = async (event) => {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!trimmedMessage || isLoading) return

    setError('')

    const userMessage = {
      id: `${Date.now()}-user`,
      sender: 'user',
      content: trimmedMessage,
    }

    setMessages((previousMessages) => [
      ...previousMessages,
      userMessage,
    ])

    setMessage('')
    setIsLoading(true)

    try {
      const token = await getCurrentUserToken()

      const response = await fetch(
        `${API_BASE_URL}/chat/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: trimmedMessage,
            conversationId: conversationId,
          }),
        }
      )

      if (!response.ok) {
        if (response.status === 403) {
          setError(
            'AI Support Consent is required to use MindMate AI Chat. Please enable it in Profile & Privacy.'
          )
          return
        }

        throw new Error(
          `Chat request failed with status ${response.status}.`
        )
      }

      const data = await response.json()

      setConversationId(data.conversationId)

      const assistantMessage = {
        id: `${Date.now()}-assistant`,
        sender: 'assistant',
        content: data.response,
      }

      setMessages((previousMessages) => [
        ...previousMessages,
        assistantMessage,
      ])

      // Refresh conversation list
      const conversationsResponse = await fetch(
        `${API_BASE_URL}/chat/conversations`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (conversationsResponse.ok) {
        const conversationsData =
          await conversationsResponse.json()

        setConversations(
          conversationsData.conversations || []
        )
      }
    } catch (requestError) {
      console.error('Chat error:', requestError)

      setError(
        'Unable to connect to MindMate right now. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewChat = () => {
    setMessages([])
    setMessage('')
    setError('')
    setConversationId(null)
  }

  const recentConversations = conversations || []

  const renderConversationSidebar = (mobile = false) => (
    <>
      {mobile && (
        <button
          type="button"
          className="chat-mobile-sidebar-close"
          aria-label="Close conversations"
          onClick={() => setIsMobileSidebarOpen(false)}
        >
          ×
        </button>
      )}

      <button
        type="button"
        className="new-chat-button"
        onClick={() => {
          handleNewChat()
          if (mobile) {
            setIsMobileSidebarOpen(false)
          }
        }}
      >
        <span className="new-chat-icon">＋</span>
        <span>New Chat</span>
      </button>

      <div className="recent-section">
        <div className="recent-title-row">
          <span className="recent-title">
            Recent Conversations
          </span>

          <span className="recent-count">
            {recentConversations.length}
          </span>
        </div>

        {isLoadingConversations ? (
          <div className="recent-empty-card">
            <span className="loading-dot"></span>
            <p>Loading conversations...</p>
          </div>
        ) : recentConversations.length === 0 ? (
          <div className="recent-empty-card">
            <div className="empty-chat-icon">💬</div>

            <p>
              Your recent conversations will appear here.
            </p>
          </div>
        ) : (
          <div className="conversation-list">
            {recentConversations.map((conversation, index) => (
              <div
                key={conversation.conversationId}
                className={`conversation-item ${
                  conversationId === conversation.conversationId
                    ? 'active'
                    : ''
                }`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    handleSelectConversation(
                      conversation.conversationId
                    )

                    if (mobile) {
                      setIsMobileSidebarOpen(false)
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    padding: 0,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <span className="conversation-icon">💬</span>

                  <span className="conversation-text">
                    Conversation {index + 1}
                  </span>

                  <span className="conversation-arrow">→</span>
                </button>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    handleDeleteConversation(
                      conversation.conversationId
                    )
                  }}
                  aria-label={`Delete conversation ${index + 1}`}
                  title="Delete conversation"
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#64748b',
                    fontSize: '1.1rem',
                    lineHeight: 1,
                    cursor: 'pointer',
                    padding: '2px 4px',
                    opacity: 0.8,
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )

  const handleDeleteConversation = async (
    conversationToDeleteId
  ) => {
    if (!conversationToDeleteId) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this conversation?'
    )

    if (!confirmed) return

    try {
      const token = await getCurrentUserToken()

      const response = await fetch(
        `${API_BASE_URL}/chat/conversations/${conversationToDeleteId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error(
          `Failed to delete conversation: ${response.status}`
        )
      }

      setConversations((previousConversations) =>
        previousConversations.filter(
          (conversation) =>
            conversation.conversationId !== conversationToDeleteId
        )
      )

      if (conversationId === conversationToDeleteId) {
        setConversationId(null)
        setMessages([])
        setMessage('')
      }

      setError('')
    } catch (requestError) {
      console.error('Conversation delete error:', requestError)
      setError(
        'Unable to delete this conversation. Please try again.'
      )
    }
  }

  return (
    <main className="chat-page">

      {/* ========================================
          Chat Header
      ======================================== */}

      <header className="chat-header">

        <div className="chat-header-left">

          <div className="chat-logo">
            💙
          </div>

          <div className="chat-header-brand">

            <h1 className="chat-header-title">
              MindMate
            </h1>

            <div className="chat-online-status">
              <span className="chat-status-dot"></span>
              <span>Student Mental Wellness Support</span>
            </div>

          </div>

        </div>

        <div className="chat-header-actions">
          <button
            type="button"
            className="chat-mobile-sidebar-toggle"
            aria-label="Open conversations"
            onClick={() => setIsMobileSidebarOpen(true)}
          >
            ☰ Chats
          </button>

          <button
            type="button"
            className="chat-dashboard-button"
            onClick={() => navigate('/dashboard')}
          >
            <span>←</span>
            Dashboard
          </button>
        </div>

      </header>


      {/* ========================================
          Chat Layout
      ======================================== */}

      <div className="chat-layout">

        <aside className="chat-sidebar">
          {renderConversationSidebar()}
        </aside>

        {isMobileSidebarOpen && (
          <button
            type="button"
            className="chat-mobile-sidebar-backdrop"
            aria-label="Close conversations drawer"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        <aside
          className={`chat-mobile-sidebar ${
            isMobileSidebarOpen ? 'open' : ''
          }`}
          aria-label="Recent conversations"
        >
          {renderConversationSidebar(true)}
        </aside>


        {/* ========================================
            Main Chat
        ======================================== */}

        <section className="chat-main">

          <div className="chat-content">

            <div className="chat-content-inner">

              {messages.length === 0 ? (

                /* ---------- Welcome ---------- */

                <div className="chat-welcome">

                  <div className="chat-welcome-icon">
                    ♡
                  </div>

                  <span className="chat-welcome-label">
                    YOUR SAFE SPACE
                  </span>

                  <h1>
                    How are you feeling today?
                  </h1>

                  <p>
                    I&apos;m here to listen and support you.
                    You can talk about studies, stress,
                    relationships, loneliness, or anything
                    that&apos;s on your mind.
                  </p>

                  <div className="chat-suggestion-row">

                    <button
                      type="button"
                      onClick={() =>
                        setMessage(
                          'I am feeling stressed about my studies.'
                        )
                      }
                    >
                      📚 Study stress
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setMessage(
                          'I feel anxious and need someone to talk to.'
                        )
                      }
                    >
                      🌿 Anxiety
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setMessage(
                          'I just want to talk about how I feel.'
                        )
                      }
                    >
                      💙 Just talk
                    </button>

                  </div>

                </div>

              ) : (

                /* ---------- Messages ---------- */

                <div className="chat-messages">

                  {messages.map((item) => (
                    <div
                      key={item.id}
                      className={`chat-message-row ${item.sender}`}
                    >

                      {item.sender === 'assistant' && (
                        <div className="message-avatar">
                          💙
                        </div>
                      )}

                      <div className="chat-message-content">

                        <span className="chat-message-label">
                          {item.sender === 'user'
                            ? 'You'
                            : 'MindMate'}
                        </span>

                        <div className="chat-bubble">
                          {item.content}
                        </div>

                      </div>

                    </div>
                  ))}

                  {isLoading && (
                    <div className="chat-message-row assistant">

                      <div className="message-avatar">
                        💙
                      </div>

                      <div className="chat-message-content">

                        <span className="chat-message-label">
                          MindMate
                        </span>

                        <div className="chat-bubble thinking-bubble">

                          <span className="thinking-text">
                            MindMate is thinking
                          </span>

                          <span className="thinking-dots">
                            <span>.</span>
                            <span>.</span>
                            <span>.</span>
                          </span>

                        </div>

                      </div>

                    </div>
                  )}

                </div>
              )}

            </div>

          </div>


          {/* ========================================
              Error
          ======================================== */}

          {error && (
            <div className="chat-error">
              <span>⚠️</span>
              {error}
            </div>
          )}


          {/* ========================================
              Composer
          ======================================== */}

          <div className="chat-composer-wrapper">

            <form
              className="chat-composer"
              onSubmit={handleSend}
            >

              <div className="composer-icon">
                💬
              </div>

              <textarea
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                placeholder="Share what's on your mind..."
                rows="1"
                aria-label="Message MindMate"
                disabled={isLoading}
              />

              <button
                type="submit"
                className="chat-send-button"
                disabled={
                  !message.trim() ||
                  isLoading
                }
                aria-label="Send message"
              >
                ↑
              </button>

            </form>

            <div className="chat-safety-note">
              <span>🔒</span>
              Your conversations are private and secure.
              MindMate provides supportive guidance and is
              not a replacement for professional care.
            </div>

          </div>

        </section>

      </div>

    </main>
  )
}

export default Chat