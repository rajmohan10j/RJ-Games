import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserFromToken } from '@/lib/auth'

// Restream API integration
async function createRestreamBroadcast(gameId: string, streamTitle: string) {
  const clientId = process.env.RESTREAM_CLIENT_ID
  const clientSecret = process.env.RESTREAM_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    throw new Error('Restream credentials not configured')
  }

  // Get OAuth token
  const tokenRes = await fetch('https://api.restream.io/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
  })

  if (!tokenRes.ok) {
    throw new Error('Failed to get Restream token')
  }

  const { access_token } = await tokenRes.json()

  // Create broadcast
  const broadcastRes = await fetch('https://api.restream.io/v1/channels', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: streamTitle,
      platforms: ['youtube'],
      scheduled_at: new Date().toISOString(),
    }),
  })

  if (!broadcastRes.ok) {
    throw new Error('Failed to create Restream broadcast')
  }

  return await broadcastRes.json()
}

export async function POST(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    const user = await getUserFromToken(accessToken || '')

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { gameId, title } = await request.json()

    if (!gameId) {
      return NextResponse.json({ error: 'Game ID required' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Verify game ownership
    const { data: game } = await supabase
      .from('games')
      .select('white_id, black_id')
      .eq('id', gameId)
      .single()

    if (!game || (game.white_id !== user.id && game.black_id !== user.id)) {
      return NextResponse.json({ error: 'Game not found or not your game' }, { status: 404 })
    }

    // Create Restream broadcast
    const broadcast = await createRestreamBroadcast(gameId, title || `ChessStream Live - Game ${gameId.slice(0, 8)}`)

    // Save stream record
    const { data: stream, error } = await supabase
      .from('streams')
      .insert({
        user_id: user.id,
        game_id: gameId,
        platform: 'youtube',
        restream_stream_id: broadcast.id,
        stream_url: broadcast.url || `https://youtube.com/watch?v=${broadcast.id}`,
        video_preview_url: broadcast.embed_url || broadcast.url,
        status: 'live',
      })
      .select()
      .single()

    if (error || !stream) {
      return NextResponse.json({ error: 'Failed to save stream' }, { status: 500 })
    }

    // Update game with stream_id
    await supabase
      .from('games')
      .update({ stream_id: stream.id })
      .eq('id', gameId)

    return NextResponse.json({ stream })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create stream' },
      { status: 500 }
    )
  }
}