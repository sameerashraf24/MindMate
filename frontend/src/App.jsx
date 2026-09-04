function App() {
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
          <p className="tagline">Listen • Understand • Support • Empower</p>
          <p className="description">
            MindMate provides a supportive digital space for students to access
            wellness guidance, emotional support, and a calmer way to reflect on
            daily challenges.
          </p>

          <button type="button" className="primary-button">
            Get Started
          </button>

          <p className="supporting-note">
            A supportive space for students — not a replacement for professional
            care.
          </p>
        </section>
      </main>
    </>
  )
}

export default App
