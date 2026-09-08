import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Chat() {
  const navigate = useNavigate()

  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])

  const handleSend = (event) => {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!trimmedMessage) return

    setMessages((previousMessages) => [
      ...previousMessages,
      {
        id: Date.now(),
        sender: 'user',
        content: trimmedMessage,
      },
    ])

    setMessage('')
  }

  const handleNewChat = () => {
    setMessages([])
    setMessage('')
  }

  return (
    <main className="chat-page">
      {/* Header */}
      <header className="chat-header">
        <div className="chat-header-left">
          <div>
            <h1 className="chat-header-title">MindMate</h1>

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

                </div>
              )}

            </div>
          </div>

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
              />

              <button
                type="submit"
                className="chat-send-button"
                disabled={!message.trim()}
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