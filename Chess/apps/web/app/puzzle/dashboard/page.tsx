'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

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
  mentor_session?: {
    id: string
    type: string
    mentor: { username: string; rating_blitz: number }
  }
  source_game?: { id: string; time_control: string; status: string }
}

export default function PuzzleDashboardPage() {
  const router = useRouter()
  const [puzzles, setPuzzles] = useState<Puzzle[]>([])
  const [filter, setFilter] = useState<'all' | 'new' | 'attempted' | 'solved' | 'mastered'>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  useEffect(() => {
    if (!accessToken) {
      router.push('/login')
      return
    }

    const fetchPuzzles = async () => {
      try {
        setLoading(true)
        let url = '/api/mentor/puzzles'
        if (filter !== 'all') {
          url += `?status=${filter}`
        }
        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) throw new Error('Failed to fetch puzzles')
        const { puzzles } = await res.json()
        setPuzzles(puzzles || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch puzzles')
      } finally {
        setLoading(false)
      }
    }

    fetchPuzzles()
  }, [filter, accessToken, router])

  const statusColors: Record<string, string> = {
    new: 'bg-accent/10 border-accent text-accent',
    attempted: 'bg-warning/10 border-warning text-warning',
    solved: 'bg-success/10 border-success text-success',
    mastered: 'bg-mentor-accent/10 border-mentor-accent text-mentor-accent',
  }

  const statusLabels: Record<string, string> = {
    new: 'New',
    attempted: 'Attempted',
    solved: 'Solved',
    mastered: 'Mastered',
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-accent border-t-transparent"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="text-center">
          <p className="text-danger mb-4">{error}</p>
          <button onClick={() => router.push('/mentor/dashboard')} className="px-4 py-2 bg-accent text-on-accent rounded">
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const filteredPuzzles = puzzles.filter(p => filter === 'all' || p.status === filter)

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8 text-mentor-accent" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
          </svg>
          <span className="text-xl font-bold text-text">ChessStream</span>
          <span className="px-2 py-1 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium">PUZZLES</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/mentor/dashboard" className="text-text-muted hover:text-text">Dashboard</Link>
        </nav>
      </header>

      <main className="flex-1 px-4 py-8 max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-text">Your Puzzles</h1>
          <div className="flex gap-2">
            <select
              value={filter}
              onChange={e => setFilter(e.target.value as any)}
              className="px-3 py-2 bg-surface border border-border rounded-md text-sm text-text"
            >
              <option value="all">All</option>
              <option value="new">New</option>
              <option value="attempted">Attempted</option>
              <option value="solved">Solved</option>
              <option value="mastered">Mastered</option>
            </select>
          </div>
        </div>

        {puzzles.length === 0 && (
          <div className="text-center py-16 bg-surface border border-border rounded-xl">
            <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 017.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <h2 className="text-xl font-semibold text-text mb-2">No puzzles yet</h2>
            <p className="text-text-muted mb-6">Puzzles are generated from your game analysis with mentors</p>
            <Link href="/mentor" className="inline-block px-4 py-2 bg-mentor-accent text-white rounded-md font-medium hover:opacity-90">
              Find a Mentor
            </Link>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {puzzles.filter(p => filter === 'all' || p.status === filter).map(puzzle => (
            <PuzzleCard key={puzzle.id} puzzle={puzzle} />
          ))}
        </div>

        {puzzles.filter(p => filter === 'all' || p.status === filter).length === 0 && puzzles.length > 0 && (
          <div className="text-center py-8 text-text-muted">
            No puzzles with status "{filter}"
          </div>
        )}
      </main>
    </div>
  )
}

// Puzzle Card Component
function PuzzleCard({ puzzle }: { puzzle: any }) {
  const statusColors: Record<string, string> = {
    new: 'bg-accent/10 border-accent text-accent',
    attempted: 'bg-warning/10 border-warning text-warning',
    solved: 'bg-success/10 border-success text-success',
    mastered: 'bg-mentor-accent/10 border-mentor-accent text-mentor-accent',
  }

  const statusLabels: Record<string, string> = {
    new: 'New',
    attempted: 'Attempted',
    solved: 'Solved',
    mastered: 'Mastered',
  }

  return (
    <article className="bg-surface border border-border rounded-xl p-4 hover:border-accent/50 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <span className={`px-2 py-1 rounded text-xs font-medium ${{
          new: 'bg-accent/10 border-accent text-accent',
          attempted: 'bg-warning/10 border-warning text-warning',
          solved: 'bg-success/10 border-success text-success',
          mastered: 'bg-mentor-accent/10 border-mentor-accent text-mentor-accent',
        }[puzzle.status]}`}>
          {['New', 'Attempted', 'Solved', 'Mastered'][['new', 'attempted', 'solved', 'mastered'].indexOf(puzzle.status)] || puzzle.status}
        </span>
        <span className="text-text-muted text-xs">Difficulty: {puzzle.difficulty}/10</span>
      </div>

      {puzzle.theme && (
        <span className="px-2 py-0.5 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium mb-2 inline-block">
          {puzzle.theme}
        </span>
      )}

      <div className="font-mono text-sm text-text mb-3 overflow-hidden text-ellipsis whitespace-nowrap">
        {puzzle.fen}
      </div>

      <div className="flex gap-2">
        <Link href={`/puzzle/${puzzle.id}`} className="flex-1 py-2 bg-mentor-accent text-white rounded-md font-medium text-sm text-center hover:opacity-90">
          {puzzle.status === 'new' ? 'Start' : puzzle.status === 'attempted' ? 'Continue' : 'Review'}
        </Link>
        <button className="flex-1 py-2 bg-surface border border-border rounded-md text-text font-medium text-sm hover:bg-surface-elevated">
          Analyze
        </button>
      </div>

      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex justify-between text-xs text-text-muted">
          <span>Attempts: {puzzle.attempts}</span>
          <span>Hints used: 0</span>
        </div>
        {puzzle.theme && (
          <span className="inline-block mt-2 px-2 py-0.5 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium">
            {puzzle.theme}
          </span>
        )}
      </div>
    </article>
  )
}