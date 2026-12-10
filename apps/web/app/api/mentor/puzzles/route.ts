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
    const status = searchParams.get('status') // new, attempted, solved, mastered

    const supabase = createServerClient()

    let query = supabase
      .from('personalized_puzzles')
      .select(`
        *,
        mentor_session:mentor_sessions(id, type, mentor:profiles(username, rating_blitz)),
        source_game:games(id, time_control, status)
      `)
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const { data: puzzles, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch puzzles' }, { status: 500 })
    }

    return NextResponse.json({ puzzles: puzzles || [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch puzzles' },
      { status: 500 }
    )
  }
}