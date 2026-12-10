import { createServer } from 'http'
import { Server, Socket } from 'socket.io'
import { Chess } from 'chess.js'
import jwt from 'jsonwebtoken'
import { createServerClient } from '../lib/supabase'

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_min_32_chars'
const PORT = parseInt(process.env.SOCKET_IO_URL?.split(':')[2] || '3001', 10)

interface GameState {
  chess: Chess
  whiteId: string | null
  blackId: string | null
  whiteClock: number
  blackClock: number
  lastMoveAt: number
  spectators: Set<string>
  mentorSessionId: string | null
}

const games = new Map<string, GameState>()
const userSockets = new Map<string, Set<string>>()

const supabase = createServerClient()

const authenticateSocket = (socket: Socket, next: (err?: Error) => void) => {
  const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1]

  if (!token) {
    return next(new Error('Authentication required'))
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string }
    socket.data.user = decoded
    next()
  } catch {
    next(new Error('Invalid token'))
  }
}

const io = new Server(createServer(), {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    credentials: true,
  },
})

io.use(authenticateSocket)

io.on('connection', (socket: Socket) => {
  const userId = socket.data.user.userId
  console.log(`User connected: ${userId} (${socket.id})`)

  if (!userSockets.has(userId)) userSockets.set(userId, new Set())
  userSockets.get(userId)!.add(socket.id)

  socket.on('join:game', async (gameId: string) => {
    socket.join(`game:${gameId}`)

    let gameState = games.get(gameId)
    if (!gameState) {
      const { data: game } = await supabase
        .from('games')
        .select('*')
        .eq('id', gameId)
        .single()

      if (game) {
        const chess = new Chess(game.current_fen)
        gameState = {
          chess,
          whiteId: game.white_id,
          blackId: game.black_id,
          whiteClock: 180000,
          blackClock: 180000,
          lastMoveAt: Date.now(),
          spectators: new Set(),
          mentorSessionId: game.stream_id || null,
        }
        games.set(gameId, gameState)
      }
    }

    if (gameState) {
      let color: 'white' | 'black' | 'spectator' = 'spectator'
      if (gameState.whiteId === userId) color = 'white'
      else if (gameState.blackId === userId) color = 'black'

      if (color === 'spectator') {
        gameState.spectators.add(userId)
      }

      socket.emit('game:state', {
        fen: gameState.chess.fen(),
        pgn: gameState.chess.pgn(),
        turn: gameState.chess.turn(),
        whiteClock: gameState.whiteClock,
        blackClock: gameState.blackClock,
        yourColor: color,
        status: gameState.chess.isGameOver() ? 'ended' : 'live',
        isCheck: gameState.chess.inCheck(),
        lastMove: gameState.chess.history({ verbose: true }).slice(-1)[0] || null,
      })

      socket.to(`game:${gameId}`).emit('user:joined', { userId, color })
    }
  })

  socket.on('game:move', async (data: { gameId: string; from: string; to: string; promotion?: string }) => {
    const { gameId, from, to, promotion } = data
    const gameState = games.get(gameId)

    if (!gameState) {
      socket.emit('error', { message: 'Game not found' })
      return
    }

    const isWhiteTurn = gameState.chess.turn() === 'w'
    const playerId = isWhiteTurn ? gameState.whiteId : gameState.blackId
    if (playerId !== userId) {
      socket.emit('error', { message: 'Not your turn' })
      return
    }

    const move = gameState.chess.move({ from, to, promotion })

    if (!move) {
      socket.emit('error', { message: 'Illegal move' })
      return
    }

    const now = Date.now()
    const elapsed = now - gameState.lastMoveAt
    if (isWhiteTurn) {
      gameState.whiteClock = Math.max(0, gameState.whiteClock - elapsed)
    } else {
      gameState.blackClock = Math.max(0, gameState.blackClock - elapsed)
    }
    gameState.lastMoveAt = now

    const isGameOver = gameState.chess.isGameOver()
    let result: string | null = null
    if (isGameOver) {
      if (gameState.chess.isCheckmate()) {
        result = isWhiteTurn ? 'white_win' : 'black_win'
      } else if (gameState.chess.isDraw() || gameState.chess.isStalemate() || gameState.chess.isThreefoldRepetition()) {
        result = 'draw'
      }
    }

    io.to(`game:${gameId}`).emit('game:move', {
      move: move.san,
      uci: `${from}${to}${promotion || ''}`,
      fen: gameState.chess.fen(),
      turn: gameState.chess.turn(),
      whiteClock: gameState.whiteClock,
      blackClock: gameState.blackClock,
      isCheck: gameState.chess.inCheck(),
      isGameOver,
      result,
    })

    await supabase.from('moves').insert({
      game_id: gameId,
      move_number: Math.ceil(gameState.chess.history().length / 2),
      color: isWhiteTurn ? 'white' : 'black',
      san: move.san,
      uci: `${from}${to}${promotion || ''}`,
      fen_before: gameState.chess.fen(),
      fen_after: gameState.chess.fen(),
      clock_white_ms: gameState.whiteClock,
      clock_black_ms: gameState.blackClock,
    })

    if (isGameOver) {
      await supabase
        .from('games')
        .update({
          status: result,
          current_fen: gameState.chess.fen(),
          pgn: gameState.chess.pgn(),
          ended_at: new Date().toISOString(),
        })
        .eq('id', gameId)

      io.to(`game:${gameId}`).emit('game:over', { result })
    }
  })

  // CHAT MESSAGES
  socket.on('chat:message', async (data: { gameId: string; text: string }) => {
    const { gameId, text } = data

    if (!text || text.trim().length === 0 || text.length > 500) {
      socket.emit('error', { message: 'Invalid message' })
      return
    }

    const gameState = games.get(gameId)
    if (!gameState) {
      socket.emit('error', { message: 'Game not found' })
      return
    }

    // Verify user is part of this game (player or spectator)
    const isPlayer = gameState.whiteId === userId || gameState.blackId === userId
    const isSpectator = gameState.spectators.has(userId)

    if (!isPlayer && !isSpectator) {
      socket.emit('error', { message: 'Not in this game' })
      return
    }

    // Get username for display
    const { data: profile } = await supabase
      .from('profiles')
      .select('username')
      .eq('id', userId)
      .single()

    const message = {
      id: crypto.randomUUID(),
      gameId,
      userId,
      username: profile?.username || 'Anonymous',
      text: text.trim(),
      timestamp: new Date().toISOString(),
    }

    // Save to database
    await supabase.from('chat_messages').insert({
      id: message.id,
      game_id: gameId,
      user_id: userId,
      text: message.text,
      created_at: message.timestamp,
    })

    // Broadcast to all in game room
    io.to(`game:${gameId}`).emit('chat:message', message)
  })

  // Fetch chat history
  socket.on('chat:history', async (gameId: string) => {
    const { data: messages } = await supabase
      .from('chat_messages')
      .select('id, game_id, user_id, text, created_at, profiles!inner(username)')
      .eq('game_id', gameId)
      .order('created_at', { ascending: true })
      .limit(100)

    const formatted = (messages || []).map(m => ({
      id: m.id,
      gameId: m.game_id,
      userId: m.user_id,
      username: (m.profiles as any)?.username || 'Anonymous',
      text: m.text,
      timestamp: m.created_at,
    }))

    socket.emit('chat:history', { messages: formatted })
  })

  socket.on('game:move', async (data: { gameId: string; from: string; to: string; promotion?: string }) => {
    const { gameId, from, to, promotion } = data
    const gameState = games.get(gameId)

    if (!gameState) {
      socket.emit('error', { message: 'Game not found' })
      return
    }

    const isWhiteTurn = gameState.chess.turn() === 'w'
    const playerId = isWhiteTurn ? gameState.whiteId : gameState.blackId
    if (playerId !== userId) {
      socket.emit('error', { message: 'Not your turn' })
      return
    }

    const move = gameState.chess.move({ from, to, promotion })

    if (!move) {
      socket.emit('error', { message: 'Illegal move' })
      return
    }

    const now = Date.now()
    const elapsed = now - gameState.lastMoveAt
    if (isWhiteTurn) {
      gameState.whiteClock = Math.max(0, gameState.whiteClock - elapsed)
    } else {
      gameState.blackClock = Math.max(0, gameState.blackClock - elapsed)
    }
    gameState.lastMoveAt = now

    const isGameOver = gameState.chess.isGameOver()
    let result: string | null = null
    if (isGameOver) {
      if (gameState.chess.isCheckmate()) {
        result = isWhiteTurn ? 'white_win' : 'black_win'
      } else if (gameState.chess.isDraw() || gameState.chess.isStalemate() || gameState.chess.isThreefoldRepetition()) {
        result = 'draw'
      }
    }

    io.to(`game:${gameId}`).emit('game:move', {
      move: move.san,
      uci: `${from}${to}${promotion || ''}`,
      fen: gameState.chess.fen(),
      turn: gameState.chess.turn(),
      whiteClock: gameState.whiteClock,
      blackClock: gameState.blackClock,
      isCheck: gameState.chess.inCheck(),
      isGameOver,
      result,
    })

    await supabase.from('moves').insert({
      game_id: gameId,
      move_number: Math.ceil(gameState.chess.history().length / 2),
      color: isWhiteTurn ? 'white' : 'black',
      san: move.san,
      uci: `${from}${to}${promotion || ''}`,
      fen_before: gameState.chess.fen(),
      fen_after: gameState.chess.fen(),
      clock_white_ms: gameState.whiteClock,
      clock_black_ms: gameState.blackClock,
    })

    if (isGameOver) {
      await supabase
        .from('games')
        .update({
          status: result,
          current_fen: gameState.chess.fen(),
          pgn: gameState.chess.pgn(),
          ended_at: new Date().toISOString(),
        })
        .eq('id', gameId)

      io.to(`game:${gameId}`).emit('game:over', { result })
    }
  })

  socket.on('mentor:join', async (sessionId: string) => {
    socket.join(`mentor:session:${sessionId}`)

    const { data: session } = await supabase
      .from('mentor_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('mentor_id', userId)
      .single()

    if (session?.game_id) {
      socket.join(`game:${session.game_id}`)
      socket.emit('mentor:joined', { sessionId, gameId: session.game_id })
    }
  })

  socket.on('mentor:annotate', async (data: { sessionId: string; moveId: string; type: string; comment: string; suggestedMoveUci?: string }) => {
    const { sessionId, moveId, type, comment, suggestedMoveUci } = data

    const { data: session } = await supabase
      .from('mentor_sessions')
      .select('mentor_id')
      .eq('id', sessionId)
      .eq('mentor_id', userId)
      .single()

    if (!session) {
      socket.emit('error', { message: 'Not authorized' })
      return
    }

    const { data: annotation } = await supabase
      .from('mentor_annotations')
      .insert({
        mentor_session_id: sessionId,
        move_id: moveId,
        annotation_type: type,
        comment,
        suggested_move_uci: suggestedMoveUci,
      })
      .select()
      .single()

    io.to(`mentor:session:${sessionId}`).emit('mentor:annotation', annotation)
  })

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${userId} (${socket.id})`)
    const sockets = userSockets.get(userId)
    if (sockets) {
      sockets.delete(socket.id)
      if (sockets.size === 0) userSockets.delete(userId)
    }
  })
})

const httpServer = io.httpServer
httpServer.listen(PORT, () => {
  console.log(`Socket.IO server running on port ${PORT}`)
})