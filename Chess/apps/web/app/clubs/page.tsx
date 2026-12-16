'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { FeedCard } from '@/components/FeedCard'

interface Club {
  id: string
  name: string
  description: string
  owner_id: string
  is_private: boolean
  avatar_url: string | null
  banner_url: string | null
  member_count: number
  created_at: string
  owner: {
    username: string
    avatar_url: string | null
    rating_blitz: number
  }
}

export default function ClubsPage() {
  const router = useRouter()
  const [clubs, setClubs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [newClub, setNewClub] = useState({ name: '', description: '', isPrivate: false })

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  useEffect(() => {
    fetchClubs()
  }, [])

  const fetchClubs = async () => {
    if (!accessToken) {
      router.push('/login')
      return
    }

    try {
      setLoading(true)
      const res = await fetch(`/api/clubs?limit=50`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (!res.ok) throw new Error('Failed to fetch clubs')
      const { clubs } = await res.json()
      setClubs(clubs || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clubs')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newClub.name.trim()) return

    try {
      const res = await fetch('/api/clubs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(newClub),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create club')
      }
      const { club } = await res.json()
      router.push(`/clubs/${club.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create club')
    }
  }

  const handleJoinClub = async (clubId: string) => {
    try {
      const res = await fetch(`/api/clubs/${clubId}/members`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to join club')
      }
      fetchClubs()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join club')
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
          <Link href="/clubs" className="text-accent font-medium">Clubs</Link>
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent font-bold">
            U
          </div>
        </nav>
      </header>

      <main className="flex-1 px-4 py-8 max-w-6xl mx-auto w-full">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-text">Clubs</h1>
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover transition-colors"
          >
            Create Club
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-danger/10 border border-danger text-danger rounded-lg">
            {error}
          </div>
        )}

        {/* Create Club Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-surface border border-border rounded-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold text-text mb-4">Create New Club</h2>
              <form onSubmit={handleCreateClub} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-1">Club Name</label>
                  <input
                    type="text"
                    value={newClub.name}
                    onChange={e => setNewClub({ ...newClub, name: e.target.value })}
                    className="w-full px-4 py-2 bg-bg border border-border rounded-md text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                    placeholder="Enter club name (3-50 chars)"
                    required
                    maxLength={50}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-1">Description (optional)</label>
                  <textarea
                    value={newClub.description}
                    onChange={e => setNewClub({ ...newClub, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 bg-bg border border-border rounded-md text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                    placeholder="What's this club about?"
                    maxLength={500}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPrivate"
                    checked={newClub.isPrivate}
                    onChange={e => setNewClub({ ...newClub, isPrivate: e.target.checked })}
                    className="w-4 h-4 accent-accent"
                  />
                  <label htmlFor="isPrivate" className="text-sm text-text-muted">Private club (invite only)</label>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="flex-1 py-2 bg-surface border border-border rounded-md text-text font-medium hover:bg-surface-elevated"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover transition-colors"
                  >
                    Create Club
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {clubs.length === 0 ? (
            <div className="col-span-full text-center py-16 bg-surface border border-border rounded-xl">
              <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="text-lg font-medium text-text mb-2">No clubs yet</h3>
              <p className="text-text-muted mb-6">Be the first to create a club!</p>
              <button
                onClick={() => setShowCreate(true)}
                className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover"
              >
                Create Your First Club
              </button>
            </div>
          ) : (
            clubs.map(club => (
              <Link
                key={club.id}
                href={`/clubs/${club.id}`}
                className="bg-surface border border-border rounded-xl p-4 hover:border-accent/50 transition-colors flex flex-col h-full"
              >
                <div className="flex items-start gap-3 mb-3">
                  {club.avatar_url ? (
                    <img src={club.avatar_url} alt={club.name} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-on-accent text-xl font-bold">
                      {club.name[0].toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-text truncate">{club.name}</h3>
                    {club.is_private && (
                      <span className="px-2 py-0.5 bg-warning/10 text-warning rounded text-xs font-medium">Private</span>
                    )}
                  </div>
                </div>
                <p className="text-text-muted text-sm line-clamp-2 mb-3">{club.description || 'No description'}</p>
                <div className="flex items-center gap-4 text-sm text-text-muted mt-auto">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                    <span>{club.member_count}</span>
                  </span>
                  <span className="text-text-muted">Created {new Date(club.created_at).toLocaleDateString()}</span>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex gap-2">
                  <Link
                    href={`/clubs/${club.id}`}
                    className="flex-1 py-2 px-3 bg-accent text-on-accent rounded-md text-sm font-medium text-center hover:bg-accent-hover transition-colors"
                  >
                    View Club
                  </Link>
                  <button
                    onClick={() => handleJoinClub(club.id)}
                    className="flex-1 py-2 bg-surface border border-border rounded-md text-sm text-text hover:bg-surface-elevated"
                  >
                    Join
                  </button>
                </div>
              </Link>
            ))}
          )}
        </div>
      </main>
    </div>
  )
}