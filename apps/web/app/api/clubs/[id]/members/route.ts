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
    const role = searchParams.get('role')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const supabase = createServerClient()

    // Check if user is a member
    const { data: membership } = await supabase
      .from('club_members')
      .select('role')
      .eq('club_id', id)
      .eq('user_id', user.id)
      .single()

    if (!membership) {
      return NextResponse.json({ error: 'Not a member of this club' }, { status: 403 })
    }

    let query = supabase
      .from('club_members')
      .select(`
        *,
        profile:profiles!club_members_user_id_fkey(username, avatar_url, rating_blitz, title, is_mentor)
      `)
      .eq('club_id', id)
      .order('role', { ascending: false })
      .order('joined_at', { ascending: true })
      .range(offset, offset + limit - 1)

    if (role) {
      query = query.eq('role', role)
    }

    const { data: members, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch members' }, { status: 500 })
    }

    return NextResponse.json({ members: members || [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch members' },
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

    // Check if club exists and is public or user is already member
    const { data: club } = await supabase
      .from('clubs')
      .select('is_private')
      .eq('id', id)
      .single()

    if (!club) {
      return NextResponse.json({ error: 'Club not found' }, { status: 404 })
    }

    // Check if already a member
    const { data: existing } = await supabase
      .from('club_members')
      .select('user_id')
      .eq('club_id', id)
      .eq('user_id', user.id)
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Already a member' }, { status: 400 })
    }

    // Check if club is private
    if (club.is_private) {
      return NextResponse.json({ error: 'This club is private. Request an invite from a member.' }, { status: 403 })
    }

    // Join club
    const { data: member, error } = await supabase
      .from('club_members')
      .insert({
        club_id: id,
        user_id: user.id,
        role: 'member',
      })
      .select()
      .single()

    if (error || !member) {
      return NextResponse.json({ error: 'Failed to join club' }, { status: 500 })
    }

    // Increment member count
    await supabase.rpc('increment_member_count', { club_id: id })

    return NextResponse.json({ member })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to join club' },
      { status: 500 }
    )
  }
}

export async function DELETE(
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
    const targetUserId = searchParams.get('userId') || user.id

    const supabase = createServerClient()

    // Check permissions
    const { data: membership } = await supabase
      .from('club_members')
      .select('role')
      .eq('club_id', id)
      .eq('user_id', user.id)
      .single()

    if (!membership) {
      return NextResponse.json({ error: 'Not a member of this club' }, { status: 403 })
    }

    // Can only remove self, or if admin/owner removing others
    const isOwner = membership.role === 'owner'
    const isAdmin = membership.role === 'admin'
    const isSelf = targetUserId === user.id

    if (!isSelf && !isAdmin && !isOwner) {
      return NextResponse.json({ error: 'Not authorized to remove this member' }, { status: 403 })
    }

    // Can't remove owner
    const { data: targetMember } = await supabase
      .from('club_members')
      .select('role')
      .eq('club_id', id)
      .eq('user_id', targetUserId)
      .single()

    if (targetMember?.role === 'owner') {
      return NextResponse.json({ error: 'Cannot remove club owner' }, { status: 403 })
    }

    const { error } = await supabase
      .from('club_members')
      .delete()
      .eq('club_id', id)
      .eq('user_id', targetUserId)

    if (error) {
      return NextResponse.json({ error: 'Failed to remove member' }, { status: 500 })
    }

    // Decrement member count
    await supabase.rpc('decrement_member_count', { club_id: id })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to remove member' },
      { status: 500 }
    )
  }
}