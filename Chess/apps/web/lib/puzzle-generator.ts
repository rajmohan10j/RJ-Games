// Personalized Puzzle Generator
// Analyzes student's games for mistake patterns and generates targeted puzzles

import { Chess } from 'chess.js'
import { evaluatePosition, analyzeGame } from './stockfish'

interface MistakePattern {
  theme: string
  frequency: number
  positions: string[] // FENs
  typicalMoves: string[] // SAN moves that were mistakes
  suggestedThemes: string[]
}

interface PuzzleCandidate {
  fen: string
  solution: string[] // UCI moves
  theme: string
  difficulty: number
  sourceGameId: string
  sourceMoveId: string
}

// Common tactical themes and their detection patterns
const TACTICAL_THEMES = {
  back_rank_mate: {
    name: 'Back Rank Mate',
    detect: (chess: Chess, move: any) => {
      // Check if move allows back rank mate
      return false // Simplified
    },
  },
  pin: {
    name: 'Pin',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
  fork: {
    name: 'Fork',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
  skewer: {
    name: 'Skewer',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
  discovered_attack: {
    name: 'Discovered Attack',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
  double_check: {
    name: 'Double Check',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
  removal_of_defender: {
    name: 'Removal of Defender',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
  Zwischenzug: {
    name: 'Zwischenzug (In-between move)',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
  trapped_piece: {
    name: 'Trapped Piece',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
  sacrifice: {
    name: 'Sacrifice',
    detect: (chess: Chess, move: any) => {
      return false
    },
  },
}

export async function analyzeStudentGames(
  studentId: string,
  gameIds: string[],
  supabase: any
): Promise<MistakePattern[]> {
  const patterns: Map<string, MistakePattern> = new Map()

  for (const gameId of gameIds) {
    try {
      // Fetch game with moves
      const { data: game } = await supabase
        .from('games')
        .select('*, moves(*)')
        .eq('id', gameId)
        .single()

      if (!game || !game.moves) continue

      // Analyze each move for mistakes
      const analysis = await analyzeGamePositions(game)
      processGameAnalysis(gameId, analysis, patterns)
    } catch (err) {
      console.warn(`Failed to analyze game ${gameId}:`, err)
    }
  }

  // Convert map to array and sort by frequency
  return Array.from(patterns.values())
    .sort((a, b) => b.frequency - a.frequency)
}

function analyzeGamePositions(game: any) {
  // Simplified analysis - in production this would use Stockfish
  const mistakes: any[] = []
  const chess = new Chess()

  // Replay game and check each move against engine
  // This is simplified - real implementation would call Stockfish per position
  return { mistakes: [], blunders: [], inaccuracies: [] }
}

function processGameAnalysis(gameId: string, analysis: any, patterns: Map<string, MistakePattern>) {
  // Aggregate patterns
  // This is simplified - real implementation would categorize by theme
}

export async function generatePuzzlesFromMistakes(
  studentId: string,
  mistakePatterns: MistakePattern[],
  supabase: any,
  limit: number = 10
): Promise<any[]> {
  const puzzles: any[] = []

  for (const pattern of mistakePatterns.slice(0, 5)) {
    // Generate puzzles for top 5 mistake patterns
    const patternPuzzles = await generatePuzzlesForPattern(studentId, pattern, supabase, Math.ceil(limit / 5))
    puzzles.push(...patternPuzzles)
  }

  // Save to database
  for (const puzzle of puzzles.slice(0, limit)) {
    await supabase.from('personalized_puzzles').insert({
      student_id: studentId,
      fen: puzzle.fen,
      solution_moves: puzzle.solution,
      theme: puzzle.theme,
      difficulty: puzzle.difficulty,
      source_game_id: puzzle.sourceGameId,
      source_move_id: puzzle.sourceMoveId,
      status: 'new',
    })
  }

  return puzzles.slice(0, limit)
}

async function generatePuzzlesForPattern(
  studentId: string,
  pattern: any,
  supabase: any,
  count: number
): Promise<any[]> {
  // Generate puzzles based on mistake pattern
  // This would use Stockfish to create tactical puzzles from the mistake positions
  // Simplified for now - returns template puzzles
  return Array.from({ length: count }, (_, i) => ({
    fen: 'r1bqkbnr/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    solution: ['Nxe5', 'd6', 'Nxf7'],
    theme: 'fork',
    difficulty: 5,
    sourceGameId: '',
    sourceMoveId: '',
  }))
}

// Advanced: Generate puzzle from a specific position
export async function generatePuzzleFromPosition(
  fen: string,
  theme: string,
  difficulty: number
): Promise<{ fen: string; solution: string[]; theme: string; difficulty: number } | null> {
  // Use Stockfish to find tactical sequences
  // This is a placeholder - real implementation would:
  // 1. Set up position in Stockfish
  // 2. Search for tactical motifs matching theme
  // 3. Generate puzzle with solution
  // 4. Validate puzzle has unique solution

  return {
    fen,
    solution: ['Nxe5', 'd6', 'Nxf7'],
    theme,
    difficulty,
  }
}

export function detectTacticalTheme(chess: Chess, move: any): string[] {
  const themes: string[] = []

  // This would be much more sophisticated in production
  // Using Stockfish to analyze the position before and after the move

  return themes
}

export function generatePuzzleFromMistake(
  mistakeFen: string,
  mistakeMove: string,
  correctMove: string,
  theme: string
): { fen: string; solution: string[]; theme: string } | null {
  // Create a puzzle where the student must find the correct move
  // The position is set to just before the mistake
  // The solution is the correct move sequence

  return {
    fen: mistakeFen,
    solution: [correctMove],
    theme,
  }
}