export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8 text-accent" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
          </svg>
          <span className="text-xl font-bold text-text">ChessStream</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/play" className="text-text-muted hover:text-text text-sm font-medium">Play</Link>
          <Link href="/learn" className="text-text-muted hover:text-text text-sm font-medium">Learn</Link>
          <Link href="/watch" className="text-text-muted hover:text-text text-sm font-medium">Watch</Link>
          <Link href="/login" className="px-4 py-2 bg-accent text-on-accent rounded-md text-sm font-medium hover:bg-accent-hover transition-colors">Sign In</Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-3xl text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-text mb-6">
            Play Chess. <span className="text-accent">Stream Live.</span> Improve Faster.
          </h1>
          <p className="text-lg text-text-muted mb-10 max-w-xl mx-auto">
            The first chess platform with native YouTube streaming and AI mentor analysis.
            Go live in one click. Get move-by-move feedback from mentors.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/login" className="px-8 py-3 bg-accent text-on-accent rounded-md text-base font-semibold hover:bg-accent-hover transition-colors">
              Start Playing Free
            </a>
            <a href="/watch" className="px-8 py-3 bg-surface border border-border text-text rounded-md text-base font-semibold hover:bg-surface-elevated transition-colors">
              Watch Live Games
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-surface border-y border-border">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-text text-center mb-12">Built for Streamers & Learners</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <article className="bg-surface-elevated rounded-xl p-6 border border-border">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-text mb-2">Native YouTube Streaming</h3>
              <p className="text-text-muted">Go live to YouTube in one click. No OBS, no stream keys to copy. Just play and stream.</p>
            </article>
            <article className="bg-surface-elevated rounded-xl p-6 border border-border">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-text mb-2">AI Mentor Analysis</h3>
              <p className="text-text-muted">Get move-by-move feedback. Mentors annotate your games. AI generates puzzles from your mistakes.</p>
            </article>
            <article className="bg-surface-elevated rounded-xl p-6 border border-border">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-text mb-2">Play Anywhere</h3>
              <p className="text-text-muted">Web-first. Works on desktop and mobile browsers. Native apps coming soon.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-bg border-t border-border">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-text-muted text-sm">
          <p>© 2026 ChessStream. Clean-room rebuild. Not affiliated with Chess.com.</p>
          <nav className="flex gap-6">
            <Link href="/privacy" className="hover:text-text">Privacy</Link>
            <Link href="/terms" className="hover:text-text">Terms</Link>
            <Link href="/contact" className="hover:text-text">Contact</Link>
          </nav>
        </div>
      </footer>
    </main>
  )
}
