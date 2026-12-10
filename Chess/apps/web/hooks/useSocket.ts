'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

interface GameState {
  fen: string
  pgn: string
  turn: 'w' | 'b'
  whiteClock: number
  blackClock: number
  yourColor: 'white' | 'black' | 'spectator'
  status: 'live' | 'ended'
  isCheck: boolean
  lastMove: any
}

interface MoveData {
  move: string
  uci: string
  fen: string
  turn: 'w' | 'b'
  whiteClock: number
  blackClock: number
  isCheck: boolean
  isGameOver: boolean
  result: string | null
}

interface ChatMessage {
  id: string
  gameId: string
  userId: string
  username: string
  text: string
  timestamp: string
}

interface ChatHistory {
  messages: ChatMessage[]
}

export function useSocket(gameId: string | null, accessToken: string | null) {
  const socketRef = useRef<Socket | null>(null)
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatHistoryLoaded, setChatHistoryLoaded] = useState(false)

  useEffect(() => {
    if (!gameId || !accessToken) return

    const socket = io(process.env.NEXT_PUBLIC_SOCKET_IO_URL || 'http://localhost:3001', {
      auth: { token: accessToken },
      transports: ['websocket'],
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('Socket connected')
      setConnected(true)
      socket.emit('join:game', gameId)
    })

    socket.on('disconnect', () => {
      console.log('Socket disconnected')
      setConnected(false)
    })

    socket.on('connect_error', (err) => {
      console.error('Socket error:', err.message)
      setError(err.message)
      setConnected(false)
    })

    socket.on('game:state', (state: GameState) => {
      setGameState(state)
    })

    socket.on('game:move', (data: MoveData) => {
      setGameState(prev => prev ? { ...prev, ...data } : null)
    })

    socket.on('game:over', (data: { result: string }) => {
      setGameState(prev => prev ? { ...prev, status: 'ended' } : null)
    })

    socket.on('user:joined', (data: { userId: string; color: string }) => {
      console.log('User joined:', data)
    })

    // CHAT MESSAGES
    socket.on('chat:message', (message: ChatMessage) => {
      setChatMessages(prev => [...prev, message])
    })

    socket.on('chat:history', (data: ChatHistory) => {
      setChatMessages(data.messages)
      setChatHistoryLoaded(true)
    })

    socket.on('error', (data: { message: string }) => {
      setError(data.message)
    })

    return () => {
      socket.disconnect()
    }
  }, [gameId, accessToken])

  const makeMove = useCallback((from: string, to: string, promotion?: string) => {
    if (socketRef.current && gameId) {
      socketRef.current.emit('game:move', { gameId, from, to, promotion })
    }
  }, [gameId])

  const sendChatMessage = useCallback((text: string) => {
    if (socketRef.current && gameId && text.trim()) {
      socketRef.current.emit('chat:message', { gameId, text: text.trim() })
    }
  }, [gameId])

  const loadChatHistory = useCallback(() => {
    if (socketRef.current && gameId && !chatHistoryLoaded) {
      socketRef.current.emit('chat:history', gameId)
    }
  }, [gameId, chatHistoryLoaded])

  const joinMentorSession = useCallback((sessionId: string) => {
    if (socketRef.current) {
      socketRef.current.emit('mentor:join', sessionId)
    }
  }, [])

  const addAnnotation = useCallback((data: { sessionId: string; moveId: string; type: string; comment: string; suggestedMoveUci?: string }) => {
    if (socketRef.current) {
      socketRef.current.emit('mentor:annotate', data)
    }
  }, [])

  return {
    gameState,
    connected,
    error,
    chatMessages,
    chatHistoryLoaded,
    makeMove,
    sendChatMessage,
    loadChatHistory,
    joinMentorSession,
    addAnnotation,
  }
}