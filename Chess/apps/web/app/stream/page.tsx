'use client'
import { useState } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'chessboardjsx'
import { useStreaming } from '@/hooks/useStreaming'
import { useAuth } from '@/hooks/useAuth'

interface StreamState {
  status: 'idle' | 'connecting' | 'live' | 'ended' | 'error'
  streamUrl: string | null
  previewUrl: string | null
  error: string | null
  bitrate: number
  viewers: number
}

export default function StreamPage() {
  const { user, accessToken } = useAuth()
  const [gameId, setGameId] = useState<string | null>(null)
  const [showGameSelector, setShowGameSelector] = useState(true)
  const [canvasRef, setCanvasRef] = useState<HTMLCanvasElement | null>(null)

  const {
    state,
    startCapture,
    stopCapture,
    goLive,
  } = useStreaming({
    gameId: gameId || '',
    accessToken: accessToken || '',
    onStreamCreated: (streamUrl) => {
      console.log('Stream created:', streamUrl)
    },
    onStatusChange: (status) => {
      console.log('Stream status:', status)
    },
  })

  const handleNewGame = async () => {
    if (!accessToken) return
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ timeControl: '3+2' }),
      })
      const { game } = await res.json()
      setGameId(game.id)
      setShowGameSelector(false)
    } catch (err) {
      console.error('Failed to create game:', err)
    }
  }

  const handleGoLive = async () => {
    if (!gameId || !canvasRef.current) return
    try {
      await goLive(canvasRef.current)
    } catch (err) {
      console.error('Failed to go live:', err)
    }
  }

  const handleStopStream = () => {
    stopCapture()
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
          <a href="/watch" className="text-text-muted hover:text-text">Watch</a>
          <a href="/stream" className="text-accent font-medium">Stream</a>
        </nav>
      </header>

      <main className="flex-1 flex flex-col">
        {gameId && (
          <>
            {/* Stream Status Bar */}
            <div className="bg-surface border-b border-border px-4 py-2">
              <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${
                    state.status === 'live' ? 'bg-success' :
                    state.status === 'connecting' ? 'bg-warning animate-pulse' :
                    state.status === 'error' ? 'bg-danger' : 'bg-border'
                  }`} />
                  <span className="text-sm font-medium text-text capitalize">{state.status}</span>
                  {state.status === 'live' && (
                    <span className="px-2 py-0.5 bg-danger text-white rounded text-xs font-bold animate-pulse">● LIVE</span>
                  )}
                  {state.streamUrl && (
                    <a href={state.streamUrl} target="_blank" rel="noopener noreferrer" className="px-2 py-1 bg-accent text-on-accent rounded text-xs font-medium hover:bg-accent-hover">
                      Open on YouTube
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-text-muted">
                  <span>Viewers: {state.viewers}</span>
                  <span>Bitrate: {state.bitrate} kbps</span>
                </div>
              </div>
            </div>

            {/* Game Board + Stream Preview */}
            <div className="flex-1 flex flex-col md:flex-row max-w-6xl mx-auto w-full p-4 gap-8">
              {/* Game Board */}
              <section className="flex-1 flex flex-col items-center gap-4">
                <div className="bg-surface-elevated rounded-lg p-4 border border-border shadow-lg w-full max-w-[600px]">
                  <Chessboard
                    position={new Chess().fen()}
                    orientation="white"
                    onPieceDrop={() => false}
                    customBoardStyle={{
                      lightColor: '#f0d9b5',
                      darkColor: '#b58863',
                      borderWidth: 0,
                    }}
                    pieceStyle="alpha"
                    style={{ width: '100%', maxWidth: 520, aspectRatio: '1/1' }}
                  />
                </div>
                <canvas ref={setCanvasRef} width={520} height={520} className="hidden" />

                <div className="flex gap-2 flex-wrap justify-center mt-4">
                  <button
                    onClick={state.status === 'idle' || state.status === 'ended' ? handleGoLive : handleStopStream}
                    disabled={state.status === 'connecting'}
                    className={`px-6 py-3 rounded-lg font-semibold text-lg transition-colors ${
                      state.status === 'live' || state.status === 'connecting'
                        ? 'bg-danger hover:bg-red-700 text-white'
                        : 'bg-accent hover:bg-accent-hover text-on-accent'
                    }`}
                  >
                    {state.status === 'live' ? 'End Stream' :
                     state.status === 'connecting' ? 'Starting...' : 'Go Live'}
                  </button>

                  <button
                    onClick={() => {}}
                    className="px-4 py-2 bg-surface border border-border rounded-md text-sm text-text-muted hover:bg-surface-elevated"
                  >
                    Settings
                  </button>
                </div>
              </section>
            </div>
          </>
        )}

        {!gameId && (
          <div className="flex-1 flex items-center justify-center px-4">
            <div className="w-full max-w-2xl bg-surface border border-border rounded-xl p-8 text-center">
              <h1 className="text-2xl font-bold text-text mb-2">Start Streaming</h1>
              <p className="text-text-muted mb-8">Create a game and go live to YouTube in one click</p>

              <div className="space-y-4">
                <button
                  onClick={handleNewGame}
                  className="w-full py-3 bg-accent hover:bg-accent-hover text-on-accent rounded-lg font-semibold text-lg"
                >
                  Create New Game & Go Live
                </button>

                <div className="text-text-muted text-sm">
                  Or <a href="/play" className="text-accent hover:underline">play without streaming</a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}