import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserFromToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    const user = await getUserFromToken(accessToken || '')

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const targetUserId = searchParams.get('userId')
    const timeControl = searchParams.get('timeControl')
    const result = searchParams.get('result')
    const fromDate = searchParams.get('fromDate')
    const toDate = searchParams.get('toDate')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const targetId = targetUserId || 'me'
    const supabase = createServerClient()

    let query = supabase
      .from('games')
      .select(`
        *,
        white:profiles!games_white_id_fkey(username, avatar_url, rating_blitz, rating_bullet, rating_rapid),
        black:profiles!games_black_id_fkey(username, avatar_url, rating_blitz, rating_bullet, rating_rapid)
      `)
      .order('started_at', { ascending: false })

    // For 'me', filter by current user
    if (targetUserId === 'me' || !targetUserId) {
      query = query.or(`white_id.eq.${user.id},black_id.eq.${user.id}`)
    } else {
      query = query.or(`white_id.eq.${targetUserId},black_id.eq.${targetUserId}`)
    }

    if (timeControl) {
      query = query.eq('time_control', timeControl)
    }

    if (result) {
      query = query.eq('result', result)
    }

    if (fromDate) {
      query = query.gte('started_at', fromDate)
    }

    if (toDate) {
      query = query.lte('started_at', toDate)
    }

    query = query.range(offset, offset + limit - 1)

    const { data: games, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch games' }, { status: 500 })
    }

    // Format games for client
    const formattedGames = (games || []).map(game => {
      const isWhite = game.white_id === (targetUserId === 'me' || !targetUserId ? 'me' : targetUserId)
      const opponent = isWhite ? game.black : game.white
      const myColor = isWhite ? 'white' : 'black'
      const myResult = game.result === 'white_win' ? (isWhite ? 'win' : 'loss')
        : game.result === 'black_win' ? (isWhite ? 'loss' : 'win')
        : 'draw'

      return {
        id: game.id,
        opponent: opponent ? {
          id: isWhite ? game.black_id : game.white_id,
          username: opponent.username,
          avatar_url: opponent.avatar_url,
          rating: opponent.rating_blitz,
        } : null,
        myColor: myColor,
        myResult: myResult,
        timeControl: game.time_control,
        result: game.result,
        startedAt: game.started_at,
        endedAt: game.ended_at,
        moves: game.pgn ? game.pgn.split(' ').length : 0,
      }
    })

    return NextResponse.json({ games: formattedGames })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch games' },
      { status: 500 }
    )
  }
}