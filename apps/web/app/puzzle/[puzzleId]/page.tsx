'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Chess } from 'chess.js'
import { Chessboard } from 'chessboardjsx'

interface Puzzle {
  id: string
  student_id: string
  mentor_session_id: string | null
  fen: string
  solution_moves: string[]
  theme: string | null
  difficulty: number
  source_game_id: string | null
  source_move_id: string | null
  status: string
  attempts: number
  created_at: string
  solved_at: string | null
}

export default function PuzzlePage() {
  const params = useParams()
  const puzzleId = params.puzzleId as string
  const router = useRouter()

  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [game] = useState(() => new Chess())
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [currentStep, setCurrentStep] = useState(0)
  const [status, setStatus] = useState<'solving' | 'solved' | 'failed' | 'hint'>('solving')
  const [hintsUsed, setHintsUsed] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [showSolution, setShowSolution] = useState(false)

  const accessToken = typeof document !== 'undefined'
    ? document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
    : null

  // Load puzzle on mount
  useEffect(() => {
    if (!puzzleId) return

    const fetchPuzzle = async () => {
      try {
        const res = await fetch(`/api/mentor/puzzles/${puzzleId}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        if (!res.ok) throw new Error('Puzzle not found')
        const { puzzle } = await res.json()
        setPuzzle(puzzle)
        game.load(puzzle.fen)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load puzzle')
      }
    }

    fetchPuzzle()
  }, [puzzleId, accessToken])

  // Initialize board when puzzle loads
  useEffect(() => {
    if (puzzle) {
      game.load(puzzle.fen)
      setCurrentStep(0)
      setStatus('solving')
      setShowSolution(false)
    }
  }, [puzzle])

  const handleDrop = (sourceSquare: string, targetSquare: string) => {
    if (status !== 'solving') return false

    const move = game.move({ from: sourceSquare, to: targetSquare, promotion: 'q' })
    if (!move) return false

    const expectedMove = puzzle?.solution_moves[currentStep]
    const isCorrect = move.uci === expectedMove

    if (isCorrect) {
      setCurrentStep(prev => prev + 1)

      // Check if puzzle solved
      if (currentStep + 1 >= (puzzle?.solution_moves.length || 0)) {
        setStatus('solved')
        markPuzzleSolved()
      }
      return true
    } else {
      // Wrong move - undo and show feedback
      game.undo()
      setStatus('failed')
      setTimeout(() => setStatus('solving'), 1500)
      return false
    }
  }

  const markPuzzleSolved = async () => {
    try {
      await fetch(`/api/mentor/puzzles/${puzzleId}/solve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      })
      setStatus('solved')
    } catch (err) {
      console.warn('Failed to mark puzzle solved:', err)
    }
  }

  const handleHint = () => {
    if (!puzzle) return
    const hintMove = puzzle.solution_moves[currentStep]
    setStatus('hint')
    setHintsUsed(prev => prev + 1)
    setTimeout(() => setStatus('solving'), 3000)
  }

  const handleReset = () => {
    if (puzzle) {
      game.load(puzzle.fen)
      setCurrentStep(0)
      setStatus('solving')
      setShowSolution(false)
    }
  }

  const handleFlip = () => {
    setOrientation(o => o === 'white' ? 'black' : 'white')
  }

  if (!puzzle) {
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
          <button onClick={() => router.push('/mentor/dashboard')} className="px-4 py-2 bg-accent text-on-accent rounded">
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  const isComplete = currentStep >= (puzzle.solution_moves.length || 0)
  const progress = puzzle.solution_moves.length > 0 ? (currentStep / puzzle.solution_moves.length) * 100 : 0

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      {/* Header */}
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8 text-accent" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
          </svg>
          <span className="text-xl font-bold text-text">ChessStream</span>
          <span className="px-2 py-1 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium">PUZZLE</span>
        </div>
        <nav className="flex items-center gap-4">
          <button onClick={() => router.push('/mentor/dashboard')} className="text-text-muted hover:text-text">Dashboard</button>
        </nav>
      </header>

      {/* Puzzle Info Bar */}
      <div className="px-4 py-3 bg-surface border-b border-border">
        <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-sm">
            <span className="font-medium text-text">Puzzle</span>
            {puzzle.theme && (
              <span className="px-2 py-0.5 bg-mentor-accent/10 text-mentor-accent rounded text-xs font-medium">
                {puzzle.theme}
              </span>
            )}
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
              status === 'solved' ? 'bg-success/10 text-success' :
              status === 'failed' ? 'bg-danger/10 text-danger' :
              'bg-accent/10 text-accent'
            }`}>
              {status === 'solved' ? 'Solved!' : status === 'failed' ? 'Try Again' : 'Solving...'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-48 h-2 bg-surface rounded overflow-hidden">
              <div className="h-full bg-accent transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-text-muted text-sm">{currentStep} / {puzzle.solution_moves.length}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row max-w-4xl mx-auto w-full p-4 gap-8">
        {/* Board */}
        <section className="flex flex-col items-center gap-4 flex-1">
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

          <div className="flex gap-2 flex-wrap justify-center">
            <button onClick={handleReset} className="px-4 py-2 bg-surface border border-border rounded-md text-sm hover:bg-surface-elevated">
              Reset
            </button>
            <button onClick={handleHint} className="px-4 py-2 bg-warning text-white rounded-md text-sm hover:bg-warning/90">
              Hint ({hintsUsed})
            </button>
            <button onClick={() => setShowSolution(!showSolution)} className="px-4 py-2 bg-mentor-accent text-white rounded-md text-sm hover:opacity-90">
              {showSolution ? 'Hide' : 'Show'} Solution
            </button>
            <button onClick={handleFlip} className="px-4 py-2 bg-surface border border-border rounded-md text-sm hover:bg-surface-elevated">
              Flip
            </button>
          </div>

          {showSolution && (
            <div className="bg-success/10 border border-success rounded-lg p-4 w-full max-w-[480px]">
              <h4 className="font-semibold text-success mb-2">Solution</h4>
              <div className="font-mono text-sm space-y-1">
                {puzzle.solution_moves.map((move, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-text-muted w-6">{Math.floor(i/2)+1}.</span>
                    <span>{move}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {status === 'solved' && (
            <div className="bg-success/10 border border-success rounded-lg p-4 text-center">
              <svg className="w-12 h-12 mx-auto text-success mb-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
              <h3 className="text-xl font-bold text-success mb-1">Puzzle Solved!</h3>
              <p className="text-text-muted">Attempts: {currentStep + 1} | Hints used: {hintsUsed}</p>
              <button onClick={() => router.push('/mentor/dashboard')} className="mt-4 px-6 py-2 bg-accent text-on-accent rounded font-medium hover:bg-accent-hover">
                Back to Dashboard
              </button>
            </div>
          )}

          {status === 'failed' && (
            <div className="bg-danger/10 border border-danger rounded-lg p-4 text-center">
              <svg className="w-8 h-8 mx-auto text-danger mb-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1-15h-2v2h2v2zm0 16h-2v2h2v-2z"/>
              </svg>
              <p className="text-danger font-medium">Incorrect move. Try again!</p>
              <button onClick={() => setStatus('solving')} className="mt-2 px-4 py-1 bg-danger text-white rounded text-sm hover:opacity-90">
                Try Again
              </button>
            </div>
          )}

          {status === 'hint' && (
            <div className="bg-warning/10 border border-warning rounded-lg p-4 text-center">
              <svg className="w-8 h-8 mx-auto text-warning mb-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11 17h2v-6h-2v6zm1-15C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              <p className="font-medium text-warning">Hint: Think about the key tactical idea</p>
            </div>
          )}
        </section>

        {/* Sidebar - Puzzle Info */}
        <aside className="w-full md:w-72 bg-surface border border-border rounded-xl p-4 flex flex-col">
          <div className="mb-6">
            <h3 className="font-semibold text-text mb-2">Puzzle Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-muted">Difficulty</span>
                <span className="font-medium text-text">{'★'.repeat(puzzle.difficulty)}{'☆'.repeat(10 - puzzle.difficulty)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Moves to solve</span>
                <span className="font-medium text-text">{puzzle.solution_moves.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Attempts</span>
                <span className="font-medium text-text">{puzzle.attempts}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Status</span>
                <span className={`font-medium ${status === 'solved' ? 'text-success' : status === 'failed' ? 'text-danger' : 'text-accent'}`}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {puzzle.theme && (
            <div className="mb-6 p-3 bg-mentor-accent/10 border border-mentor-accent/20 rounded-lg">
              <span className="text-mentor-accent text-sm font-medium">{puzzle.theme}</span>
            </div>
          )}

          {puzzle.source_game_id && (
            <div className="mb-6 p-3 bg-accent/10 border border-accent/20 rounded-lg">
              <p className="text-xs text-text-muted">Generated from your game</p>
              <button className="mt-2 text-sm text-accent hover:underline">View Source Game</button>
            </div>
          )}

          <div className="mt-auto pt-6 border-t border-border">
            <h3 className="font-semibold text-text mb-3">Solution</h3>
            <div className="font-mono text-sm space-y-1 max-h-48 overflow-y-auto">
              {puzzle.solution_moves.map((move, i) => (
                <div key={i} className={`flex gap-2 ${i < currentStep ? 'text-success' : i === currentStep ? 'text-accent font-bold' : 'text-text-muted'}`}>
                  <span className="w-6 text-right">{Math.floor(i/2)+1}.</span>
                  <span>{move}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}