'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useSocket } from '@/hooks/useSocket'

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
    title: string | null
  }
  user_role: string | null
  is_member: boolean
  events: Array<{
    id: string
    title: string
    description: string
    event_type: string
    start_at: string
    end_at: string | null
    max_participants: number | null
    is_private: boolean
  }>
}

interface Member {
  user_id: string
  role: string
  joined_at: string
  profile: {
    username: string
    avatar_url: string | null
    rating_blitz: number
    title: string | null
    is_mentor: boolean
  }
}

interface ChatMessage {
  id: string
  club_id: string
  user_id: string
  text: string
  created_at: string
  user: {
    username: string
    avatar_url: string | null
    rating_blitz: number
  }
}

export default function ClubPage() {
  const params = useParams()
  const clubId = params.id as string
  const router = useRouter()

  const [club, setClub] = useState<Club | null>(null)
  const [members, setMembers] = useState<any[]>([])
  const [messages, setMessages] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'overview' | 'members' | 'chat' | 'events'>('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [chatInput, setChatInput] = useState('')

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  const { connected, sendChatMessage } = useSocket(clubId, accessToken)

  // Fetch club data
  useEffect(() => {
    if (!clubId) return

    const fetchClub = async () => {
      try {
        setLoading(true)
        const res = await fetch(`/api/clubs/${clubId}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) throw new Error('Club not found')
        const { club } = await res.json()
        setClub(club)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load club')
      } finally {
        setLoading(false)
      }
    }

    fetchClub()
  }, [clubId, accessToken])

  // Fetch members
  useEffect(() => {
    if (!clubId || !accessToken) return

    const fetchMembers = async () => {
      try {
        const res = await fetch(`/api/clubs/${clubId}/members?limit=100`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) return
        const { members } = await res.json()
        setMembers(members || [])
      } catch (err) {
        console.error('Failed to fetch members:', err)
      }
    }

    fetchMembers()
  }, [clubId, accessToken])

  // Socket.IO for chat
  useEffect(() => {
    if (!clubId || !accessToken) return

    // We'll use the same socket connection but for club chat
    // For now, poll for messages
    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/clubs/${clubId}/chat?limit=50`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) return
        const { messages } = await res.json()
        setMessages(messages || [])
      } catch (err) {
        console.error('Failed to fetch messages:', err)
      }
    }

    fetchMessages()
    const interval = setInterval(fetchMessages, 5000)
    return () => clearInterval(interval)
  }, [clubId, accessToken])

  // Fetch events
  useEffect(() => {
    if (!clubId || !accessToken) return

    const fetchEvents = async () => {
      try {
        const res = await fetch(`/api/clubs/${clubId}/events?limit=10`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) return
        const { events } = await res.json()
        setEvents(events || [])
      } catch (err) {
        console.error('Failed to fetch events:', err)
      }
    }

    fetchEvents()
  }, [clubId, accessToken])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || !connected) return

    fetch(`/api/clubs/${clubId}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ text: chatInput.trim() }),
    }).then(() => setChatInput(''))
  }

  const handleJoin = async () => {
    if (!club || !accessToken) return

    try {
      const res = await fetch(`/api/clubs/${clubId}/members`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to join club')
      }
      setClub(prev => prev ? { ...prev, is_member: true } : null)
    } catch (err) {
      console.error('Failed to join club:', err)
    }
  }

  const handleLeave = async () => {
    if (!club || !accessToken) return

    try {
      const res = await fetch(`/api/clubs/${clubId}/members?userId=me`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to leave club')
      }
      setClub(prev => prev ? { ...prev, is_member: false } : null)
    } catch (err) {
      console.error('Failed to leave club:', err)
    }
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
          <Link href="/clubs" className="px-4 py-2 bg-accent text-on-accent rounded">
            Back to Clubs
          </Link>
        </div>
      </div>
    )
  }

  if (!club) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <p className="text-text-muted">Club not found</p>
      </div>
    )
  }

  const isOwner = club.user_role === 'owner'
  const isAdmin = club.user_role === 'admin' || club.user_role === 'moderator'
  const canManage = isOwner || club.user_role === 'admin'

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/clubs" className="text-text-muted hover:text-text">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="flex items-center gap-2">
            {club.avatar_url ? (
              <img src={club.avatar_url} alt={club.name} className="w-8 h-8 rounded-full" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent font-bold">
                {club.name[0].toUpperCase()}
              </div>
            )}
            <span className="text-xl font-bold text-text">{club.name}</span>
            {club.is_private && (
              <span className="px-2 py-0.5 bg-warning/10 text-warning rounded text-xs font-medium">Private</span>
            )}
          </div>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/clubs" className="text-text-muted hover:text-text">Clubs</Link>
          <span className="text-text-muted">/</span>
          <span className="text-text font-medium">{club.name}</span>
        </nav>
      </header>

      {/* Club Banner */}
      {club.banner_url && (
        <div className="h-40 w-full relative">
          <img src={club.banner_url} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/80 to-transparent" />
        </div>
      )}

      {/* Club Info */}
      <div className="px-4 py-4 bg-bg border-b border-border">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4">
            <span className="text-text-muted text-sm">{club.member_count} members</span>
            <span className="text-text-muted text-sm">Created {new Date(club.created_at).toLocaleDateString()}</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {!club.is_member ? (
              <button
                onClick={handleJoin}
                className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover transition-colors"
              >
                Join Club
              </button>
            ) : (
              <>
                <Link
                  href={`/clubs/${club.id}/chat`}
                  className="px-4 py-2 bg-mentor-accent text-white rounded-md font-medium hover:opacity-90 transition-colors"
                >
                  Chat
                </Link>
                <button
                  onClick={handleLeave}
                  className="px-4 py-2 bg-surface border border-border rounded-md text-text hover:bg-surface-elevated"
                >
                  Leave Club
                </button>
                {canManage && (
                  <Link
                    href={`/clubs/${clubId}/settings`}
                    className="px-4 py-2 bg-surface border border-border rounded-md text-text hover:bg-surface-elevated"
                  >
                    Settings
                  </Link>
                )}
              </>
            )}
          </div>
        </div>

        {/* Description */}
        {club.description && (
          <div className="px-4 py-4 bg-bg border-b border-border">
            <p className="text-text-muted max-w-6xl mx-auto">{club.description}</p>
          </div>
        )}

        {/* Tabs */}
        <nav className="flex border-b border-border bg-surface px-4" role="tablist">
          {[
            { id: 'overview', label: 'Overview', icon: 'home' },
            { id: 'members', label: 'Members', icon: 'users' },
            { id: 'chat', label: 'Chat', icon: 'message' },
            { id: 'events', label: 'Events', icon: 'calendar' },
          ].map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Tab Content */}
        <main className="flex-1 max-w-6xl mx-auto w-full p-4">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* About */}
              <div className="bg-surface border border-border rounded-xl p-6">
                <h2 className="text-lg font-bold text-text mb-4">About</h2>
                <p className="text-text-muted">{club.description || 'No description yet.'}</p>
                <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-text-muted">Owner</p>
                    <p className="font-medium text-text">{club.owner.username}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Members</p>
                    <p className="font-medium text-text">{club.member_count}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Created</p>
                    <p className="font-medium text-text">{new Date(club.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Type</p>
                    <p className="font-medium text-text">{club.is_private ? 'Private' : 'Public'}</p>
                  </div>
                </div>
              </div>

              {/* Upcoming Events */}
              {events.length > 0 && (
                <div className="bg-surface border border-border rounded-xl p-6">
                  <h2 className="text-lg font-bold text-text mb-4">Upcoming Events</h2>
                  <div className="space-y-3">
                    {events.slice(0, 3).map(event => (
                      <Link
                        key={event.id}
                        href={`/clubs/${clubId}/events/${event.id}`}
                        className="flex items-center justify-between p-3 bg-bg rounded-lg border border-border hover:border-accent/50 transition-colors"
                      >
                        <div>
                          <h4 className="font-medium text-text">{event.title}</h4>
                          <p className="text-text-muted text-sm">{event.description || 'No description'}</p>
                          <p className="text-text-muted text-xs">
                            {new Date(event.start_at).toLocaleString()} • {event.event_type}
                          </p>
                        </div>
                        <span className="px-2 py-1 bg-accent/10 text-accent rounded text-xs font-medium">
                          {event.event_type}
                        </span>
                      </Link>
                    ))}
                  </div>
                  {events.length > 3 && (
                    <Link
                      href={`/clubs/${clubId}/events`}
                      className="mt-4 inline-block px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover"
                    >
                      View All Events
                    </Link>
                  )}
                </div>
              )}
            )}

          {activeTab === 'members' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-text">Members ({club.member_count})</h2>
                <input
                  type="text"
                  placeholder="Search members..."
                  className="px-3 py-2 bg-surface border border-border rounded-md text-sm w-64"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {members.map(member => (
                  <Link
                    key={member.user_id}
                    href={`/profile/${member.profile.username}`}
                    className="bg-surface border border-border rounded-xl p-4 hover:border-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-on-accent font-bold">
                        {member.profile.avatar_url ? (
                          <img src={member.profile.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                        ) : (
                          member.profile.username[0].toUpperCase()
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-text truncate">{member.profile.username}</p>
                        <p className="text-text-muted text-sm">Rating: {member.profile.rating_blitz}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        member.role === 'owner' ? 'bg-accent/10 text-accent' :
                        member.role === 'admin' ? 'bg-warning/10 text-warning' :
                        member.role === 'moderator' ? 'bg-mentor-accent/10 text-mentor-accent' :
                        'bg-surface'
                      }`}>
                        {member.role}
                      </span>
                    </div>
                    <div className="text-text-muted text-xs">
                      Joined {new Date(member.joined_at).toLocaleDateString()}
                    </div>
                  </Link>
                ))}
              </div>
            )}

          {activeTab === 'chat' && (
            <div className="flex flex-col h-[calc(100vh-200px)]">
              <div className="flex-1 overflow-y-auto space-y-4 p-4">
                {messages.length === 0 ? (
                  <div className="text-center py-12 text-text-muted">
                    <svg className="w-12 h-12 mx-auto text-text-muted mb-3" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm4-8H7V6h10v2z" />
                    </svg>
                    <p className="text-text-muted">No messages yet. Be the first to say hello!</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} className="flex gap-3 mb-4">
                      <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent text-sm font-bold">
                        {msg.user.username[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-text">{msg.user.username}</span>
                          <span className="text-text-muted text-xs">{new Date(msg.created_at).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-text text-sm">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                )}

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-border bg-surface">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 bg-bg border border-border rounded-md text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                    disabled={!connected}
                    maxLength={1000}
                  />
                  <button
                    type="submit"
                    disabled={!connected || !chatInput.trim()}
                    className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
                  >
                    Send
                  </button>
                </div>
              </form>
            )}

          {activeTab === 'events' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-text">Events</h2>
                {canManage && (
                  <Link
                    href={`/clubs/${clubId}/events/new`}
                    className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover"
                  >
                    Create Event
                  </Link>
                )}
              </div>
              {events.length === 0 ? (
                <div className="text-center py-12 bg-surface border border-border rounded-xl">
                  <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <h3 className="text-lg font-medium text-text mb-2">No events yet</h3>
                  <p className="text-text-muted mb-6">Create your first club event!</p>
                  {canManage && (
                    <Link href={`/clubs/${clubId}/events/new`} className="px-4 py-2 bg-accent text-on-accent rounded font-medium hover:bg-accent-hover">
                      Create Event
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {events.map(event => (
                    <Link
                      key={event.id}
                      href={`/clubs/${clubId}/events/${event.id}`}
                      className="bg-surface border border-border rounded-xl p-4 hover:border-accent/50 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          event.event_type === 'tournament' ? 'bg-accent/10 text-accent' :
                          event.event_type === 'lesson' ? 'bg-mentor-accent/10 text-mentor-accent' :
                          event.event_type === 'meetup' ? 'bg-success/10 text-success' :
                          'bg-warning/10 text-warning'
                        }`}>
                          {event.event_type}
                        </span>
                        <span className="text-text-muted text-xs">{event.is_private ? 'Private' : 'Public'}</span>
                      </div>
                      <h3 className="font-semibold text-text mb-1">{event.title}</h3>
                      <p className="text-text-muted text-sm mb-2 line-clamp-2">{event.description || 'No description'}</p>
                      <div className="flex items-center gap-2 text-xs text-text-muted">
                        <span>{new Date(event.start_at).toLocaleString()}</span>
                        {event.max_participants && (
                          <span>• Max {event.max_participants} participants</span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}