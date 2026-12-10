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
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const upcoming = searchParams.get('upcoming') !== 'false'

    const supabase = createServerClient()

    // Check membership
    const { data: membership } = await supabase
      .from('club_members')
      .select('user_id')
      .eq('club_id', id)
      .eq('user_id', user.id)
      .single()

    if (!membership) {
      return NextResponse.json({ error: 'Not a member of this club' }, { status: 403 })
    }

    let query = supabase
      .from('club_events')
      .select('*')
      .eq('club_id', id)
      .order('start_at', { ascending: true })
      .limit(limit)

    if (upcoming) {
      query = query.gte('start_at', new Date().toISOString())
    }

    const { data: events, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
    }

    return NextResponse.json({ events: events || [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch events' },
      { status: 500 }
    )
  }
}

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
    const { title, description, eventType, startAt, endAt, maxParticipants, isPrivate } = await request.json()

    if (!title || !eventType || !startAt) {
      return NextResponse.json({ error: 'Title, event type, and start time are required' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Check if user is admin/owner
    const { data: membership } = await supabase
      .from('club_members')
      .select('role')
      .eq('club_id', id)
      .eq('user_id', user.id)
      .single()

    if (!membership || !['owner', 'admin'].includes(membership.role)) {
      return NextResponse.json({ error: 'Only admins and owners can create events' }, { status: 403 })
    }

    const { data: event, error } = await supabase
      .from('club_events')
      .insert({
        club_id: id,
        organizer_id: user.id,
        title,
        description: description?.trim() || '',
        event_type: eventType,
        start_at: startAt,
        end_at: endAt || null,
        max_participants: maxParticipants || null,
        is_private: isPrivate || false,
      })
      .select()
      .single()

    if (error || !event) {
      return NextResponse.json({ error: 'Failed to create event' }, { status: 500 })
    }

    return NextResponse.json({ event })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create event' },
      { status: 500 }
    )
  }
}