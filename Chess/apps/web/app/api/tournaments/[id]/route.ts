import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserFromToken } from '@/lib/auth'

export async function GET(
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

    const { data: tournament, error } = await supabase
      .from('tournaments')
      .select(`
        *,
        organizer:profiles!tournaments_organizer_id_fkey(username, avatar_url, rating_blitz, title),
        club:clubs(id, name),
        participants:tournament_participants(count)
      `)
      .eq('id', id)
      .single()

    if (error || !tournament) {
      return NextResponse.json({ error: 'Tournament not found' }, { status: 404 })
    }

    // Check if user is registered
    const { data: registration } = await supabase
      .from('tournament_participants')
      .select('*')
      .eq('tournament_id', id)
      .eq('user_id', user.id)
      .single()

    // Get participant count
    const { count: participantCount } = await supabase
      .from('tournament_participants')
      .select('*', { count: 'exact', head: true })
      .eq('tournament_id', id)

    return NextResponse.json({
      tournament: {
        ...tournament,
        participant_count: participantCount || 0,
        user_registration: registration || null,
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch tournament' },
      { status: 500 }
    )
  }
}

export async function PATCH(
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
    const { status, ...updates } = await request.json()
    const supabase = createServerClient()

    // Verify ownership
    const { data: tournament } = await supabase
      .from('tournaments')
      .select('organizer_id, status')
      .eq('id', id)
      .single()

    if (!tournament || tournament.organizer_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    // Validate status transitions
    if (status) {
      const validTransitions: Record<string, string[]> = {
        upcoming: ['registration_open', 'cancelled'],
        registration_open: ['registration_closed', 'cancelled'],
        registration_closed: ['in_progress', 'cancelled'],
        in_progress: ['completed', 'cancelled'],
        completed: [],
        cancelled: [],
      }

      const currentStatus = tournament.status
      const allowedNext = validTransitions[currentStatus] || []
      if (!allowedNext.includes(status)) {
        return NextResponse.json(
          { error: `Invalid status transition from ${currentStatus} to ${status}` },
          { status: 400 }
        )
      }
      updates.status = status
    }

    const { data: updated, error } = await supabase
      .from('tournaments')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update tournament' }, { status: 500 })
    }

    return NextResponse.json({ tournament: updated })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update tournament' },
      { status: 500 }
    )
  }
}