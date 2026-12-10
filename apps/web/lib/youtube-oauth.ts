// YouTube OAuth2 integration for live streaming
// Handles OAuth flow, token refresh, and broadcast creation

interface YouTubeTokens {
  access_token: string
  refresh_token: string
  expires_at: number
  scope: string
}

interface YouTubeBroadcast {
  id: string
  title: string
  status: string
  stream_url: string
  embed_url: string
}

const YOUTUBE_CLIENT_ID = process.env.YOUTUBE_CLIENT_ID!
const YOUTUBE_CLIENT_SECRET = process.env.YOUTUBE_CLIENT_SECRET!
const YOUTUBE_REDIRECT_URI = process.env.YOUTUBE_REDIRECT_URI || 'http://localhost:3000/api/auth/callback/youtube'

const YOUTUBE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const YOUTUBE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3'

export function getYouTubeAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: YOUTUBE_CLIENT_ID,
    redirect_uri: YOUTUBE_REDIRECT_URI,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/youtube.readonly',
    access_type: 'offline',
    prompt: 'consent',
    state,
  })
  return `${YOUTUBE_AUTH_URL}?${params.toString()}`
}

export async function exchangeCodeForTokens(code: string): Promise<YouTubeTokens> {
  const res = await fetch(YOUTUBE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: YOUTUBE_CLIENT_ID,
      client_secret: YOUTUBE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: YOUTUBE_REDIRECT_URI,
    }),
  })

  if (!res.ok) {
    const error = await res.json()
    throw new Error(`Token exchange failed: ${error.error_description || error.error}`)
  }

  const data = await res.json()
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
    scope: data.scope,
  }
}

export async function refreshYouTubeAccessToken(refreshToken: string): Promise<{ access_token: string; expires_at: number }> {
  const res = await fetch(YOUTUBE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: YOUTUBE_CLIENT_ID,
      client_secret: YOUTUBE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })

  if (!res.ok) {
    throw new Error('Failed to refresh YouTube token')
  }

  const data = await res.json()
  return {
    access_token: data.access_token,
    expires_at: Date.now() + data.expires_in * 1000,
  }
}

export async function createYouTubeBroadcast(
  accessToken: string,
  title: string,
  scheduledStartTime?: Date
): Promise<YouTubeBroadcast> {
  const body: any = {
    snippet: {
      title,
      scheduled_start_time: scheduledStartTime?.toISOString() || new Date().toISOString(),
    },
    status: {
      privacy_status: 'public',
      self_declared_made_for_kids: false,
    },
    content_details: {
      enable_auto_start: true,
      enable_auto_stop: true,
    },
  }

  const res = await fetch(`${YOUTUBE_API_BASE}/liveBroadcasts?part=snippet,status,content_details`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const error = await res.json()
    throw new Error(`Broadcast creation failed: ${error.error?.message || 'Unknown error'}`)
  }

  const data = await res.json()
  return {
    id: data.id,
    title: data.snippet.title,
    status: data.status.life_cycle_status,
    stream_url: `https://youtube.com/watch?v=${data.id}`,
    embed_url: `https://youtube.com/embed/${data.id}`,
  }
}

export async function createYouTubeStream(accessToken: string): Promise<{ id: string; stream_url: string }> {
  const body = {
    snippet: { title: 'ChessStream Live Stream' },
    cdn: {
      frame_rate: '30fps',
      ingestion_type: 'rtmp',
      resolution: '720p',
    },
  }

  const res = await fetch(`${YOUTUBE_API_BASE}/liveStreams?part=snippet,cdn`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const error = await res.json()
    throw new Error(`Stream creation failed: ${error.error?.message || 'Unknown error'}`)
  }

  const data = await res.json()
  const ingestionAddress = data.cdn.ingestion_info.ingestion_address
  const streamName = data.cdn.ingestion_info.stream_name

  return {
    id: data.id,
    stream_url: `${ingestionAddress}/${streamName}`,
  }
}

export async function bindBroadcastToStream(
  accessToken: string,
  broadcastId: string,
  streamId: string
): Promise<void> {
  const res = await fetch(`${YOUTUBE_API_BASE}/liveBroadcasts/bind?part=snippet,status,content_details&id=${broadcastId}&stream_id=${streamId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  })

  if (!res.ok) {
    const error = await res.json()
    throw new Error(`Binding failed: ${error.error?.message || 'Unknown error'}`)
  }
}

export async function getYouTubeUserInfo(accessToken: string): Promise<{ channel_id: string; channel_title: string }> {
  const res = await fetch(`${YOUTUBE_API_BASE}/channels?part=snippet&mine=true`, {
    headers: { 'Authorization': `Bearer ${accessToken}` },
  })

  if (!res.ok) {
    throw new Error('Failed to fetch YouTube user info')
  }

  const data = await res.json()
  return {
    channel_id: data.items[0]?.id,
    channel_title: data.items[0]?.snippet?.title,
  }
}