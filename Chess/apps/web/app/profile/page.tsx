'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Profile {
  id: string
  username: string
  avatar_url: string | null
  rating_blitz: number
  rating_bullet: number
  rating_rapid: number
  rating_daily: number
  title: string | null
  is_mentor: boolean
  created_at: string
}

interface Stats {
  totalGames: number
  wins: number
  losses: number
  draws: number
  winRate: number
  currentStreak: number
  longestStreak: number
  ratings: {
    blitz: number
    bullet: number
    rapid: number
    daily: number
  }
  timeControlStats: Record<string, { games: number; wins: number }>
}

interface RecentGame {
  id: string
  opponentId: string
  opponentUsername: string
  color: 'white' | 'black'
  timeControl: string
  result: string
  startedAt: string
  endedAt: string | null
}

interface Stream {
  id: string
  game_id: string
  platform: string
  status: string
  stream_url: string
  video_preview_url: string
  created_at: string
  game: {
    id: string
    time_control: string
    status: string
    started_at: string
    ended_at: string | null
  }
}

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentGames, setRecentGames] = useState<any[]>([])
  const [streams, setStreams] = useState<Stream[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'stats' | 'games' | 'streams'>('stats')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const token = document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1]
        if (!token) throw new Error('Not authenticated')

        const [profileRes, statsRes, gamesRes, streamsRes] = await Promise.all([
          fetch('/api/profile/stats?userId=me', { headers: { Authorization: `Bearer ${localStorage.getItem('access_token') || ''}` } }),
          fetch('/api/profile/stats?userId=me', { headers: { Authorization: `Bearer ${localStorage.getItem('access_token') || ''}` } }),
          fetch('/api/profile/games?limit=10', { headers: { Authorization: `Bearer ${localStorage.getItem('access_token') || ''}` } }),
          fetch('/api/profile/streams?limit=5', { headers: { Authorization: `Bearer ${localStorage.getItem('access_token') || ''}` } }),
        ])

        // Since /api/profile/stats returns both profile and stats
        const statsData = await statsRes.json()
        if (statsData.profile) setProfile(statsData.profile)
        if (statsData.stats) setStats(statsData.stats)

        const gamesData = await gamesRes.json()
        if (gamesData.games) setRecentGames(gamesData.games)

        const streamsData = await streamsRes.json()
        if (streamsData.streams) setStreams(streamsData.streams)

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const formatTimeControl = (tc: string) => tc
  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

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

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <p className="text-text-muted">Profile not found</p>
      </div>
    )
  }

  const getResultBadge = (result: string) => {
    const colors: Record<string, string> = {
      white_win: 'bg-success/10 text-success border-success',
      black_win: 'bg-success/10 text-success border-success',
      draw: 'bg-warning/10 text-warning border-warning',
    }
    return colors[result] || 'bg-surface'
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
          <Link href="/play" className="text-text-muted hover:text-text">Play</Link>
          <Link href="/learn" className="text-text-muted hover:text-text">Learn</Link>
          <Link href="/watch" className="text-text-muted hover:text-text">Watch</Link>
          <Link href="/stream" className="text-text-muted hover:text-text">Stream</Link>
          <Link href="/mentor" className="text-text-muted hover:text-text">Mentor</Link>
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent font-bold">
            {profile.username[0].toUpperCase()}
          </div>
        </nav>
      </header>

      <main className="flex-1 px-4 py-8 max-w-4xl mx-auto w-full">
        {/* Profile Header */}
        <div className="bg-surface border border-border rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-accent flex items-center justify-center text-on-accent text-3xl md:text-4xl font-bold">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.username} className="w-full h-full rounded-full" />
              ) : (
                profile.username[0].toUpperCase()
              )}
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-bold text-text">{profile.username}</h1>
              {profile.title && (
                <p className="text-accent font-medium">{profile.title}</p>
              )}
              <p className="text-text-muted mt-1">
                {profile.is_mentor ? 'Mentor • ' : ''}
                Member since {new Date(profile.created_at).getFullYear()}
              </p>
              <div className="flex gap-2 mt-4 flex-wrap">
                <span className="px-3 py-1 bg-blitz/10 text-blitz rounded-full text-sm font-medium">
                  Blitz: {stats?.ratings.blitz || 800}
                </span>
                <span className="px-3 py-1 bg-bullet/10 text-bullet rounded-full text-sm font-medium">
                  Bullet: {stats?.ratings.bullet || 800}
                </span>
                <span className="px-3 py-1 bg-rapid/10 text-rapid rounded-full text-sm font-medium">
                  Rapid: {stats?.ratings.rapid || 800}
                </span>
                {profile.is_mentor && (
                  <span className="px-3 py-1 bg-mentor-accent/10 text-mentor-accent rounded-full text-sm font-medium">
                    Mentor
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid sm:grid-cols-4 gap-4 mb-8">
              <StatCard
                label="Games Played"
                value={stats.totalGames}
                icon="game"
              />
              <StatCard
                label="Wins"
                value={stats.wins}
                color="success"
                icon="win"
              />
              <StatCard
                label="Win Rate"
                value={`${stats.winRate}%`}
                color="accent"
                icon="rate"
              />
              <StatCard
                label="Current Streak"
                value={stats.currentStreak}
                color="warning"
                icon="streak"
              />
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-border mb-6" role="tablist">
            {[
              { id: 'stats', label: 'Overview' },
              { id: 'games', label: 'Games' },
              { id: 'streams', label: 'Streams' },
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-accent text-accent'
                    : 'border-transparent text-text-muted hover:text-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'stats' && stats && (
            <div className="space-y-6">
              {/* Time Control Breakdown */}
              <div className="bg-surface border border-border rounded-xl p-6">
                <h3 className="text-lg font-bold text-text mb-4">Performance by Time Control</h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Object.entries(stats.timeControlStats).map(([tc, data]) => (
                    <div key={tc} className="bg-bg rounded-lg p-4">
                      <p className="text-text-muted text-sm mb-1">{tc}</p>
                      <p className="text-2xl font-bold text-text">{data.games} games</p>
                      <p className="text-sm text-text-muted">
                        {data.games > 0
                          ? `${((data.wins / data.games) * 100).toFixed(1)}% win rate`
                          : 'No games'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Streaks */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-surface border border-border rounded-xl p-6">
                  <p className="text-text-muted text-sm mb-1">Current Streak</p>
                  <p className="text-3xl font-bold text-success">{stats.currentStreak}</p>
                  <p className="text-text-muted text-sm">consecutive wins</p>
                </div>
                <div className="bg-surface border border-border rounded-xl p-6">
                  <p className="text-text-muted text-sm mb-1">Longest Streak</p>
                  <p className="text-3xl font-bold text-accent">{stats.longestStreak}</p>
                  <p className="text-text-muted text-sm">consecutive wins</p>
                </div>
              </div>

              {/* Rating Progress (placeholder for chart) */}
              <div className="bg-surface border border-border rounded-xl p-6">
                <h3 className="text-lg font-bold text-text mb-4">Rating Progress</h3>
                <div className="bg-bg rounded-lg p-4 text-center text-text-muted">
                  Rating history chart coming soon
                </div>
              </div>
            </div>
          )}

            {activeTab === 'games' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 mb-4">
                  <select className="px-3 py-2 bg-surface border border-border rounded-md text-sm" defaultValue="all">
                    <option value="all">All Time Controls</option>
                    <option value="1+0">Bullet (1+0)</option>
                    <option value="3+2">Blitz (3+2)</option>
                    <option value="5+3">Blitz (5+3)</option>
                    <option value="10+0">Rapid (10+0)</option>
                    <option value="15+10">Rapid (15+10)</option>
                  </select>
                  <select className="px-3 py-2 bg-surface border border-border rounded-md text-sm" defaultValue="all">
                    <option value="all">All Results</option>
                    <option value="win">Wins</option>
                    <option value="loss">Losses</option>
                    <option value="draw">Draws</option>
                  </select>
                </div>
                {recentGames.length === 0 ? (
                  <div className="text-center py-12 bg-surface border border-border rounded-xl">
                    <p className="text-text-muted">No games played yet</p>
                    <Link href="/play" className="mt-4 inline-block px-4 py-2 bg-accent text-on-accent rounded">
                      Play Your First Game
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {recentGames.map((game: any) => (
                      <Link
                        key={game.id}
                        href={`/replay/${game.id}`}
                        className="bg-surface border border-border rounded-xl p-4 hover:border-accent/50 transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-on-accent font-bold">
                            {game.opponent?.username?.[0]?.toUpperCase() || '?'}
                          </div>
                          <div>
                            <p className="font-medium text-text">{game.opponent?.username || 'Unknown'}</p>
                            <p className="text-text-muted text-sm">
                              {game.myColor} • {game.timeControl} • {game.myResult}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${{
                            win: 'bg-success/10 text-success',
                            loss: 'bg-danger/10 text-danger',
                            draw: 'bg-warning/10 text-warning',
                          }[game.myResult] || 'bg-surface'}`}>
                            {game.myResult}
                          </span>
                          <span className="text-text-muted">{new Date(game.startedAt).toLocaleDateString()}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'streams' && (
              <div className="space-y-4">
                {streams.length === 0 ? (
                  <div className="text-center py-12 bg-surface border border-border rounded-xl">
                    <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    <h3 className="text-lg font-medium text-text mb-2">No streams yet</h3>
                    <p className="text-text-muted mb-4">Start streaming your games to YouTube</p>
                    <Link href="/stream" className="inline-block px-4 py-2 bg-accent text-on-accent rounded">
                      Go Live
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {streams.map((stream: any) => (
                      <Link
                        key={stream.id}
                        href={`/replay/${stream.game_id}`}
                        className="bg-surface border border-border rounded-xl p-4 hover:border-accent/50 transition-colors"
                      >
                        <div className="aspect-video bg-bg rounded-lg mb-3 flex items-center justify-center">
                          {stream.video_preview_url ? (
                            <img src={stream.video_preview_url} alt="Stream preview" className="w-full h-full object-cover rounded" />
                          ) : (
                            <span className="text-text-muted">No preview</span>
                          )}
                        </div>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-text">{stream.game?.time_control}</h4>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            stream.status === 'live' ? 'bg-success/10 text-success' :
                            stream.status === 'ended' ? 'bg-text-muted/10 text-text-muted' :
                            'bg-warning/10 text-warning'
                          }`}>
                            {stream.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-text-muted text-sm">{new Date(stream.created_at).toLocaleDateString()}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  )
}

// Helper component
function StatCard({ label, value, color = 'accent', icon }: { label: string; value: number | string; color?: string; icon?: string }) {
  const colors: Record<string, string> = {
    accent: 'bg-accent/10 text-accent border-accent',
    success: 'bg-success/10 text-success border-success',
    warning: 'bg-warning/10 text-warning border-warning',
    danger: 'bg-danger/10 text-danger border-danger',
  }

  return (
    <div className={`bg-surface border border-border rounded-xl p-5 ${colors[color] || colors.accent}`}>
      <p className="text-text-muted text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold text-text">{value}</p>
    </div>
  )
}