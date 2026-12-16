'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Session {
  id: string
  mentor_id: string
  student_id: string
  game_id: string | null
  type: string
  status: string
  notes: string | null
  created_at: string
  started_at: string | null
  ended_at: string | null
  mentor: { username: string; avatar_url: string | null; rating_blitz: number; title: string | null }
  student: { username: string; avatar_url: string | null; rating_blitz: number }
  game: { id: string; time_control: string; status: string; started_at: string } | null
}

interface Puzzle {
  id: string
  student_id: string
  mentor_session_id: string | null
  fen: string
  solution_moves: string[]
  theme: string | null
  difficulty: number
  source_game_id: string | null
  source_move_id: string | null
  status: string
  attempts: number
  created_at: string
  solved_at: string | null
}

export default function MentorDashboardPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'sessions' | 'students' | 'puzzles' | 'earnings'>('sessions')
  const [sessions, setSessions] = useState<Session[]>([])
  const [students, setStudents] = useState<Session[]>([])
  const [puzzles, setPuzzles] = useState<Puzzle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  useEffect(() => {
    fetchData()
  }, [activeTab])

  const fetchData = async () => {
    if (!accessToken) {
      router.push('/login')
      return
    }

    setLoading(true)
    try {
      if (activeTab === 'sessions') {
        const res = await fetch('/api/mentor?role=mentor', {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) throw new Error('Failed to fetch sessions')
        const { sessions } = await res.json()
        setSessions(sessions || [])
      } else if (activeTab === 'students') {
        const res = await fetch('/api/mentor?role=mentor', {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) throw new Error('Failed to fetch students')
        const { sessions } = await res.json()
        // Deduplicate students
        const uniqueStudents = sessions.reduce((acc: Session[], s) => {
          if (!acc.find(x => x.student_id === s.student_id)) {
            acc.push(s)
          }
          return acc
        }, [])
        setStudents(uniqueStudents)
      } else if (activeTab === 'puzzles') {
        const res = await fetch('/api/mentor/puzzles', {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) throw new Error('Failed to fetch puzzles')
        const { puzzles } = await res.json()
        setPuzzles(puzzles || [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-accent border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8 text-mentor-accent" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
          </svg>
          <span className="text-xl font-bold text-text">ChessStream</span>
          <span className="px-2 py-1 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium">MENTOR DASHBOARD</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/play" className="text-text-muted hover:text-text">Play</Link>
          <Link href="/watch" className="text-text-muted hover:text-text">Watch</Link>
        </nav>
      </header>

      {/* Tabs */}
      <nav className="flex border-b border-border bg-surface px-4" role="tablist">
        {[
          { id: 'sessions', label: 'Sessions', count: sessions.length },
          { id: 'students', label: 'Students', count: students.length },
          { id: 'puzzles', label: 'Puzzles', count: puzzles.length },
          { id: 'earnings', label: 'Earnings', count: null },
        ].map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(activeTab as any)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-mentor-accent text-mentor-accent'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
          >
            {tab.label}
            {tab.count !== null && (
              <span className="ml-2 px-2 py-0.5 bg-mentor-accent/10 text-mentor-accent rounded-full text-xs">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="flex-1 p-6 max-w-6xl mx-auto w-full">
        {error && (
          <div className="mb-6 p-4 bg-danger/10 border border-danger text-danger rounded-lg">
            {error}
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === 'sessions' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-text">Your Sessions</h2>
              <Link href="/mentor/sessions/new" className="px-4 py-2 bg-mentor-accent text-white rounded-md font-medium hover:opacity-90">
                New Session
              </Link>
            </div>
            {sessions.length === 0 ? (
              <div className="text-center py-12 bg-surface border border-border rounded-xl">
                <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="text-lg font-medium text-text mb-2">No sessions yet</h3>
                <p className="text-text-muted mb-4">Schedule your first mentoring session</p>
                <Link href="/mentor/sessions/new" className="inline-block px-4 py-2 bg-mentor-accent text-white rounded-md font-medium hover:opacity-90">
                  Schedule Session
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sessions.map(session => (
                  <SessionCard key={session.id} session={session} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-text mb-4">Your Students</h2>
            {students.length === 0 ? (
              <div className="text-center py-12 bg-surface border border-border rounded-xl">
                <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <h3 className="text-lg font-medium text-text mb-2">No students yet</h3>
                <p className="text-text-muted">Students will appear here when they book sessions with you</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {students.map(student => (
                  <StudentCard key={student.student_id} student={student} sessionCount={sessions.filter(s => s.student_id === student.student_id).length} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Puzzles Tab */}
        {activeTab === 'puzzles' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-text">Personalized Puzzles</h2>
              <div className="flex gap-2">
                <select className="px-3 py-2 bg-surface border border-border rounded-md text-sm" defaultValue="all">
                  <option value="all">All</option>
                  <option value="new">New</option>
                  <option value="attempted">Attempted</option>
                  <option value="solved">Solved</option>
                  <option value="mastered">Mastered</option>
                </select>
              </div>
            </div>
            {puzzles.length === 0 ? (
              <div className="text-center py-12 bg-surface border border-border rounded-xl">
                <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 017.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <h3 className="text-lg font-medium text-text mb-2">No puzzles generated yet</h3>
                <p className="text-text-muted">Puzzles are generated from student game analysis</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {puzzles.map(puzzle => (
                  <PuzzleCard key={puzzle.id} puzzle={puzzle} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Earnings Tab */}
        {activeTab === 'earnings' && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <EarningsCard title="This Month" amount="$1,250" change="+12%" />
              <EarningsCard title="Total Sessions" amount="47" change="+3" />
              <EarningsCard title="Avg. Rating" amount="$26.60/hr" change="+$2.10" />
            </div>
            <div className="bg-surface border border-border rounded-xl p-6">
              <h3 className="text-lg font-bold text-text mb-4">Earnings Breakdown</h3>
              <div className="space-y-2">
                {['Session Fees', 'Puzzle Pack Sales', 'Tips', 'Subscriptions'].map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                    <span className="text-text">{item}</span>
                    <span className="font-semibold text-text">${[1000, 150, 75, 25][i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// Session Card
function SessionCard({ session }: { session: Session }) {
  const statusColors: Record<string, string> = {
    scheduled: 'bg-warning/10 border-warning text-warning',
    active: 'bg-success/10 border-success text-success',
    completed: 'bg-accent/10 border-accent text-accent',
    cancelled: 'bg-danger/10 border-danger text-danger',
  }

  const typeLabels: Record<string, string> = {
    live_observation: 'Live Observation',
    post_game_review: 'Post-Game Review',
    puzzle_training: 'Puzzle Training',
  }

  return (
    <Link href={`/mentor/sessions/${session.id}`} className="bg-surface border border-border rounded-xl p-5 hover:border-accent/50 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[session.status] || 'bg-surface'}`}>
          {session.status}
        </span>
        <span className="text-text-muted text-xs">{new Date(session.created_at).toLocaleDateString()}</span>
      </div>
      <h3 className="font-semibold text-text mb-1">{typeLabels[session.type] || session.type}</h3>
      <p className="text-text-muted text-sm mb-3">
        {session.student.username} ({session.student.rating_blitz})
      </p>
      {session.game && (
        <div className="text-xs text-text-muted">
          Game: {session.game.time_control} • {session.game.status}
        </div>
      )}
      <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
        <span className="text-text-muted text-sm">Rate: ${session.mentor.mentor_hourly_rate_cents ? session.mentor.mentor_hourly_rate_cents / 100 : '—'}/hr</span>
        <span className="text-mentor-accent text-sm font-medium">View Details →</span>
      </div>
    </Link>
  )
}

// Student Card
function StudentCard({ student, sessionCount }: { student: Session; sessionCount: number }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center gap-4 mb-3">
        <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-on-accent font-bold">
          {student.student.username[0].toUpperCase()}
        </div>
        <div>
          <h4 className="font-semibold text-text">{student.student.username}</h4>
          <p className="text-text-muted text-sm">Blitz: {student.student.rating_blitz}</p>
        </div>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-text-muted">{sessionCount} sessions</span>
        <span className="text-text-muted">Joined {new Date(student.created_at).toLocaleDateString()}</span>
      </div>
      <div className="mt-4 flex gap-2">
        <Link href={`/mentor/sessions/new?student=${student.student_id}`} className="flex-1 py-2 px-3 bg-mentor-accent text-white rounded-md font-medium text-center hover:opacity-90">
          New Session
        </Link>
        <button className="flex-1 py-2 px-3 bg-surface border border-border rounded-md text-text font-medium hover:bg-surface-elevated">
          View Profile
        </button>
      </div>
    </div>
  )
}

// Puzzle Card
function PuzzleCard({ puzzle }: { puzzle: Puzzle }) {
  const statusColors: Record<string, string> = {
    new: 'bg-accent/10 border-accent text-accent',
    attempted: 'bg-warning/10 border-warning text-warning',
    solved: 'bg-success/10 border-success text-success',
    mastered: 'bg-mentor-accent/10 border-mentor-accent text-mentor-accent',
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <div className="flex justify-between items-start mb-2">
        <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[puzzle.status] || 'bg-surface'}`}>
          {puzzle.status}
        </span>
        <span className="text-text-muted text-xs">Difficulty: {puzzle.difficulty}/10</span>
      </div>
      {puzzle.theme && (
        <span className="px-2 py-0.5 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium mb-2 inline-block">
          {puzzle.theme}
        </span>
      )}
      <div className="font-mono text-sm text-text mb-3">{puzzle.fen}</div>
      <div className="flex gap-2">
        <button className="flex-1 py-2 bg-mentor-accent text-white rounded-md font-medium text-sm hover:opacity-90">
          Solve
        </button>
        <button className="flex-1 py-2 bg-surface border border-border rounded-md text-text font-medium text-sm hover:bg-surface-elevated">
          Analyze
        </button>
      </div>
    </div>
  )
}

// Earnings Card
function EarningsCard({ title, amount, change }: { title: string; amount: string; change: string }) {
  const isPositive = change.startsWith('+')
  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <p className="text-text-muted text-sm mb-1">{title}</p>
      <p className="text-3xl font-bold text-text mb-2">{amount}</p>
      <p className={`text-sm font-medium ${isPositive ? 'text-success' : 'text-danger'}`}>{change} vs last month</p>
    </div>
  )
}