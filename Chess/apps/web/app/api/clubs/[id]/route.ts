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

    const { data: club, error } = await supabase
      .from('clubs')
      .select(`
        *,
        owner:profiles!clubs_owner_id_fkey(username, avatar_url, rating_blitz, title),
        members:club_members(
          user_id,
          role,
          joined_at,
          profile:profiles!club_members_user_id_fkey(username, avatar_url, rating_blitz, title)
        )
      `)
      .eq('id', id)
      .single()

    if (error || !club) {
      return NextResponse.json({ error: 'Club not found' }, { status: 404 })
    }

    // Check if user is a member
    const { data: membership } = await supabase
      .from('club_members')
      .select('role')
      .eq('club_id', id)
      .eq('user_id', user.id)
      .single()

    // Get member count
    const { count: memberCount } = await supabase
      .from('club_members')
      .select('*', { count: 'exact', head: true })
      .eq('club_id', id)

    // Get upcoming events
    const { data: events } = await supabase
      .from('club_events')
      .select('*')
      .eq('club_id', id)
      .gte('start_at', new Date().toISOString())
      .order('start_at', { ascending: true })
      .limit(5)

    return NextResponse.json({
      club: {
        ...club,
        member_count: memberCount || 0,
        user_role: membership?.role || null,
        is_member: !!membership,
        events: events || [],
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch club' },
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
    const { name, description, isPrivate, avatarUrl, bannerUrl } = await request.json()
    const supabase = createServerClient()

    // Verify ownership
    const { data: club } = await supabase
      .from('clubs')
      .select('owner_id')
      .eq('id', id)
      .single()

    if (!club || club.owner_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const updates: any = { updated_at: new Date().toISOString() }
    if (name !== undefined) updates.name = name.trim()
    if (description !== undefined) updates.description = description?.trim() || ''
    if (isPrivate !== undefined) updates.is_private = isPrivate
    if (avatarUrl !== undefined) updates.avatar_url = avatarUrl
    if (bannerUrl !== undefined) updates.banner_url = bannerUrl

    const { data: updated, error } = await supabase
      .from('clubs')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update club' }, { status: 500 })
    }

    return NextResponse.json({ club: updated })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update club' },
      { status: 500 }
    )
  }
}