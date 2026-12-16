'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Chess } from 'chess.js'
import { Chessboard } from 'chessboardjsx'
import { useSocket } from '@/hooks/useSocket'

interface Annotation {
  id: string
  move_id: string
  annotation_type: string
  comment: string
  suggested_move_uci: string | null
  created_at: string
}

export default function MentorObservePage() {
  const params = useParams()
  const sessionId = params.sessionId as string
  const router = useRouter()

  const [game] = useState(() => new Chess())
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  const { gameState, connected, makeMove, addAnnotation } = useSocket(null, accessToken)

  useEffect(() => {
    if (!sessionId) return

    // Fetch session and annotations
    fetch(`/api/mentor/sessions/${sessionId}`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Session not found')
        return res.json()
      })
      .then(data => {
        if (data.session?.game_id) {
          // Load game
          fetch(`/api/games?id=${data.session.game_id}`, {
            headers: { Authorization: `Bearer ${accessToken}` }
          })
            .then(r => r.json())
            .then(r => {
              if (r.game) {
                game.load(r.game.current_fen)
                setLoading(false)
              }
            })
        }

        if (data.annotations) {
          setAnnotations(data.annotations)
        }
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [sessionId, accessToken])

  // Join mentor session for real-time updates
  useEffect(() => {
    if (sessionId && connected) {
      // The useSocket hook handles mentor:join
    }
  }, [sessionId, connected])

  const handleAddAnnotation = (moveId: string, type: string, comment: string, suggestedMoveUci?: string) => {
    addAnnotation({ sessionId, moveId, type, comment, suggestedMoveUci })
    setAnnotations(prev => [...prev, {
      id: `temp-${Date.now()}`,
      move_id: moveId,
      annotation_type: type,
      comment,
      suggested_move_uci: suggestedMoveUci || null,
      created_at: new Date().toISOString(),
    }])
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
          <button onClick={() => router.push('/mentor')} className="px-4 py-2 bg-accent text-on-accent rounded">
            Back to Dashboard
          </button>
        </div>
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
          <span className="px-2 py-1 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium">MENTOR VIEW</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/mentor" className="text-text-muted hover:text-text">Dashboard</Link>
        </nav>
      </header>

      {/* Game Area */}
      <main className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 p-4">
        {/* Board */}
        <section className="flex flex-col items-center gap-4">
          <div className="bg-surface-elevated rounded-lg p-4 border border-border shadow-lg">
            <Chessboard
              position={game.fen()}
              orientation={orientation}
              onPieceDrop={() => false} // Read-only for mentor
              customBoardStyle={{
                lightColor: '#f0d9b5',
                darkColor: '#b58863',
                borderWidth: 0,
              }}
              pieceStyle="alpha"
              style={{ width: 480, height: 480 }}
            />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setOrientation(o => o === 'white' ? 'black' : 'white')} className="px-3 py-1 bg-surface border border-border rounded-md text-sm hover:bg-surface-elevated">
              Flip Board
            </button>
          </div>
        </section>

        {/* Sidebar - Mentor Tools */}
        <aside className="w-full md:w-80 bg-surface border border-border rounded-xl p-4">
          {/* Connection Status */}
          <div className="flex items-center gap-2 mb-4 p-2 bg-bg rounded-lg">
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-success' : 'bg-danger'}`} />
            <span className="text-sm text-text-muted">{connected ? 'Live' : 'Connecting...'}</span>
          </div>

          {/* Current Move Annotation */}
          <div className="mb-4">
            <h3 className="font-semibold text-text mb-2">Annotate Current Position</h3>
            <AnnotationForm onSubmit={handleAddAnnotation} />
          </div>

          {/* Annotations List */}
          <div className="space-y-2">
            <h3 className="font-semibold text-text mb-2">Annotations</h3>
            {annotations.length === 0 ? (
              <p className="text-text-muted text-sm text-center py-4">No annotations yet</p>
            ) : (
              <div className="max-h-64 overflow-y-auto">
                {annotations.map((ann) => (
                  <AnnotationCard key={ann.id} annotation={ann} />
                ))}
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  )
}

// Annotation form component
function AnnotationForm({ onSubmit }: { onSubmit: (moveId: string, type: string, comment: string, suggestedMoveUci?: string) => void }) {
  const [type, setType] = useState<string>('mistake')
  const [comment, setComment] = useState('')
  const [suggestedMove, setSuggestedMove] = useState('')

  const types = [
    { value: 'blunder', label: 'Blunder', color: 'bg-red-500' },
    { value: 'mistake', label: 'Mistake', color: 'bg-orange-500' },
    { value: 'inaccuracy', label: 'Inaccuracy', color: 'bg-yellow-500' },
    { value: 'good_move', label: 'Good Move', color: 'bg-green-500' },
    { value: 'alternative', label: 'Alternative', color: 'bg-blue-500' },
    { value: 'explanation', label: 'Explanation', color: 'bg-purple-500' },
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return
    // Current move ID would come from the game state
    onSubmit('current', type, comment, suggestedMove || undefined)
    setComment('')
    setSuggestedMove('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-text-muted mb-1">Type</label>
        <div className="flex flex-wrap gap-2">
          {types.map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              className={`px-3 py-1 rounded text-xs font-medium ${type === t.value ? t.color + ' text-white' : 'bg-surface border border-border text-text'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-text-muted mb-1">Comment</label>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 bg-bg border border-border rounded-md text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="Explain the move..."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-text-muted mb-1">Suggested Move (UCI)</label>
        <input
          value={suggestedMove}
          onChange={e => setSuggestedMove(e.target.value)}
          className="w-full px-3 py-2 bg-bg border border-border rounded-md text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="e.g., e2e4"
        />
      </div>
      <button type="submit" className="w-full py-2 bg-mentor-accent text-white rounded-md font-medium hover:opacity-90 transition-opacity">
        Add Annotation
      </button>
    </form>
  )
}

// Annotation card component
function AnnotationCard({ annotation }: { annotation: Annotation }) {
  const typeColors: Record<string, string> = {
    blunder: 'bg-red-500/20 border-red-500',
    mistake: 'bg-orange-500/20 border-orange-500',
    inaccuracy: 'bg-yellow-500/20 border-yellow-500',
    good_move: 'bg-green-500/20 border-green-500',
    alternative: 'bg-blue-500/20 border-blue-500',
    explanation: 'bg-purple-500/20 border-purple-500',
  }

  const typeLabels: Record<string, string> = {
    blunder: '💥 Blunder',
    mistake: '⚠️ Mistake',
    inaccuracy: '📝 Inaccuracy',
    good_move: '✨ Good Move',
    alternative: '🔄 Alternative',
    explanation: '💡 Explanation',
  }

  return (
    <div className={`p-3 rounded-lg border ${typeColors[annotation.annotation_type] || 'bg-surface'}`}>
      <div className="flex items-start gap-2">
        <span className="text-lg">{typeLabels[annotation.annotation_type] || annotation.annotation_type}</span>
        <span className="text-text-muted text-xs ml-auto">{new Date(annotation.created_at).toLocaleTimeString()}</span>
      </div>
      <p className="mt-2 text-text text-sm">{annotation.comment}</p>
      {annotation.suggested_move_uci && (
        <p className="mt-1 text-xs text-text-muted font-mono">Suggested: {annotation.suggested_move_uci}</p>
      )}
    </div>
  )
}