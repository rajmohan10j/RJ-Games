'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Chess } from 'chess.js'
import { Chessboard } from 'chessboardjsx'
import { useSocket } from '@/hooks/useSocket'

interface Move {
  id: string
  game_id: string
  move_number: number
  color: 'white' | 'black'
  san: string
  uci: string
  fen_before: string
  fen_after: string
  clock_white_ms: number | null
  clock_black_ms: number | null
  evaluation_cp: number | null
  best_move_uci: string | null
}

interface Annotation {
  id: string
  mentor_session_id: string
  move_id: string
  annotation_type: string
  comment: string
  suggested_move_uci: string | null
  created_at: string
}

interface Game {
  id: string
  white_id: string | null
  black_id: string | null
  time_control: string
  status: string
  current_fen: string
  pgn: string
  started_at: string
  ended_at: string | null
}

export default function ReplayPage() {
  const params = useParams()
  const gameId = params.gameId as string
  const router = useRouter()

  const [game] = useState(() => new Chess())
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playSpeed, setPlaySpeed] = useState(1) // 1x, 2x, 0.5x
  const [gameData, setGameData] = useState<Game | null>(null)
  const [moves, setMoves] = useState<Move[]>([])
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAnnotationPanel, setShowAnnotationPanel] = useState(false)

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  const { gameState, connected, addAnnotation } = useSocket(null, accessToken)

  // Annotation state
  const [selectedAnnotationMove, setSelectedAnnotationMove] = useState<string | null>(null)
  const [annotationType, setAnnotationType] = useState('mistake')
  const [annotationComment, setAnnotationComment] = useState('')
  const [annotationSuggestedMove, setAnnotationSuggestedMove] = useState('')

  // Fetch game data on mount
  useEffect(() => {
    if (!gameId) return

    const fetchGame = async () => {
      try {
        setLoading(true)
        const res = await fetch(`/api/games?id=${gameId}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) throw new Error('Game not found')
        const { game: gameData } = await res.json()
        setGameData(gameData)

        // Fetch moves
        const movesRes = await fetch(`/api/games/${gameId}/moves`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (movesRes.ok) {
          const { moves } = await movesRes.json()
          setMoves(moves || [])
        }

        // Fetch annotations
        const annRes = await fetch(`/api/mentor/annotations?gameId=${gameId}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (annRes.ok) {
          const { annotations } = await annRes.json()
          setAnnotations(annotations || [])
        }

        setLoading(false)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load game')
        setLoading(false)
      }
    }

    fetchGame()
  }, [gameId, accessToken])

  // Sync with real-time game state if live
  useEffect(() => {
    if (gameState && gameState.status === 'live') {
      game.load(gameState.fen)
      setCurrentMoveIndex(game.history().length)
    }
  }, [gameState])

  // Auto-play logic
  useEffect(() => {
    if (!isPlaying || currentMoveIndex >= moves.length) {
      setIsPlaying(false)
      return
    }

    const delay = 1000 / playSpeed
    const timer = setTimeout(() => {
      if (currentMoveIndex < moves.length) {
        makeMove(currentMoveIndex)
        setCurrentMoveIndex(prev => prev + 1)
      } else {
        setIsPlaying(false)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [isPlaying, currentMoveIndex, playSpeed, moves])

  const makeMove = (index: number) => {
    if (index >= moves.length) return
    const move = moves[index]
    game.move(move.uci)
    setCurrentMoveIndex(index + 1)
  }

  const goToMove = (index: number) => {
    if (index < 0 || index > moves.length) return
    game.reset()
    for (let i = 0; i < index; i++) {
      game.move(moves[i].uci)
    }
    setCurrentMoveIndex(index)
  }

  const togglePlay = () => {
    if (currentMoveIndex >= moves.length) {
      // Rewind to start
      game.reset()
      setCurrentMoveIndex(0)
    }
    setIsPlaying(!isPlaying)
  }

  const handleAnnotationSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!annotationComment.trim() || !selectedAnnotationMove) return

    const moveId = selectedAnnotationMove
    addAnnotation({
      sessionId: 'replay-' + gameId, // Temporary session for replay annotations
      moveId,
      type: annotationType,
      comment: annotationComment,
      suggestedMoveUci: annotationSuggestedMove || undefined,
    })

    setAnnotations(prev => [...prev, {
      id: `temp-${Date.now()}`,
      move_id: moveId,
      annotation_type: annotationType,
      comment: annotationComment,
      suggested_move_uci: annotationSuggestedMove || null,
      created_at: new Date().toISOString(),
    }])

    // Reset form
    setAnnotationComment('')
    setAnnotationSuggestedMove('')
    setShowAnnotationPanel(false)
    setSelectedAnnotationMove(null)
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
          <button onClick={() => router.push('/')} className="px-4 py-2 bg-accent text-on-accent rounded">
            Home
          </button>
        </div>
      </div>
    )
  }

  const annotationsForCurrentMove = annotations.filter(a => a.move_id === moves[currentMoveIndex]?.id)

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8 text-accent" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
          </svg>
          <span className="text-xl font-bold text-text">ChessStream</span>
          <span className="px-2 py-1 bg-accent/10 text-accent rounded text-xs font-medium">REPLAY</span>
        </div>
        <nav className="flex items-center gap-4">
          <button onClick={() => router.push('/')} className="text-text-muted hover:text-text">Home</button>
        </nav>
      </header>

      {/* Game Info Bar */}
      <div className="px-4 py-3 bg-surface border-b border-border">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-sm">
            <span className="font-medium text-text">{gameData?.time_control || 'Unknown'}</span>
            <span className="text-text-muted">•</span>
            <span className="text-text-muted">{gameData?.started_at ? new Date(gameData.started_at).toLocaleDateString() : ''}</span>
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
              gameData?.status === 'live' ? 'bg-success/10 text-success' :
              gameData?.status === 'white_win' || gameData?.status === 'black_win' ? 'bg-accent/10 text-accent' :
              'bg-warning/10 text-warning'
            }`}>
              {gameData?.status || 'Unknown'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowAnnotationPanel(!showAnnotationPanel)} className="px-3 py-1 bg-mentor-accent/10 text-mentor-accent rounded text-sm hover:bg-mentor-accent/20">
              {showAnnotationPanel ? 'Hide' : 'Show'} Annotations
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row max-w-6xl mx-auto w-full p-4 gap-8">
        {/* Left: Board + Controls */}
        <section className="flex flex-col items-center gap-4 flex-1 min-w-0">
          {/* Board */}
          <div className="bg-surface-elevated rounded-lg p-4 border border-border shadow-lg w-full max-w-[600px]">
            <Chessboard
              position={game.fen()}
              orientation={orientation}
              onPieceDrop={() => false} // Read-only in replay
              customBoardStyle={{
                lightColor: '#f0d9b5',
                darkColor: '#b58863',
                borderWidth: 0,
              }}
              pieceStyle="alpha"
              style={{ width: '100%', maxWidth: 520, aspectRatio: '1/1' }}
            />
          </div>

          {/* Move Navigation */}
          <div className="flex flex-col items-center gap-3 w-full max-w-[600px]">
            {/* Move Slider */}
            <div className="w-full">
              <input
                type="range"
                min={0}
                max={moves.length}
                value={currentMoveIndex}
                onChange={e => { setIsPlaying(false); goToMove(Number(e.target.value)) }}
                className="w-full h-2 bg-surface rounded appearance-none cursor-pointer accent-accent"
                aria-label="Move navigation"
              />
              <div className="flex justify-between text-xs text-text-muted mt-1">
                <span>Start</span>
                <span>{currentMoveIndex} / {moves.length}</span>
                <span>End</span>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center gap-2">
              <button onClick={() => goToMove(0)} className="px-3 py-1 bg-surface border border-border rounded text-sm hover:bg-surface-elevated" disabled={currentMoveIndex === 0}>
                ⏮ Start
              </button>
              <button onClick={() => goToMove(Math.max(0, currentMoveIndex - 1))} className="px-3 py-1 bg-surface border border-border rounded text-sm hover:bg-surface-elevated" disabled={currentMoveIndex === 0}>
                ⏪ Back
              </button>
              <button onClick={togglePlay} className="px-4 py-1 bg-accent text-on-accent rounded font-medium hover:bg-accent-hover">
                {isPlaying ? '⏸ Pause' : (currentMoveIndex >= moves.length ? '↺ Replay' : '▶ Play')}
              </button>
              <button onClick={() => goToMove(Math.min(moves.length, currentMoveIndex + 1))} className="px-3 py-1 bg-surface border border-border rounded text-sm hover:bg-surface-elevated" disabled={currentMoveIndex >= moves.length}>
                Forward ⏩
              </button>
              <button onClick={() => goToMove(moves.length)} className="px-3 py-1 bg-surface border border-border rounded text-sm hover:bg-surface-elevated" disabled={currentMoveIndex >= moves.length}>
                End ⏭
              </button>
            </div>

            {/* Speed Control */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-muted">Speed:</span>
              <select value={playSpeed} onChange={e => setPlaySpeed(Number(e.target.value))} className="px-2 py-1 bg-surface border border-border rounded text-sm">
                <option value={0.5}>0.5x</option>
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={4}>4x</option>
              </select>
            </div>

            {/* Move List */}
            <div className="w-full max-h-64 overflow-y-auto bg-bg rounded-lg p-3 font-mono text-sm">
              {moves.length === 0 ? (
                <p className="text-text-muted text-center py-8">No moves yet</p>
              ) : (
                moves.map((move, i) => (
                  <div
                    key={move.id}
                    onClick={() => { setIsPlaying(false); goToMove(i) }}
                    className={`flex justify-between py-1 px-2 rounded cursor-pointer transition-colors ${
                      i === currentMoveIndex - 1 ? 'bg-accent/10 text-accent' :
                      i < currentMoveIndex ? 'text-text-muted' :
                      'text-text'
                    }`}
                  >
                    <span>{Math.floor(i/2)+1}.</span>
                    <span>{move.san}</span>
                    <span className="text-text-muted">{move.color === 'w' ? '♙' : '♟'}</span>
                    {annotations.some(a => a.move_id === move.id) && (
                      <span className="text-mentor-accent">💬</span>
                    )}
                    {move.evaluation_cp !== null && (
                      <span className="text-xs text-warning">({move.evaluation_cp > 0 ? '+' : ''}{move.evaluation_cp/100})</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Right: Annotations & Engine Analysis */}
        <aside className="w-full md:w-80 bg-surface border border-border rounded-xl p-4 flex flex-col">
          {/* Engine Evaluation */}
          <div className="mb-6 p-4 bg-bg rounded-lg">
            <h3 className="font-semibold text-text mb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-warning" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.21c.37.36.86.58 1.41.58.55 0 1.04-.22 1.41-.58l1.24 1.21c.72.73 1.17 1.73 1.17 2.83V15h-2v-2.07l-.9-.92z"/></svg>
              Engine Analysis
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Current Evaluation</span>
                <span className="font-mono font-bold text-text">
                  {moves[currentMoveIndex - 1]?.evaluation_cp !== null
                    ? (moves[currentMoveIndex - 1]!.evaluation_cp! > 0 ? '+' : '') + (moves[currentMoveIndex - 1]!.evaluation_cp! / 100).toFixed(2)
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Best Move</span>
                <span className="font-mono text-text">{moves[currentMoveIndex - 1]?.best_move_uci || '—'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Your Move</span>
                <span className="font-mono text-text">{moves[currentMoveIndex - 1]?.san || '—'}</span>
              </div>
            </div>
          </div>

          {/* Annotations Panel */}
          <div className="flex-1">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-text flex items-center gap-2">
                <svg className="w-5 h-5 text-mentor-accent" fill="currentColor" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm4-8H7v2h10V6H7v4h10V6z"/></svg>
                Annotations
              </h3>
              <button
                onClick={() => { setShowAnnotationPanel(true); setSelectedAnnotationMove(moves[currentMoveIndex - 1]?.id || null) }}
                className="px-3 py-1 bg-mentor-accent text-white rounded text-sm hover:opacity-90"
              >
                + Add Note
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-3">
              {annotations.length === 0 ? (
                <p className="text-text-muted text-center py-8">No annotations yet</p>
              ) : (
                annotations.map(ann => (
                  <AnnotationCard key={ann.id} annotation={ann} />
                ))
              )}
            </div>
          </div>
          </div>
          </aside>
        </main>
      </div>
    </div>
  )
}

// Annotation Card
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