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
    const search = searchParams.get('search')
    const myClubs = searchParams.get('myClubs') === 'true'
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    const supabase = createServerClient()

    let query = supabase
      .from('clubs')
      .select(`
        *,
        owner:profiles!clubs_owner_id_fkey(username, avatar_url, rating_blitz),
        members:club_members(count)
      `)
      .order('member_count', { ascending: false })
      .range(offset, offset + limit - 1)

    if (myClubs) {
      query = query.eq('owner_id', user.id)
    }

    if (search) {
      query = query.ilike('name', `%${search}%`)
    }

    const { data: clubs, error } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch clubs' }, { status: 500 })
    }

    // Add member count
    const clubsWithMembers = (clubs || []).map(club => ({
      ...club,
      member_count: club.members?.[0]?.count || 1,
    }))

    return NextResponse.json({ clubs: clubsWithMembers })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch clubs' },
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

    const { name, description, isPrivate, avatarUrl } = await request.json()

    if (!name || name.trim().length < 3) {
      return NextResponse.json({ error: 'Club name must be at least 3 characters' }, { status: 400 })
    }

    if (name.length > 50) {
      return NextResponse.json({ error: 'Club name must be 50 characters or less' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Check if name already exists
    const { data: existing } = await supabase
      .from('clubs')
      .select('id')
      .eq('name', name.trim())
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Club name already taken' }, { status: 400 })
    }

    const { data: club, error } = await supabase
      .from('clubs')
      .insert({
        name: name.trim(),
        description: description?.trim() || '',
        owner_id: user.id,
        is_private: isPrivate || false,
        avatar_url: avatarUrl || null,
      })
      .select()
      .single()

    if (error || !club) {
      return NextResponse.json({ error: 'Failed to create club' }, { status: 500 })
    }

    // Add owner as member
    await supabase
      .from('club_members')
      .insert({
        club_id: club.id,
        user_id: user.id,
        role: 'owner',
      })

    return NextResponse.json({ club })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create club' },
      { status: 500 }
    )
  }
}