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
    const role = searchParams.get('role') // 'mentor' or 'student'

    const supabase = createServerClient()

    let query = supabase
      .from('mentor_sessions')
      .select(`
        *,
        mentor:profiles!mentor_sessions_mentor_id_fkey(username, avatar_url, rating_blitz, title, mentor_bio, mentor_hourly_rate_cents),
        student:profiles!mentor_sessions_student_id_fkey(username, avatar_url, rating_blitz),
        game:games(id, time_control, status, started_at)
      `)
      .order('created_at', { ascending: false })

    if (role === 'mentor') {
      query = query.eq('mentor_id', user.id)
    } else {
      query = query.eq('student_id', user.id)
    }

    const { data: sessions, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 })
    }

    return NextResponse.json({ sessions: sessions || [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch sessions' },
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

    const { mentorId, type, gameId } = await request.json()

    if (!mentorId || !type) {
      return NextResponse.json({ error: 'Mentor ID and type required' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Verify mentor exists and is a mentor
    const { data: mentor } = await supabase
      .from('profiles')
      .select('id, is_mentor')
      .eq('id', mentorId)
      .eq('is_mentor', true)
      .single()

    if (!mentor) {
      return NextResponse.json({ error: 'Mentor not found' }, { status: 404 })
    }

    // Create mentor session
    const { data: session, error } = await supabase
      .from('mentor_sessions')
      .insert({
        mentor_id: mentorId,
        student_id: user.id,
        game_id: gameId || null,
        type,
        status: 'scheduled',
      })
      .select()
      .single()

    if (error || !session) {
      return NextResponse.json({ error: 'Failed to create session' }, { status: 500 })
    }

    return NextResponse.json({ session })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create session' },
      { status: 500 }
    )
  }
}