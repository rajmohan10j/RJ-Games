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

    const { data: puzzle, error } = await supabase
      .from('personalized_puzzles')
      .select('*')
      .eq('id', id)
      .eq('student_id', user.id)
      .single()

    if (error || !puzzle) {
      return NextResponse.json({ error: 'Puzzle not found' }, { status: 404 })
    }

    return NextResponse.json({ puzzle })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch puzzle' },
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
    const supabase = createServerClient()

    // Verify ownership
    const { data: puzzle } = await supabase
      .from('personalized_puzzles')
      .select('*')
      .eq('id', id)
      .eq('student_id', user.id)
      .single()

    if (!puzzle) {
      return NextResponse.json({ error: 'Puzzle not found' }, { status: 404 })
    }

    // Update puzzle status
    const { data: updated, error } = await supabase
      .from('personalized_puzzles')
      .update({
        status: 'solved',
        attempts: puzzle.attempts + 1,
        solved_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error || !updated) {
      return NextResponse.json({ error: 'Failed to update puzzle' }, { status: 500 })
    }

    return NextResponse.json({ puzzle: updated })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to solve puzzle' },
      { status: 500 }
    )
  }
}