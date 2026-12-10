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
    const limit = parseInt(searchParams.get('limit') || '50')
    const before = searchParams.get('before') // cursor for pagination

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
      .from('club_chat_messages')
      .select(`
        *,
        user:profiles!club_chat_messages_user_id_fkey(username, avatar_url, rating_blitz)
      `)
      .eq('club_id', id)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (before) {
      query = query.lt('created_at', before)
    }

    const { data: messages, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
    }

    return NextResponse.json({ messages: (messages || []).reverse() })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch messages' },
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
    const { text } = await request.json()

    if (!text || text.trim().length === 0 || text.length > 1000) {
      return NextResponse.json({ error: 'Message must be 1-1000 characters' }, { status: 400 })
    }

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

    const { data: message, error } = await supabase
      .from('club_chat_messages')
      .insert({
        club_id: id,
        user_id: user.id,
        text: text.trim(),
      })
      .select(`
        *,
        user:profiles!club_chat_messages_user_id_fkey(username, avatar_url, rating_blitz)
      `)
      .single()

    if (error || !message) {
      return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
    }

    return NextResponse.json({ message })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send message' },
      { status: 500 }
    )
  }
}