'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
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

interface Participant {
  user_id: string
  seed: number
  score: number
  rating_at_start: number
  status: string
  profile: { username: string; avatar_url: string | null; rating_blitz: number; title: string | null }
}

interface Round {
  id: string
  round_number: number
  status: string
  pairings: Array<{
    id: string
    board_number: number
    white_id: string | null
    black_id: string | null
    result: string
    white: { username: string; avatar_url: string | null; rating_blitz: number } | null
    black: { username: string; avatar_url: string | null; rating_blitz: number } | null
  }>
}

export default function TournamentPage() {
  const params = useParams()
  const tournamentId = params.id as string
  const router = useRouter()

  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [participants, setParticipants] = useState<any[]>([])
  const [standings, setStandings] = useState<any[]>([])
  const [rounds, setRounds] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'info' | 'standings' | 'pairings' | 'register'>('info')

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  useEffect(() => {
    fetchTournament()
  }, [tournamentId])

  const fetchTournament = async () => {
    if (!tournamentId) return
    try {
      setLoading(true)
      const res = await fetch(`/api/tournaments/${tournamentId}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (!res.ok) throw new Error('Tournament not found')
      const { tournament } = await res.json()
      setTournament(tournament)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tournament')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!tournamentId || !accessToken) return
    fetchParticipants()
    fetchStandings()
    fetchRounds()
  }, [tournamentId, accessToken])

  const fetchParticipants = async () => {
    try {
      const res = await fetch(`/api/tournaments/${tournamentId}/participants?limit=100`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (res.ok) {
        const { participants } = await res.json()
        setParticipants(participants || [])
      }
    } catch (err) { console.error(err) }
  }

  const fetchStandings = async () => {
    try {
      const res = await fetch(`/api/tournaments/${tournamentId}/standings`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (res.ok) {
        const { standings } = await res.json()
        setStandings(standings || [])
      }
    } catch (err) { console.error(err) }
  }

  const fetchRounds = async () => {
    try {
      const res = await fetch(`/api/tournaments/${tournamentId}/rounds`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (res.ok) {
        const { rounds } = await res.json()
        setRounds(rounds || [])
      }
    } catch (err) { console.error(err) }
  }

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const formatCurrency = (cents: number) => cents > 0 ? `$${(cents / 100).toFixed(2)}` : 'Free'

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
    registration_open: 'Registration Open',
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

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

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
          <Link href="/tournaments" className="px-4 py-2 bg-accent text-on-accent rounded">Back to Tournaments</Link>
        </div>
      </div>
    )
  }

  if (!tournament) return null

  const isRegistered = !!tournament.user_registration
  const isOrganizer = tournament.organizer_id === accessToken // simplified
  const canRegister = tournament.status === 'registration_open' && !tournament.user_registration
  const isFull = tournament.participant_count >= tournament.max_participants

  const formatCurrency = (cents: number) => cents > 0 ? `$${(cents / 100).toFixed(2)}` : 'Free'
  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/tournaments" className="text-text-muted hover:text-text">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <span className="text-xl font-bold text-text">Tournaments</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/tournaments" className="text-text-muted hover:text-text">All Tournaments</Link>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {/* Tournament Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-text">{tournament.name}</h1>
                <span className={`px-3 py-1 rounded text-sm font-medium ${{
                  upcoming: 'bg-accent/10 text-accent border-accent',
                  registration_open: 'bg-success/10 text-success border-success',
                  registration_closed: 'bg-warning/10 text-warning border-warning',
                  in_progress: 'bg-accent/10 text-accent border-accent',
                  completed: 'bg-text-muted/10 text-text-muted border-text-muted',
                  cancelled: 'bg-danger/10 text-danger border-danger',
                }[tournament.status] || 'bg-surface'}`}>
                  {statusLabels[tournament.status] || tournament.status}
                </span>
                <span className="px-2 py-1 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium">
                  {formatLabels[tournament.format] || tournament.format}
                </span>
              </div>
              <p className="text-text-muted mb-4">{tournament.description || 'No description provided.'}</p>
              <div className="flex flex-wrap items-center gap-6 text-sm text-text-muted">
                <span><strong>Format:</strong> {formatLabels[tournament.format] || tournament.format}</span>
                <span><strong>Time:</strong> {tournament.time_control}</span>
                <span><strong>Max:</strong> {tournament.max_participants} players</span>
                <span><strong>Rating:</strong> {tournament.min_rating}-{tournament.max_rating}</span>
                {tournament.prize_pool_cents > 0 && (
                  <span className="text-success font-medium">Prize: ${(tournament.prize_pool_cents / 100).toFixed(2)}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`px-3 py-1 rounded text-sm font-medium ${
                tournament.status === 'upcoming' ? 'bg-accent/10 text-accent border-accent' :
                tournament.status === 'registration_open' ? 'bg-success/10 text-success border-success' :
                tournament.status === 'registration_closed' ? 'bg-warning/10 text-warning border-warning' :
                tournament.status === 'in_progress' ? 'bg-accent/10 text-accent border-accent' :
                tournament.status === 'completed' ? 'bg-text-muted/10 text-text-muted border-text-muted' :
                'bg-danger/10 text-danger border-danger'
              }`}>
                {statusLabels[tournament.status] || tournament.status}
              </span>
              <span className="text-text-muted">
                Starts: {new Date(tournament.start_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
              {tournament.registration_closes_at && (
                <span className="text-text-muted">
                  Reg. closes: {new Date(tournament.registration_closes_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-text-muted">Players:</span>
                <span className="font-medium">{tournament.participant_count} / {tournament.max_participants}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-text-muted">Rounds:</span>
                <span className="font-medium">{tournament.current_round || 0} / {tournament.round_count}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-text-muted">Format:</span>
                <span className="font-medium">{formatLabels[tournament.format] || tournament.format}</span>
              </div>
              {tournament.prize_pool_cents > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-text-muted">Prize:</span>
                  <span className="font-medium text-success">${(tournament.prize_pool_cents / 100).toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 mt-4">
              {tournament.user_registration && tournament.user_registration.status === 'registered' && (
                <span className="px-4 py-2 bg-success/10 text-success rounded-md font-medium">
                  Registered • Seed: {tournament.user_registration.seed || 'TBD'}
                </span>
              )}
              {canRegister && !tournament.user_registration && !isFull && (
                <button
                  onClick={() => setActiveTab('register')}
                  className="px-6 py-2 bg-success text-white rounded-md font-medium hover:bg-success/90 transition-colors"
                >
                  Register Now
                </button>
              )}
              {isFull && !tournament.user_registration && (
                <span className="px-4 py-2 bg-warning/10 text-warning rounded-md font-medium">Tournament Full</span>
              )}
              {tournament.status === 'in_progress' && (
                <Link href={`/tournaments/${tournament.id}/play`} className="px-6 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover">
                  Play Current Round
                </Link>
              )}
              {tournament.status === 'completed' && (
                <span className="px-4 py-2 bg-text-muted/10 text-text-muted rounded-md font-medium">Completed</span>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border mb-6" role="tablist">
            {[
              { id: 'info', label: 'Info' },
              { id: 'standings', label: 'Standings' },
              { id: 'pairings', label: 'Pairings' },
              { id: 'register', label: 'Register' },
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-accent text-accent'
                    : 'border-transparent text-text-muted hover:text-text'
                }`}
              >
                {tab.label}
              </button>
            )}
          </div>

          {activeTab === 'info' && (
            <div className="space-y-6">
              {/* Tournament Details */}
              <div className="bg-surface border border-border rounded-xl p-6">
                <h3 className="text-lg font-bold text-text mb-4">Tournament Details</h3>
                <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div><dt className="text-text-muted">Format</dt><dd className="font-medium text-text">{formatLabels[tournament.format] || tournament.format}</dd></div>
                  <div><dt className="text-text-muted">Time Control</dt><dd className="font-medium text-text">{tournament.time_control}</dd></div>
                  <div><dt className="text-text-muted">Max Players</dt><dd className="font-medium text-text">{tournament.max_participants}</dd></div>
                  <div><dt className="text-text-muted">Rating Range</dt><dd className="font-medium text-text">{tournament.min_rating} - {tournament.max_rating}</dd></div>
                  <div><dt className="text-text-muted">Rounds</dt><dd className="font-medium text-text">{tournament.round_count}</dd></div>
                  <div><dt className="text-text-muted">Pairing Method</dt><dd className="font-medium text-text">{tournament.pairing_method || 'Swiss'}</dd></div>
                  <div><dt className="text-text-muted">Starts</dt><dd className="font-medium text-text">{formatDate(tournament.start_at)}</dd></div>
                  <div><dt className="text-text-muted">Registration Opens</dt><dd className="font-medium text-text">{formatDate(tournament.registration_opens_at)}</dd></div>
                  {tournament.registration_closes_at && <div><dt className="text-text-muted">Registration Closes</dt><dd className="font-medium text-text">{formatDate(tournament.registration_closes_at)}</dd></div>}
                  {tournament.prize_pool_cents > 0 && <div><dt className="text-text-muted">Prize Pool</dt><dd className="font-medium text-success">${(tournament.prize_pool_cents / 100).toFixed(2)}</dd></div>}
                </dl>
              </div>

              {tournament.description && (
                <div className="bg-surface border border-border rounded-xl p-6">
                  <h3 className="text-lg font-bold text-text mb-3">Description</h3>
                  <p className="text-text-muted whitespace-pre-wrap">{tournament.description}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'standings' && (
            <div className="bg-surface border border-border rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-surface-elevated border-b border-border">
                      <th className="px-4 py-3 text-left text-text-muted text-sm">Rank</th>
                      <th className="px-4 py-3 text-left text-text-muted text-sm">Player</th>
                      <th className="px-4 py-3 text-right text-text-muted text-sm">Rating</th>
                      <th className="px-4 py-3 text-right text-text-muted text-sm">Score</th>
                      <th className="px-4 py-3 text-right text-text-muted text-sm">W</th>
                      <th className="px-4 py-3 text-right text-text-muted text-sm">D</th>
                      <th className="px-4 py-3 text-right text-text-muted text-sm">L</th>
                      <th className="px-4 py-3 text-right text-text-muted text-sm">Buchholz</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.length === 0 ? (
                      <tr><td colSpan={8} className="px-4 py-8 text-center text-text-muted">No standings yet</td></tr>
                    ) : (
                      standings.map((standing: any, i: number) => (
                        <tr key={standing.user_id} className="border-t border-border hover:bg-surface-elevated/50">
                          <td className="px-4 py-3 font-bold text-text">{i + 1}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent text-sm font-bold">
                                {standing.profile?.username?.[0]?.toUpperCase() || '?'}
                              </div>
                              <span className="font-medium text-text">{standing.profile?.username}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-text">{standing.rating_at_start || 0}</td>
                          <td className="px-4 py-3 text-right font-bold text-accent">{standing.score}</td>
                          <td className="px-4 py-3 text-right text-text-muted">{standing.wins || 0}</td>
                          <td className="px-4 py-3 text-right text-text-muted">{standing.draws || 0}</td>
                          <td className="px-4 py-3 text-right text-text-muted">{standing.losses || 0}</td>
                          <td className="px-4 py-3 text-right text-text-muted">{standing.buchholz || 0}</td>
                        </tr>
                      ))}
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'pairings' && (
              <div className="space-y-4">
                {rounds.length === 0 ? (
                  <div className="text-center py-12 bg-surface border border-border rounded-xl">
                    <p className="text-text-muted">No rounds generated yet</p>
                  </div>
                ) : (
                  rounds.map(round => (
                    <div key={round.id} className="bg-surface border border-border rounded-xl p-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-text">Round {round.round_number} ({round.status})</h3>
                        {round.status === 'pairing' && tournament.organizer_id === accessToken && (
                          <button className="px-3 py-1 bg-accent text-on-accent rounded text-sm hover:bg-accent-hover">Publish Pairings</button>
                        )}
                      </div>
                      <div className="space-y-2">
                        {(round.pairings || []).map((pairing: any) => (
                          <div key={pairing.id} className="flex items-center justify-between p-3 bg-bg rounded-lg border border-border">
                            <div className="flex items-center gap-3 w-1/2">
                              <span className="font-mono text-text font-medium w-8 text-right">{pairing.board_number}.</span>
                              <div className="flex items-center gap-2">
                                {pairing.white ? (
                                  <>
                                    <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent text-sm font-bold">
                                      {pairing.white.username[0].toUpperCase()}
                                    </>
                                    <div>
                                      <p className="font-medium text-text">{pairing.white.username}</p>
                                      <p className="text-text-muted text-xs">{pairing.white.rating_blitz}</p>
                                    </div>
                                  </>
                                ) : (
                                  <span className="text-text-muted">BYE</span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 w-1/2 text-right">
                              {pairing.result !== 'unfinished' && (
                                <span className={`px-2 py-1 rounded text-xs font-medium ${pairing.result === 'white_win' ? 'bg-success/10 text-success' : pairing.result === 'black_win' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                                  {pairing.result === 'white_win' ? '1-0' : pairing.result === 'black_win' ? '0-1' : '½-½'}
                                </span>
                              )}
                              <div className="flex items-center gap-2">
                                {pairing.black ? (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <div>
                                        <p className="font-medium text-text text-right">{pairing.black.username}</p>
                                        <p className="text-text-muted text-xs">{pairing.black.rating_blitz}</p>
                                      </div>
                                      <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent text-sm font-bold">
                                        {pairing.black.username[0].toUpperCase()}
                                      </div>
                                    </>
                                  </>
                                ) : (
                                  <span className="text-text-muted">BYE</span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                        {round.pairings.length === 0 && (
                          <p className="text-text-muted text-center py-4">No pairings generated yet</p>
                        )}
                      </div>
                    </div>
                  ))}
                )}
              </div>
            )}

            {activeTab === 'register' && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-surface border border-border rounded-xl p-8 text-center">
                  <h2 className="text-2xl font-bold text-text mb-2">Register for Tournament</h2>
                  <p className="text-text-muted mb-6">Confirm your registration for <strong>{tournament.name}</strong></p>
                  <div className="space-y-4 text-left max-w-md mx-auto">
                    <div className="bg-bg p-4 rounded-lg border border-border">
                      <p className="font-medium text-text">Tournament: {tournament.name}</p>
                      <p className="text-text-muted text-sm">Format: {formatLabels[tournament.format] || tournament.format}</p>
                      <p className="text-text-muted text-sm">Time Control: {tournament.time_control}</p>
                      <p className="text-text-muted text-sm">Starts: {formatDate(tournament.start_at)}</p>
                    </div>
                    <button
                      className="w-full py-3 bg-success text-white rounded-lg font-semibold text-lg hover:bg-success/90 transition-colors"
                    >
                      Confirm Registration
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}