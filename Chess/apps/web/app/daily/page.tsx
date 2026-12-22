'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Chess } from 'chess.js'
import { Chessboard } from 'chessboardjsx'
import { useSocket } from '@/hooks/useSocket'

interface DailyGame {
  id: string
  opponent: {
    id: string
    username: string
    avatar_url: string | null
    rating: number
  } | null
  myColor: 'white' | 'black'
  myTurn: boolean
  timeControl: string
  daysPerMove: number
  hoursRemaining: number
  status: string
  startedAt: string
  endedAt: string | null
  currentFen: string
  pgn: string
}

export default function DailyPage() {
  const router = useRouter()
  const [games, setGames] = useState<DailyGame[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null)
  const [showNewGameModal, setShowNewGameModal] = useState(false)
  const [newGameTimeControl, setNewGameTimeControl] = useState<'1d' | '3d' | '7d' | '14d'>('3d')
  const [newGameOpponent, setNewGameOpponent] = useState('')

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  const [game] = useState(() => new Chess())
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [lastMove, setLastMove] = useState<string | null>(null)

  const { gameState, connected, makeMove, error: socketError, loadChatHistory, sendChatMessage, chatMessages, chatHistoryLoaded } = useSocket(selectedGameId, accessToken)

  // Fetch daily games on mount
  useEffect(() => {
    if (!accessToken) {
      router.push('/login')
      return
    }
    fetchGames()
  }, [accessToken, router])

  const fetchGames = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/games/daily', {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (!res.ok) throw new Error('Failed to load games')
      const { games } = await res.json()
      setGames(games || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load games')
    } finally {
      setLoading(false)
    }
  }

  // Handle game state from server
  useEffect(() => {
    if (gameState) {
      game.load(gameState.fen)
      setLastMove(gameState.lastMove?.san || null)
    }
  }, [gameState])

  const handleDrop = (sourceSquare: string, targetSquare: string) => {
    if (!selectedGameId || !gameState || gameState.status === 'ended') return false
    if (!connected) {
      setError('Not connected to server')
      return false
    }

    // Check if it's our turn
    const isWhiteTurn = gameState.turn === 'w'
    const myColor = gameState.yourColor
    if ((myColor === 'white' && !isWhiteTurn) || (myColor === 'black' && isWhiteTurn)) {
      setError('Not your turn')
      return false
    }

    const move = game.move({ from: sourceSquare, to: targetSquare, promotion: 'q' })
    if (move) {
      setLastMove(move.san)
      makeMove(sourceSquare, targetSquare, 'q')
      return true
    }
    return false
  }

  const handleCreateGame = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGameOpponent.trim()) return

    try {
      const res = await fetch('/api/games/daily', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ opponentId: newGameOpponent, timeControl: newGameTimeControl }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create game')
      }
      const { game } = await res.json()
      setShowNewGameModal(false)
      setNewGameOpponent('')
      fetchGames()
      router.push(`/daily/${game.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create game')
    }
  }

  const handleNewGame = () => {
    setShowNewGameModal(true)
  }

  const formatTimeRemaining = (hours: number) => {
    if (hours <= 0) return 'Time up!'
    if (hours < 1) return `${Math.round(hours * 60)} min`
    if (hours < 24) return `${Math.floor(hours)}h ${Math.round((hours % 1) * 60)}m`
    return `${Math.floor(hours / 24)}d ${Math.floor(hours % 24)}h`
  }

  const selectedGame = games.find(g => g.id === selectedGameId)
  const isMyTurn = selectedGame && selectedGame.myTurn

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
          <Link href="/daily" className="text-accent font-medium">Daily</Link>
          <Link href="/watch" className="text-text-muted hover:text-text">Watch</Link>
          <Link href="/stream" className="text-text-muted hover:text-text">Stream</Link>
          <Link href="/mentor" className="text-text-muted hover:text-text">Mentor</Link>
          <Link href="/clubs" className="text-text-muted hover:text-text">Clubs</Link>
          <Link href="/tournaments" className="text-text-muted hover:text-text">Tournaments</Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col md:flex-row max-w-6xl mx-auto w-full p-4 gap-8">
        {/* Left: Game List */}
        <aside className="w-full md:w-72 flex-shrink-0">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-text">Daily Chess</h1>
            <button onClick={handleNewGame} className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover">
              New Game
            </button>
          </div>

          {error && <div className="mb-4 p-3 bg-danger/10 border border-danger text-danger rounded-md text-sm">{error}</div>}

          <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
            {games.length === 0 ? (
              <div className="text-center py-12 bg-surface border border-border rounded-xl">
                <svg className="w-16 h-16 mx-auto text-text-muted mb-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
                </svg>
                <h3 className="text-lg font-medium text-text mb-2">No daily games yet</h3>
                <p className="text-text-muted mb-4">Start your first daily game!</p>
                <button onClick={handleNewGame} className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium hover:bg-accent-hover">
                  Create Game
                </button>
              </div>
            ) : (
              games.map(game => (
                <Link
                  key={game.id}
                  href={`/daily/${game.id}`}
                  className={`bg-surface border border-border rounded-xl p-4 hover:border-accent/50 transition-colors ${selectedGameId === game.id ? 'border-accent bg-accent/5' : ''}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-text">{game.opponent?.username || 'Waiting...'}</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${game.myTurn ? 'bg-success/10 text-success' : 'bg-text-muted/10 text-text-muted'}`}>
                      {game.myTurn ? 'Your Turn' : 'Waiting'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className={`px-2 py-1 bg-surface border border-border rounded text-text-muted`}>
                      {game.timeControl}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${game.hoursRemaining <= 0 ? 'bg-danger/10 text-danger' : game.hoursRemaining < 24 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'}`}>
                      {game.hoursRemaining <= 0 ? 'Time up!' : game.hoursRemaining < 24 ? `${Math.floor(game.hoursRemaining)}h` : `${Math.floor(game.hoursRemaining / 24)}d`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-xs text-text-muted">
                    <span>{game.myColor === 'white' ? '♙' : '♟'} You are {game.myColor}</span>
                    <span>•</span>
                    <span>vs {game.opponent?.username || 'Anonymous'} ({game.opponent?.rating})</span>
                  </div>
                </Link>
              ))}
            )}
          </div>
        </aside>

        {/* Right: Game Board */}
        <section className="flex-1 flex flex-col">
          {selectedGameId ? (
            <>
              <header className="mb-4 flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold text-text">Daily Game</h1>
                  <p className="text-text-muted text-sm">
                    vs {selectedGame?.opponent?.username || 'Opponent'} ({selectedGame?.opponent?.rating})
                    • {selectedGame?.timeControl} • {selectedGame?.myColor}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`px-3 py-1 rounded text-sm font-medium ${selectedGame?.myTurn ? 'bg-success/10 text-success' : 'bg-text-muted/10 text-text-muted'}`}>
                    {selectedGame?.myTurn ? 'Your Turn' : "Opponent's Turn"}
                  </div>
                  {selectedGame && (
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      selectedGame.hoursRemaining <= 0 ? 'bg-danger/10 text-danger' :
                      selectedGame.hoursRemaining < 24 ? 'bg-warning/10 text-warning' :
                      'bg-success/10 text-success'
                    }`}>
                      {selectedGame.hoursRemaining <= 0 ? 'Time up!' :
                       selectedGame.hoursRemaining < 24 ? `${Math.floor(selectedGame.hoursRemaining)}h ${Math.round((selectedGame.hoursRemaining % 1) * 60)}m` :
                       `${Math.floor(selectedGame.hoursRemaining / 24)}d ${Math.floor(selectedGame.hoursRemaining % 24)}h`}
                    </span>
                  )}
                </div>
              </header>

              {/* Board */}
              <div className="flex-1 flex flex-col items-center gap-4">
                <div className="bg-surface-elevated rounded-lg p-4 border border-border shadow-lg">
                  <Chessboard
                    position={game.fen()}
                    orientation={orientation}
                    onPieceDrop={handleDrop}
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
                </div>
              </section>

              {/* Sidebar */}
              <aside className="w-full md:w-80 bg-surface border border-border rounded-xl p-4 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-text">Game Clock</h2>
                  <span className="px-2 py-1 bg-accent text-on-accent rounded text-xs font-bold">Daily</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-bg rounded-lg p-4 text-center">
                    <p className="text-text-muted text-xs uppercase tracking-wider">White</p>
                    <p className="text-3xl font-mono font-bold text-text">Daily</p>
                  </div>
                  <div className="bg-bg rounded-lg p-4 text-center">
                    <p className="text-text-muted text-xs uppercase tracking-wider">Black</p>
                    <p className="text-3xl font-mono font-bold text-text">Daily</p>
                  </div>
                </div>
                <div className="space-y-2 mb-6">
                  <h3 className="font-semibold text-text">Move List</h3>
                  <div className="max-h-64 overflow-y-auto bg-bg rounded-lg p-3 font-mono text-sm">
                    {game.history().length === 0 ? (
                      <p className="text-text-muted text-center py-8">No moves yet</p>
                    ) : (
                      game.history({ verbose: true }).map((move, i) => (
                        <div key={i} className="flex justify-between py-1 border-b border-border/50">
                          <span>{Math.floor(i/2)+1}. {move.san}</span>
                          <span className="text-text-muted">{move.color === 'w' ? '♙' : '♟'}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                {error && <div className="mb-4 p-2 bg-danger/10 border border-danger text-danger rounded text-sm">{error}</div>}
                <div className="pt-4 border-t border-border">
                  <h3 className="font-semibold text-text mb-2">Stream</h3>
                  <Link href="/stream" className="w-full py-2 bg-accent text-on-accent rounded-md font-medium text-center block hover:bg-accent-hover transition-colors">
                    Go Live on YouTube
                  </Link>
                </div>
              </aside>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-text-muted">
                <svg className="w-24 h-24 mx-auto text-text-muted mb-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
                </svg>
                <h2 className="text-xl font-medium text-text mb-2">Select a game or create a new one</h2>
                <button onClick={handleNewGame} className="mt-4 px-6 py-3 bg-accent text-on-accent rounded-lg font-medium hover:bg-accent-hover transition-colors">
                  Create New Daily Game
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}