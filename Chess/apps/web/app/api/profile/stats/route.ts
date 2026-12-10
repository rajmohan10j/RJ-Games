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
    const targetUserId = searchParams.get('userId') || user.id

    const supabase = createServerClient()

    // Get profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('username, avatar_url, rating_blitz, rating_bullet, rating_rapid, rating_daily, title, created_at, is_mentor')
      .eq('id', targetUserId)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Get game statistics
    const { data: games } = await supabase
      .from('games')
      .select('id, white_id, black_id, status, time_control, result, started_at, ended_at')
      .or(`white_id.eq.${targetUserId},black_id.eq.${targetUserId}`)
      .order('started_at', { ascending: false })

    const userGames = games || []
    const totalGames = userGames.length
    const wins = userGames.filter(g =>
      (g.white_id === targetUserId && g.result === 'white_win') ||
      (g.black_id === targetUserId && g.result === 'black_win')
    ).length
    const losses = userGames.filter(g =>
      (g.white_id === targetUserId && g.result === 'black_win') ||
      (g.black_id === targetUserId && g.result === 'white_win')
    ).length
    const draws = userGames.filter(g => g.result === 'draw').length

    // Calculate win rate
    const winRate = totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : '0.0'

    // Rating by time control
    const ratings = {
      blitz: profile.rating_blitz || 800,
      bullet: profile.rating_bullet || 800,
      rapid: profile.rating_rapid || 800,
      daily: profile.rating_daily || 800,
    }

    // Recent games (last 10)
    const recentGames = userGames.slice(0, 10).map(g => ({
      id: g.id,
      opponentId: g.white_id === targetUserId ? g.black_id : g.white_id,
      opponentUsername: '', // Will need to fetch
      color: g.white_id === targetUserId ? 'white' : 'black',
      timeControl: g.time_control,
      result: g.result,
      startedAt: g.started_at,
      endedAt: g.ended_at,
    }))

    // Streak calculation
    let currentStreak = 0
    let longestStreak = 0
    let tempStreak = 0
    for (const game of userGames) {
      const isWin = (game.white_id === targetUserId && game.result === 'white_win') ||
                    (game.black_id === targetUserId && game.result === 'black_win')
      if (isWin) {
        tempStreak++
        longestStreak = Math.max(longestStreak, tempStreak)
      } else {
        tempStreak = 0
      }
    }
    // Current streak (from most recent)
    for (const game of userGames) {
      const isWin = (game.white_id === targetUserId && game.result === 'white_win') ||
                    (game.black_id === targetUserId && game.result === 'black_win')
      if (isWin) currentStreak++
      else break
    }

    // Time control breakdown
    const timeControlStats: Record<string, { games: number; wins: number }> = {}
    for (const game of userGames) {
      const tc = game.time_control
      if (!timeControlStats[tc]) timeControlStats[tc] = { games: 0, wins: 0 }
      timeControlStats[tc].games++
      const isWin = (game.white_id === targetUserId && game.result === 'white_win') ||
                    (game.black_id === targetUserId && game.result === 'black_win')
      if (isWin) timeControlStats[tc].wins++
    }

    return NextResponse.json({
      profile: {
        id: targetUserId,
        username: profile.username,
        avatar_url: profile.avatar_url,
        rating_blitz: ratings.blitz,
        rating_bullet: ratings.bullet,
        rating_rapid: ratings.rapid,
        rating_daily: ratings.daily,
        title: profile.title,
        is_mentor: profile.is_mentor,
        created_at: profile.created_at,
      },
      stats: {
        totalGames,
        wins,
        losses,
        draws,
        winRate: parseFloat(winRate),
        currentStreak,
        longestStreak,
        ratings,
        timeControlStats,
      },
      recentGames: recentGames,
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}