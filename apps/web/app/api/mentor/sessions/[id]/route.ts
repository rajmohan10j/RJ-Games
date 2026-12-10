import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserFromToken } from '@/lib/auth'
import { generatePuzzlesFromMistakes } from '@/lib/puzzle-generator'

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

    // Fetch session with related data
    const { data: session, error } = await supabase
      .from('mentor_sessions')
      .select(`
        *,
        mentor:profiles!mentor_sessions_mentor_id_fkey(username, avatar_url, rating_blitz, title, mentor_bio, mentor_hourly_rate_cents),
        student:profiles!mentor_sessions_student_id_fkey(username, avatar_url, rating_blitz),
        game:games(id, time_control, status, current_fen, pgn, started_at, ended_at, white_id, black_id),
        annotations:mentor_annotations(*, move:moves(id, move_number, san, uci, fen_before, fen_after))
      `)
      .eq('id', id)
      .or(`mentor_id.eq.${user.id},student_id.eq.${user.id}`)
      .single()

    if (error || !session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 })
    }

    // Fetch game moves if game exists
    let moves: any[] = []
    if (session.game_id) {
      const { data: movesData } = await supabase
        .from('moves')
        .select('*')
        .eq('game_id', session.game_id)
        .order('move_number', { ascending: true })
      moves = movesData || []
    }

    return NextResponse.json({ session: { ...session, moves } })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch session' },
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
    const { status, notes } = await request.json()
    const supabase = createServerClient()

    // Verify ownership
    const { data: session } = await supabase
      .from('mentor_sessions')
      .select('mentor_id, student_id, status')
      .eq('id', id)
      .single()

    if (!session || (session.mentor_id !== user.id && session.student_id !== user.id)) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const updates: any = {}
    if (status) updates.status = status
    if (notes) updates.notes = notes
    if (status === 'active' && !session.started_at) updates.started_at = new Date().toISOString()
    if (status === 'completed' && !session.ended_at) updates.ended_at = new Date().toISOString()

    const { data: updated, error } = await supabase
      .from('mentor_sessions')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update session' }, { status: 500 })
    }

    // If session completed and it's a post-game review, generate personalized puzzles
    if (status === 'completed' && session.type === 'post_game_review' && session.game_id) {
      try {
        await generatePuzzlesFromMistakes(studentId, [session.game_id], supabase)
      } catch (err) {
        console.warn('Failed to generate puzzles:', err)
      }
    }

    return NextResponse.json({ session: updated })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update session' },
      { status: 500 }
    )
  }
}