import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createServerClient()

    const { data: moves, error } = await supabase
      .from('moves')
      .select('*')
      .eq('game_id', id)
      .order('move_number', { ascending: true })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch moves' }, { status: 500 })
    }

    return NextResponse.json({ moves: moves || [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch moves' },
      { status: 500 }
    )
  }
}