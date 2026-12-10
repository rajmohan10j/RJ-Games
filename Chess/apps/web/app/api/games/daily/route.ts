import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserFromToken } from '@/lib/auth'

// Daily chess time controls: e.g., "1d", "3d", "7d", "14d" (days per move)
const DAILY_TIME_CONTROLS = ['1d', '3d', '7d', '14d'] as const
type DailyTimeControl = typeof DAILY_TIME_CONTROLS[number]

function parseDailyTimeControl(tc: string): { daysPerMove: number } | null {
  const match = tc.match(/^(\d+)d$/)
  if (!match) return null
  const days = parseInt(match[1], 10)
  if (DAILY_TIME_CONTROLS.includes(tc as DailyTimeControl)) {
    return { daysPerMove: days }
  }
  return null
}

function isDailyTimeControl(tc: string): boolean {
  return DAILY_TIME_CONTROLS.includes(tc as DailyTimeControl)
}

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    const user = await getUserFromToken(accessToken || '')

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') // 'active', 'finished', 'all'
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const supabase = createServerClient()

    let query = supabase
      .from('games')
      .select(`
        *,
        white:profiles!games_white_id_fkey(username, avatar_url, rating_blitz, rating_rapid),
        black:profiles!games_black_id_fkey(username, avatar_url, rating_blitz, rating_rapid)
      `)
      .or(`white_id.eq.${user.id},black_id.eq.${user.id}`)
      .order('started_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Filter for daily games (time_control ending with 'd')
    query = query.like('time_control', '%d')

    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    const { data: games, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch daily games' }, { status: 500 })
    }

    // Format games for daily chess
    const formattedGames = (games || []).map(game => {
      const isWhite = game.white_id === user.id
      const opponent = isWhite ? game.black : game.white
      const myColor = isWhite ? 'white' : 'black'
      const myTurn = game.current_fen.split(' ')[1] === (isWhite ? 'w' : 'b')

      // Calculate time remaining for current player
      const timeControl = parseDailyTimeControl(game.time_control)
      const daysPerMove = timeControl?.daysPerMove || 3
      const lastMoveAt = new Date(game.started_at) // Simplified - should track last move time
      const now = new Date()
      const hoursElapsed = (now.getTime() - lastMoveAt.getTime()) / (1000 * 60 * 60)
      const hoursRemaining = Math.max(0, daysPerMove * 24 - hoursElapsed)

      return {
        id: game.id,
        opponent: opponent ? {
          id: isWhite ? game.black_id : game.white_id,
          username: opponent.username,
          avatar_url: opponent.avatar_url,
          rating: opponent.rating_rapid || opponent.rating_blitz,
        } : null,
        myColor: myColor,
        myTurn,
        timeControl: game.time_control,
        daysPerMove,
        hoursRemaining: Math.round(hoursRemaining * 10) / 10,
        status: game.status,
        startedAt: game.started_at,
        endedAt: game.ended_at,
        currentFen: game.current_fen,
        pgn: game.pgn,
      }
    })

    return NextResponse.json({ games: formattedGames })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch daily games' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    const user = await getUserFromToken(accessToken || '')

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { opponentId, timeControl } = await request.json()

    if (!opponentId || !timeControl || !isDailyTimeControl(timeControl)) {
      return NextResponse.json({ error: 'Invalid opponent or time control. Use 1d, 3d, 7d, or 14d' }, { status: 400 })
    }

    if (opponentId === user.id) {
      return NextResponse.json({ error: 'Cannot play against yourself' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Check if opponent exists
    const { data: opponent } = await supabase
      .from('profiles')
      .select('id, username, rating_rapid, rating_blitz')
      .eq('id', opponentId)
      .single()

    if (!opponent) {
      return NextResponse.json({ error: 'Opponent not found' }, { status: 404 })
    }

    // Check if there's already an active game between these players
    const { data: existing } = await supabase
      .from('games')
      .select('id')
      .or(`and(white_id.eq.${user.id},black_id.eq.${opponentId}),and(white_id.eq.${opponentId},black_id.eq.${user.id})`)
      .in('status', ['live', 'registration_open', 'registration_closed', 'in_progress'])
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Active game already exists with this opponent' }, { status: 400 })
    }

    // Randomly assign colors
    const isWhite = Math.random() < 0.5
    const whiteId = isWhite ? user.id : opponentId
    const blackId = isWhite ? opponentId : user.id

    const { data: game, error } = await supabase
      .from('games')
      .insert({
        white_id: whiteId,
        black_id: blackId,
        time_control: timeControl,
        status: 'live',
        current_fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        pgn: '',
      })
      .select()
      .single()

    if (error || !game) {
      return NextResponse.json({ error: 'Failed to create game' }, { status: 500 })
    }

    // Create notification for opponent
    await supabase.from('notifications').insert({
      user_id: opponentId,
      type: 'daily_game_invite',
      title: 'New Daily Game Invitation',
      message: `${user.username} invited you to a ${timeControl} daily game`,
      related_id: game.id,
    })

    return NextResponse.json({ game: { id: game.id, timeControl, myColor: isWhite ? 'white' : 'black' } })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create daily game' },
      { status: 500 }
    )
  }
}