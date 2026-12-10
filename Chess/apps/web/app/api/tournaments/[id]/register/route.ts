import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserFromToken } from '@/lib/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    const user = await getUserFromToken(accessToken || '')

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const supabase = createServerClient()

    // Fetch tournament
    const { data: tournament, error: tournamentError } = await supabase
      .from('tournaments')
      .select('*')
      .eq('id', id)
      .single()

    if (tournamentError || !tournament) {
      return NextResponse.json({ error: 'Tournament not found' }, { status: 404 })
    }

    // Check tournament status
    if (tournament.status !== 'registration_open') {
      return NextResponse.json(
        { error: `Registration is not open. Current status: ${tournament.status}` },
        { status: 400 }
      )
    }

    // Check registration period
    const now = new Date()
    const regOpens = new Date(tournament.registration_opens_at)
    const regCloses = tournament.registration_closes_at ? new Date(tournament.registration_closes_at) : null

    if (now < regOpens) {
      return NextResponse.json(
        { error: 'Registration has not opened yet' },
        { status: 400 }
      )
    }

    if (regCloses && now > regCloses) {
      return NextResponse.json(
        { error: 'Registration has closed' },
        { status: 400 }
      )
    }

    // Check rating requirements
    if (user.rating_blitz < tournament.min_rating || user.rating_blitz > tournament.max_rating) {
      return NextResponse.json(
        { error: `Your rating (${user.rating_blitz}) does not meet the tournament requirements (${tournament.min_rating}-${tournament.max_rating})` },
        { status: 400 }
      )
    }

    // Check if already registered
    const { data: existing } = await supabase
      .from('tournament_participants')
      .select('*')
      .eq('tournament_id', id)
      .eq('user_id', user.id)
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Already registered for this tournament' }, { status: 400 })
    }

    // Check participant limit
    const { count: currentCount } = await supabase
      .from('tournament_participants')
      .select('*', { count: 'exact', head: true })
      .eq('tournament_id', id)
      .neq('status', 'dropped')

    if (tournament.max_participants && (currentCount || 0) >= tournament.max_participants) {
      return NextResponse.json({ error: 'Tournament is full' }, { status: 400 })
    }

    // Register user
    const { data: participant, error } = await supabase
      .from('tournament_participants')
      .insert({
        tournament_id: id,
        user_id: user.id,
        seed: 0, // Will be set when tournament starts
        rating_at_start: user.rating_blitz,
      })
      .select()
      .single()

    if (error || !participant) {
      return NextResponse.json({ error: 'Failed to register for tournament' }, { status: 500 })
    }

    return NextResponse.json({ participant })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to register for tournament' },
      { status: 500 }
    )
  }
}