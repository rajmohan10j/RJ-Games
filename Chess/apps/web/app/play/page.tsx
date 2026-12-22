'use client'
import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'chessboardjsx'
import { useSocket } from '@/hooks/useSocket'
import { useRouter } from 'next/navigation'

export default function PlayPage() {
  const router = useRouter()
  const [game] = useState(() => new Chess())
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [lastMove, setLastMove] = useState<string | null>(null)
  const [whiteClock, setWhiteClock] = useState(180000)
  const [blackClock, setBlackClock] = useState(180000)
  const [turn, setTurn] = useState<'w' | 'b'>('w')
  const [isCheck, setIsCheck] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showChat, setShowChat] = useState(true)
  const [chatInput, setChatInput] = useState('')

  // Get access token from cookie
  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  const { gameState, connected, makeMove, error: socketError, chatMessages, chatHistoryLoaded, loadChatHistory, sendChatMessage } = useSocket(null, accessToken)

  // Handle game state from server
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

  // Load chat history when connected
  useEffect(() => {
    if (connected && !chatHistoryLoaded) {
      loadChatHistory()
    }
  }, [connected, chatHistoryLoaded, loadChatHistory])

  // Clock countdown
  useEffect(() => {
    if (gameOver) return

    const interval = setInterval(() => {
      if (turn === 'w') {
        setWhiteClock(prev => Math.max(0, prev - 1000))
      } else {
        setBlackClock(prev => Math.max(0, prev - 1000))
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [turn, gameOver])

  const handleDrop = (sourceSquare: string, targetSquare: string) => {
    if (gameOver) return false
    if (!connected) {
      setError('Not connected to server')
      return false
    }

    // Only allow moves for current player
    const isWhiteTurn = turn === 'w'
    // In a real app, we'd check if this is the player's color
    // For now, allow all moves and let server validate

    const move = game.move({ from: sourceSquare, to: targetSquare, promotion: 'q' })
    if (move) {
      setLastMove(move.san)
      makeMove(sourceSquare, targetSquare, 'q')
      return true
    }
    return false
  }

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (chatInput.trim()) {
      sendChatMessage(chatInput.trim())
      setChatInput('')
    }
  }

  const handleNewGame = () => {
    game.reset()
    setTurn('w')
    setWhiteClock(180000)
    setBlackClock(180000)
    setIsCheck(false)
    setGameOver(false)
    setResult(null)
    setLastMove(null)
    setError(null)
  }

  const handleUndo = () => {
    if (!gameOver) {
      game.undo()
      setTurn(game.turn())
      setLastMove(null)
      setError(null)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8 text-accent" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
          </svg>
          <span className="text-xl font-bold text-text">ChessStream</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/play" className="text-accent font-medium">Play</Link>
          <Link href="/learn" className="text-text-muted hover:text-text">Learn</Link>
          <Link href="/watch" className="text-text-muted hover:text-text">Watch</Link>
          <div className={`w-3 h-3 rounded-full ${connected ? 'bg-success' : 'bg-danger'}`} title={connected ? 'Connected' : 'Disconnected'} />
          <div className="w-8 h-8 rounded-full bg-surface-elevated border border-border flex items-center justify-center">
            <span className="text-sm font-medium text-text">U</span>
          </div>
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
            <button onClick={handleNewGame} className="px-3 py-1 bg-surface border border-border rounded-md text-sm hover:bg-surface-elevated">
              New Game
            </button>
          </div>
        </section>

        {/* Sidebar + Chat */}
        <aside className="w-full md:w-96 bg-surface border border-border rounded-xl p-4 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-text">Game Clock</h2>
            <span className="px-2 py-1 bg-accent text-on-accent rounded text-xs font-bold">3+2</span>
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

          {/* Chat Panel */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-text">Chat</h3>
              <button
                onClick={() => setShowChat(!showChat)}
                className="px-2 py-1 text-xs text-text-muted hover:text-text"
              >
                {showChat ? 'Hide' : 'Show'} Chat
              </button>
            </div>

            {showChat && (
              <div className="flex flex-col flex-1 min-h-0">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto bg-bg rounded-lg p-3 space-y-2 mb-3 min-h-0">
                  {chatMessages.length === 0 ? (
                    <p className="text-text-muted text-center py-8 text-sm">No messages yet. Say hello!</p>
                  ) : (
                    chatMessages.map((msg, i) => (
                      <div key={`${msg.id}-${i}`} className="flex gap-2">
                        <span className="font-medium text-accent text-sm">{msg.username}:</span>
                        <span className="text-text text-sm flex-1 break-words">{msg.text}</span>
                        <span className="text-text-muted text-xs whitespace-nowrap">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 bg-bg border border-border rounded-md text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                    disabled={!connected}
                    maxLength={500}
                  />
                  <button
                    type="submit"
                    disabled={!connected || !chatInput.trim()}
                    className="px-4 py-2 bg-accent text-on-accent rounded-md font-medium text-sm hover:bg-accent-hover transition-colors disabled:opacity-50"
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-border">
            <h3 className="font-semibold text-text mb-2">Stream</h3>
            <Link href="/stream" className="w-full py-2 bg-accent text-on-accent rounded-md font-medium text-center block hover:bg-accent-hover transition-colors">
              Go Live on YouTube
            </Link>
          </div>
        </aside>
      </main>
    </div>
  )
}