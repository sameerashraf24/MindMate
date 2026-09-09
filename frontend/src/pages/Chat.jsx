import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { getCurrentUserToken } from '../services/auth'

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

  // Load previous conversations when Chat page opens
  useEffect(() => {
    const loadConversations = async () => {
      try {
        const token = await getCurrentUserToken()

        const response = await fetch(
          'http://127.0.0.1:8000/chat/conversations',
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

    loadConversations()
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
        `http://127.0.0.1:8000/chat/conversations/${selectedConversationId}/messages`,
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
        'http://127.0.0.1:8000/chat/',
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
        'http://127.0.0.1:8000/chat/conversations',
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

        <button
          type="button"
          className="chat-dashboard-button"
          onClick={() => navigate('/dashboard')}
        >
          <span>←</span>
          Dashboard
        </button>

      </header>


      {/* ========================================
          Chat Layout
      ======================================== */}

      <div className="chat-layout">

        {/* ========================================
            Sidebar
        ======================================== */}

        <aside className="chat-sidebar">

          <button
            type="button"
            className="new-chat-button"
            onClick={handleNewChat}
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
                {conversations.length}
              </span>
            </div>

            {isLoadingConversations ? (
              <div className="recent-empty-card">
                <span className="loading-dot"></span>
                <p>Loading conversations...</p>
              </div>
            ) : conversations.length === 0 ? (
              <div className="recent-empty-card">
                <div className="empty-chat-icon">
                  💬
                </div>

                <p>
                  Your recent conversations will appear here.
                </p>
              </div>
            ) : (
              <div className="conversation-list">

                {conversations.map(
                  (conversation, index) => (
                    <button
                      key={conversation.conversationId}
                      type="button"
                      className={`conversation-item ${
                        conversationId ===
                        conversation.conversationId
                          ? 'active'
                          : ''
                      }`}
                      onClick={() =>
                        handleSelectConversation(
                          conversation.conversationId
                        )
                      }
                    >
                      <span className="conversation-icon">
                        💬
                      </span>

                      <span className="conversation-text">
                        Conversation {index + 1}
                      </span>

                      <span className="conversation-arrow">
                        →
                      </span>
                    </button>
                  )
                )}

              </div>
            )}

          </div>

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