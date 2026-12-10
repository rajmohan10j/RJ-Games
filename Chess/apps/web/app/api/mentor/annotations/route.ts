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
    const gameId = searchParams.get('gameId')
    const sessionId = searchParams.get('sessionId')

    if (!gameId && !sessionId) {
      return NextResponse.json({ error: 'gameId or sessionId required' }, { status: 400 })
    }

    const supabase = createServerClient()

    let query = supabase
      .from('mentor_annotations')
      .select(`
        *,
        move:moves(id, move_number, san, uci, fen_before, fen_after),
        mentor:profiles!mentor_annotations_mentor_id_fkey(username, rating_blitz)
      `)
      .order('created_at', { ascending: false })

    if (sessionId) {
      query = query.eq('mentor_session_id', sessionId)
    } else if (gameId) {
      // Get annotations for all mentor sessions of this game
      const { data: sessions } = await supabase
        .from('mentor_sessions')
        .select('id')
        .eq('game_id', gameId)

      if (sessions && sessions.length > 0) {
        const sessionIds = sessions.map(s => s.id)
        query = query.in('mentor_session_id', sessionIds)
      } else {
        return NextResponse.json({ annotations: [] })
      }
    }

    const { data: annotations, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch annotations' }, { status: 500 })
    }

    return NextResponse.json({ annotations: annotations || [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch annotations' },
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

    const { sessionId, moveId, type, comment, suggestedMoveUci } = await request.json()

    if (!sessionId || !moveId || !type || !comment) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Verify mentor owns session
    const { data: session } = await supabase
      .from('mentor_sessions')
      .select('mentor_id')
      .eq('id', sessionId)
      .eq('mentor_id', user.id)
      .single()

    if (!session) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    // Insert annotation
    const { data: annotation, error } = await supabase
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

    if (error || !annotation) {
      return NextResponse.json({ error: 'Failed to create annotation' }, { status: 500 })
    }

    return NextResponse.json({ annotation })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create annotation' },
      { status: 500 }
    )
  }
}