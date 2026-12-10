'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Tournament {
  id: string
  name: string
  description: string
  format: string
  time_control: string
  max_participants: number
  min_rating: number
  max_rating: number
  start_at: string
  registration_opens_at: string
  registration_closes_at: string | null
  status: string
  prize_pool_cents: number
  round_count: number
  pairing_method: string
  participant_count: number
  user_registration: any
  organizer: { username: string; avatar_url: string | null; rating_blitz: number; title: string | null }
  club: { id: string; name: string } | null
}

export default function TournamentsPage() {
  const router = useRouter()
  const [tournaments, setTournaments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'registration_open' | 'in_progress' | 'completed'>('all')

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  useEffect(() => {
    fetchTournaments()
  }, [filter])

  const fetchTournaments = async () => {
    if (!accessToken) {
      router.push('/login')
      return
    }

    try {
      setLoading(true)
      let url = `/api/tournaments?limit=50`
      if (filter !== 'all') {
        url += `&status=${filter}`
      }
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (!res.ok) throw new Error('Failed to fetch tournaments')
      const { tournaments } = await res.json()
      setTournaments(tournaments || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tournaments')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  const formatCurrency = (cents: number) => `$${(cents / 100).toFixed(2)}`

  const statusColors: Record<string, string> = {
    upcoming: 'bg-accent/10 text-accent border-accent',
    registration_open: 'bg-success/10 text-success border-success',
    registration_closed: 'bg-warning/10 text-warning border-warning',
    in_progress: 'bg-accent/10 text-accent border-accent',
    completed: 'bg-text-muted/10 text-text-muted border-text-muted',
    cancelled: 'bg-danger/10 text-danger border-danger',
  }

  const statusLabels: Record<string, string> = {
    upcoming: 'Upcoming',
    registration_open: 'Register Now',
    registration_closed: 'Registration Closed',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  }

  const formatLabels: Record<string, string> = {
    swiss: 'Swiss',
    round_robin: 'Round Robin',
    single_elimination: 'Single Elim.',
    double_elimination: 'Double Elim.',
    arena: 'Arena',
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
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-accent text-on-accent rounded">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8 text-accent" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
          </svg>
          <span className="text-xl font-bold text-text">ChessStream</span>
        </div>
        <nav className="flex items-center gap-4">
          <a href="/play" className="text-text-muted hover:text-text">Play</a>
          <a href="/learn" className="text-text-muted hover:text-text">Learn</a>
          <a href="/watch" className="text-text-muted hover:text-text">Watch</a>
          <a href="/stream" className="text-text-muted hover:text-text">Stream</a>
          <a href="/mentor" className="text-text-muted hover:text-text">Mentor</a>
          <a href="/clubs" className="text-text-muted hover:text-text">Clubs</a>
          <a href="/tournaments" className="text-accent font-medium">Tournaments</a>
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent font-bold">U</div>
        </nav>
      </header>

      <main className="flex-1 px-4 py-8 max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-text">Tournaments</h1>
          <Link href="/tournaments/new" className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover">
            Create Tournament
          </Link>
        </div>

        <div className="flex gap-2 mb-6" role="tablist">
          {[
            { id: 'all', label: 'All' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'registration_open', label: 'Registering' },
            { id: 'in_progress', label: 'Live' },
            { id: 'completed', label: 'Completed' },
          ].map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                filter === tab.id
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-danger/10 border border-danger text-danger rounded-lg">
            {error}
          </div>
        )}

        {tournaments.length === 0 ? (
          <div className="text-center py-16 bg-surface border border-border rounded-xl">
            <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19l-7-7 7-7m8 14l-2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m-2 2l2 2" />
            </svg>
            <h2 className="text-lg font-medium text-text mb-2">No tournaments found</h2>
            <p className="text-text-muted mb-6">Create your first tournament or check back later!</p>
            <Link href="/tournaments/new" className="inline-block px-4 py-2 bg-accent text-on-accent rounded font-medium hover:bg-accent-hover">
              Create Tournament
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tournaments.map(tournament => (
              <Link
                key={tournament.id}
                href={`/tournaments/${tournament.id}`}
                className="bg-surface border border-border rounded-xl p-5 hover:border-accent/50 transition-colors flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${{
                    upcoming: 'bg-accent/10 text-accent',
                    registration_open: 'bg-success/10 text-success',
                    registration_closed: 'bg-warning/10 text-warning',
                    in_progress: 'bg-accent/10 text-accent',
                    completed: 'bg-text-muted/10 text-text-muted',
                    cancelled: 'bg-danger/10 text-danger',
                  }[tournament.status] || 'bg-surface'}`}>
                    {['Upcoming', 'Register Now', 'Reg. Closed', 'Live', 'Completed', 'Cancelled'][
                      ['upcoming', 'registration_open', 'registration_closed', 'in_progress', 'completed', 'cancelled'].indexOf(tournament.status)
                    ]}
                  </span>
                  <span className="px-2 py-0.5 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium">
                    {formatLabels[tournament.format] || tournament.format}
                  </span>
                </div>
                <h3 className="font-semibold text-text mb-1 line-clamp-1">{tournament.name}</h3>
                <p className="text-text-muted text-sm line-clamp-2 mb-3">{tournament.description || 'No description'}</p>
                <div className="flex flex-wrap gap-2 text-xs text-text-muted mb-4">
                  <span className="px-2 py-0.5 bg-surface border border-border rounded">{tournament.time_control}</span>
                  <span className="px-2 py-0.5 bg-surface border border-border rounded">{tournament.max_participants} max</span>
                  <span className="px-2 py-0.5 bg-surface border border-border rounded">{tournament.min_rating}-{tournament.max_rating}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-text-muted text-sm">{tournament.participant_count || 0} / {tournament.max_participants} players</span>
                  {tournament.prize_pool_cents > 0 && (
                    <span className="font-semibold text-success">{`$${(tournament.prize_pool_cents / 100).toFixed(2)}`}</span>
                  )}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-text-muted">Starts:</span>
                    <span className="font-medium text-text">{new Date(tournament.start_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${{
                      upcoming: 'bg-accent/10 text-accent',
                      registration_open: 'bg-success/10 text-success',
                      registration_closed: 'bg-warning/10 text-warning',
                      in_progress: 'bg-accent/10 text-accent',
                      completed: 'bg-text-muted/10 text-text-muted',
                      cancelled: 'bg-danger/10 text-danger',
                    }[tournament.status] || 'bg-surface'}`}>
                      {['Upcoming', 'Register Now', 'Reg. Closed', 'Live', 'Completed', 'Cancelled'][
                        ['upcoming', 'registration_open', 'registration_closed', 'in_progress', 'completed', 'cancelled'].indexOf(tournament.status)
                      ]}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}