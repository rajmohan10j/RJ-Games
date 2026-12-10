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
    const status = searchParams.get('status')
    const clubId = searchParams.get('clubId')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const supabase = createServerClient()

    let query = supabase
      .from('tournaments')
      .select(`
        *,
        organizer:profiles!tournaments_organizer_id_fkey(username, avatar_url, rating_blitz, title),
        club:clubs(id, name),
        participants:tournament_participants(count)
      `)
      .order('start_at', { ascending: true })
      .range(offset, offset + limit - 1)

    if (status) {
      query = query.eq('status', status)
    }

    if (clubId) {
      query = query.eq('club_id', clubId)
    }

    const { data: tournaments, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch tournaments' }, { status: 500 })
    }

    // Add participant count
    const tournamentsWithCount = (tournaments || []).map(t => ({
      ...t,
      participant_count: t.participants?.[0]?.count || 0,
    }))

    return NextResponse.json({ tournaments: tournamentsWithCount })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch tournaments' },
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

    const {
      name,
      description,
      format,
      timeControl,
      maxParticipants,
      minRating,
      maxRating,
      startAt,
      registrationOpensAt,
      registrationClosesAt,
      clubId,
      prizePoolCents,
      prizeDistribution,
      roundCount,
      pairingMethod,
    } = await request.json()

    if (!name || !format || !timeControl || !startAt) {
      return NextResponse.json(
        { error: 'Name, format, time control, and start time are required' },
        { status: 400 }
      )
    }

    const validFormats = ['swiss', 'round_robin', 'single_elimination', 'double_elimination', 'arena']
    if (!validFormats.includes(format)) {
      return NextResponse.json({ error: 'Invalid format' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Calculate round count for Swiss
    let roundCountValue = roundCount
    if (format === 'swiss' && !roundCountValue && maxParticipants) {
      roundCountValue = Math.ceil(Math.log2(maxParticipants))
    }

    // Prize distribution default
    const prizeDist = prizeDistribution || { "1": 0.5, "2": 0.3, "3": 0.2 }

    const { data: tournament, error } = await supabase
      .from('tournaments')
      .insert({
        name,
        description: description?.trim() || '',
        organizer_id: user.id,
        club_id: clubId || null,
        format,
        time_control: timeControl,
        max_participants: maxParticipants || 64,
        min_rating: minRating || 0,
        max_rating: maxRating || 3000,
        start_at: startAt,
        registration_opens_at: registrationOpensAt || new Date().toISOString(),
        registration_closes_at: registrationClosesAt || null,
        club_id: clubId || null,
        prize_pool_cents: prizePoolCents || 0,
        prize_distribution: prizeDist,
        round_count: roundCountValue,
        pairing_method: pairingMethod || 'swiss',
      })
      .select()
      .single()

    if (error || !tournament) {
      return NextResponse.json({ error: 'Failed to create tournament' }, { status: 500 })
    }

    return NextResponse.json({ tournament })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create tournament' },
      { status: 500 }
    )
  }
}