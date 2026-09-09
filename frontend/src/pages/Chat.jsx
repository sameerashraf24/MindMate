import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { getCurrentUserToken } from '../services/auth'


function Chat() {
  const navigate = useNavigate()

  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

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

    const updatedMessages = [
      ...messages,
      userMessage,
    ]

    setMessages(updatedMessages)
    setMessage('')
    setIsLoading(true)

    try {
      // Get Firebase ID token of the logged-in user
      const token = await getCurrentUserToken()

      // Send chat request to FastAPI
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
            conversationId: 'current-conversation',
            conversationHistory: updatedMessages.map(
              (item) => ({
                sender: item.sender,
                content: item.content,
              })
            ),
          }),
        }
      )

      if (!response.ok) {
        throw new Error(
          `Chat request failed with status ${response.status}.`
        )
      }

      const data = await response.json()

      const assistantMessage = {
        id: `${Date.now()}-assistant`,
        sender: 'assistant',
        content: data.response,
      }

      setMessages((previousMessages) => [
        ...previousMessages,
        assistantMessage,
      ])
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
  }

  return (
    <main className="chat-page">
      {/* Header */}
      <header className="chat-header">
        <div className="chat-header-left">
          <div>
            <h1 className="chat-header-title">
              MindMate
            </h1>

            <p className="chat-header-subtitle">
              Student Mental Wellness Support
            </p>
          </div>
        </div>

        <button
          type="button"
          className="chat-dashboard-button"
          onClick={() => navigate('/dashboard')}
        >
          Dashboard
        </button>
      </header>

      {/* Chat Layout */}
      <div className="chat-layout">

        {/* Sidebar */}
        <aside className="chat-sidebar">
          <button
            type="button"
            className="new-chat-button"
            onClick={handleNewChat}
          >
            + New Chat
          </button>

          <p className="recent-title">
            Recent Conversations
          </p>

          {messages.length === 0 ? (
            <p className="recent-empty">
              Your recent conversations will appear here.
            </p>
          ) : (
            <p className="recent-empty">
              Current conversation
            </p>
          )}
        </aside>

        {/* Main Chat */}
        <section className="chat-main">

          <div className="chat-content">
            <div className="chat-content-inner">

              {messages.length === 0 ? (
                <div className="chat-welcome">

                  <div className="chat-welcome-icon">
                    ♡
                  </div>

                  <h1>
                    How are you feeling today?
                  </h1>

                  <p>
                    I&apos;m here to listen and support you.
                    You can talk about studies, stress,
                    relationships, loneliness, or anything
                    that&apos;s on your mind.
                  </p>

                </div>
              ) : (
                <div className="chat-messages">

                  {messages.map((item) => (
                    <div
                      key={item.id}
                      className={`chat-message-row ${item.sender}`}
                    >
                      <div className="chat-bubble">
                        {item.content}
                      </div>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="chat-message-row assistant">
                      <div className="chat-bubble">
                        MindMate is thinking...
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>
          </div>

          {/* Error Message */}
          {error && (
            <p className="chat-error">
              {error}
            </p>
          )}

          {/* Message Composer */}
          <div className="chat-composer-wrapper">

            <form
              className="chat-composer"
              onSubmit={handleSend}
            >
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Share what's on your mind..."
                rows="1"
                aria-label="Message MindMate"
                disabled={isLoading}
              />

              <button
                type="submit"
                className="chat-send-button"
                disabled={!message.trim() || isLoading}
                aria-label="Send message"
              >
                ↑
              </button>
            </form>

            <p className="chat-safety-note">
              MindMate provides supportive guidance and is
              not a replacement for professional care.
            </p>

          </div>

        </section>
      </div>
    </main>
  )
}

export default Chat