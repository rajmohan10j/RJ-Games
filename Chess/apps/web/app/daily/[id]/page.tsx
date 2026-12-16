'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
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

export default function DailyGamePage() {
  const params = useParams()
  const gameId = params.id as string
  const router = useRouter()

  const [game] = useState(() => new Chess())
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [lastMove, setLastMove] = useState<string | null>(null)
  const [whiteClock, setWhiteClock] = useState(0)
  const [blackClock, setBlackClock] = useState(0)
  const [turn, setTurn] = useState<'w' | 'b'>('w')
  const [isCheck, setIsCheck] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [gameData, setGameData] = useState<DailyGame | null>(null)
  const [hoursRemaining, setHoursRemaining] = useState(0)
  const [showDrawOffer, setShowDrawOffer] = useState(false)

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  const { gameState, connected, makeMove, error: socketError } = useSocket(gameId, accessToken)

  // Load game data on mount
  useEffect(() => {
    if (!gameId) return

    const fetchGame = async () => {
      try {
        const res = await fetch(`/api/games/daily/${gameId}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) throw new Error('Game not found')
        const { game } = await res.json()
        setGameData(game)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load game')
      }
    }

    fetchGame()
  }, [gameId, accessToken])

  // Sync with real-time game state
  useEffect(() => {
    if (gameState) {
      game.load(gameState.fen)
      setTurn(gameState.turn)
      setWhiteClock(gameState.whiteClock)
      setBlackClock(gameState.blackClock)
      setIsCheck(gameState.isCheck)

      if (gameState.status === 'ended') {
        setGameOver(true)
        if (gameState.turn === 'w' && game.inCheckmate()) setResult('black_win')
        else if (gameState.turn === 'b' && game.inCheckmate()) setResult('white_win')
        else setResult('draw')
      }

      if (gameState.lastMove) {
        setLastMove(gameState.lastMove.san)
      }
    }
  }, [gameState])

  // Clock countdown for daily chess (hours remaining)
  useEffect(() => {
    if (gameOver) return

    const interval = setInterval(() => {
      setHoursRemaining(prev => Math.max(0, prev - 1/3600)) // Decrease by 1 second in hours
    }, 1000)

    return () => clearInterval(interval)
  }, [gameOver])

  // Update hours remaining from server sync
  useEffect(() => {
    if (gameState) {
      // Calculate hours remaining from last move
      const timeControl = gameData?.timeControl || '3d'
      const daysPerMove = parseInt(timeControl.replace('d', ''), 10) || 3
      const lastMoveAt = new Date(gameData?.startedAt || Date.now()) // Simplified
      const now = new Date()
      const hoursElapsed = (now.getTime() - lastMoveAt.getTime()) / (1000 * 60 * 60)
      const daysPerMove = parseInt(gameData?.timeControl?.replace('d', '') || '3', 10)
      const hoursRemaining = Math.max(0, daysPerMove * 24 - hoursElapsed)
      setHoursRemaining(hoursRemaining)
    }
  }, [gameState])

  const handleDrop = (sourceSquare: string, targetSquare: string) => {
    if (gameOver) return false
    if (!connected) {
      setError('Not connected to server')
      return false
    }

    // Check if it's our turn
    const isWhiteTurn = turn === 'w'
    const myColor = gameState?.yourColor || 'white'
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

  const handleOfferDraw = () => {
    if (gameOver) return
    // Send draw offer via socket
    // For now just show confirmation
    if (confirm('Offer a draw to your opponent?')) {
      // Would send draw offer via socket
      console.log('Draw offered')
    }
  }

  const handleResign = () => {
    if (gameOver) return
    if (confirm('Resign the game?')) {
      // Would send resignation via socket
      console.log('Resigned')
    }
  }

  const handleNewGame = () => {
    // Would create new game via API
    console.log('New game')
  }

  const handleUndo = () => {
    if (!gameOver) {
      game.undo()
      setTurn(game.turn())
      setLastMove(null)
      setError(null)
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
          <button onClick={() => router.push('/daily')} className="px-4 py-2 bg-accent text-on-accent rounded">
            Back to Daily
          </button>
        </div>
      </div>
    )
  }

  if (!gameData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-accent border-t-transparent"></div>
      </div>
    )
  }

  const formatTimeRemaining = (hours: number) => {
    if (hours <= 0) return 'Time up!'
    if (hours < 1) return `${Math.round(hours * 60)} min`
    if (hours < 24) return `${Math.floor(hours)}h ${Math.round((hours % 1) * 60)}m`
    return `${Math.floor(hours / 24)}d ${Math.floor(hours % 24)}h`
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/daily" className="text-text-muted hover:text-text">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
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

      <main className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 p-4">
        {/* Board */}
        <section className="flex flex-col items-center gap-4">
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
            <button onClick={handleUndo} className="px-3 py-1 bg-surface border border-border rounded-md text-sm hover:bg-surface-elevated">
              Undo
            </button>
          </div>
        </section>

        {/* Sidebar */}
        <aside className="w-full md:w-80 bg-surface border border-border rounded-xl p-4 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-text">Daily Game</h2>
            <span className={`px-2 py-1 rounded text-xs font-medium ${hoursRemaining <= 0 ? 'bg-danger text-white' : hoursRemaining < 24 ? 'bg-warning text-warning' : 'bg-success text-success'}`}>
              {hoursRemaining <= 0 ? 'Time up!' : hoursRemaining < 24 ? `${Math.floor(hoursRemaining)}h ${Math.round((hoursRemaining % 1) * 60)}m` : `${Math.floor(hoursRemaining / 24)}d ${Math.floor(hoursRemaining % 24)}h`}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-bg rounded-lg p-4 text-center">
              <p className="text-text-muted text-xs uppercase tracking-wider">White</p>
              <p className="text-3xl font-mono font-bold text-text">
                {Math.floor(whiteClock / 60000)}:{String(Math.floor((whiteClock % 60000) / 1000)).padStart(2, '0')}
              </p>
            </div>
            <div className="bg-bg rounded-lg p-4 text-center">
              <p className="text-text-muted text-xs uppercase tracking-wider">Black</p>
              <p className="text-3xl font-mono font-bold text-text">
                {Math.floor(blackClock / 60000)}:{String(Math.floor((blackClock % 60000) / 1000)).padStart(2, '0')}
              </p>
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
          <div className="flex gap-2">
            <button onClick={handleOfferDraw} className="flex-1 py-2 bg-surface border border-border rounded-md text-sm hover:bg-surface-elevated">
              Offer Draw
            </button>
            <button onClick={handleResign} className="py-2 bg-danger text-white rounded-md font-medium hover:bg-danger/90 transition-colors">
              Resign
            </button>
          </div>
        </aside>
      </main>
    </div>
  )
}