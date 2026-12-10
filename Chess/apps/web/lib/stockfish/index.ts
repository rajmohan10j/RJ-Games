// Stockfish.js integration for move evaluation
// Uses stockfish.js WASM for in-browser or server-side evaluation

import { Chess } from 'chess.js'

let Stockfish: any = null
let engineReady = false
let initPromise: Promise<void> | null = null

async function initStockfish(): Promise<void> {
  if (engineReady) return
  if (initPromise) return initPromise

  initPromise = (async () => {
    try {
      // Dynamic import for stockfish.js
      const stockfishModule = await import('stockfish.js')
      Stockfish = stockfishModule.default || stockfishModule

      // Wait for engine to be ready
      await new Promise<void>((resolve) => {
        const engine = Stockfish()
        let ready = false

        engine.onmessage = (event: MessageEvent) => {
          const msg = event.data
          if (msg === 'readyok') {
            ready = true
            engineReady = true
            resolve()
          }
        }

        engine.postMessage('uci')

        // Timeout after 10 seconds
        setTimeout(() => {
          if (!ready) {
            console.warn('Stockfish initialization timeout')
            engineReady = true // Allow fallback
            resolve()
          }
        }, 10000)
      })
    } catch (error) {
      console.warn('Stockfish.js not available, using fallback evaluation')
      engineReady = true // Allow fallback
    }
  })()

  return initPromise
}

export async function evaluatePosition(fen: string, depth: number = 15): Promise<{ eval: number; bestMove: string }> {
  await initStockfish()

  return new Promise((resolve) => {
    if (!Stockfish || !engineReady) {
      // Fallback: simple material evaluation
      resolve(fallbackEvaluation(fen))
      return
    }

    const engine = Stockfish()
    let bestMove = ''
    let evaluation = 0
    let resolved = false

    const timeout = setTimeout(() => {
      if (!resolved) {
        resolved = true
        resolve(fallbackEvaluation(fen))
      }
    }, 5000)

    engine.onmessage = (event: MessageEvent) => {
      const msg = event.data

      if (msg.startsWith('bestmove ')) {
        bestMove = msg.split(' ')[1]
        clearTimeout(timeout)
        if (!resolved) {
          resolved = true
          resolve({ eval: evaluation, bestMove })
        }
      } else if (msg.includes('score cp ')) {
        // Centipawn score
        const match = msg.match(/score cp (-?\d+)/)
        if (match) {
          evaluation = parseInt(match[1], 10)
        }
      }
    }

    engine.postMessage(`position fen ${fen}`)
    engine.postMessage(`go depth ${15}`)
  })
}

function fallbackEvaluation(fen: string): { eval: number; bestMove: string } {
  // Very basic material-only evaluation
  const chess = new Chess(fen)
  const pieceValues: Record<string, number> = {
    p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000,
    P: -100, N: -320, B: -330, R: -500, Q: -900, K: -20000,
  }

  let score = 0
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const square = chess.get(String.fromCharCode(97 + file) + (8 - rank))
      if (square) {
        score += pieceValues[square.type.toLowerCase()] * (square.color === 'w' ? 1 : -1)
      }
    }
  }

  // Return from white's perspective
  const moves = chess.moves({ verbose: true })
  return {
    eval: chess.turn() === 'w' ? score : -score,
    bestMove: moves.length > 0 ? moves[0].san : '',
  }
}

export async function analyzeGame(fen: string, moves: string[]): Promise<Array<{ move: string; eval: number; bestMove: string }>> {
  const results = []
  const chess = new Chess(fen)

  for (const move of moves) {
    const moveObj = chess.move(move)
    if (!moveObj) break

    const analysis = await evaluatePosition(chess.fen())
    results.push({
      move: moveObj.san,
      eval: analysis.eval,
      bestMove: analysis.bestMove,
    })
  }

  return results
}