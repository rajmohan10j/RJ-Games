import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserFromToken, exchangeCodeForTokens } from '@/lib/youtube-oauth'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')

    if (!code) {
      return NextResponse.redirect(new URL('/stream?error=missing_code', request.url))
    }

    // Verify state (in production, validate against stored state)
    if (state !== 'youtube_oauth') {
      return NextResponse.redirect(new URL('/stream?error=invalid_state', request.url))
    }

    // Exchange code for tokens
    const tokens = await exchangeCodeForTokens(code)

    // Get user from session
    const accessToken = request.cookies.get('access_token')?.value
    const { getUserFromToken } = await import('@/lib/auth')
    const user = await getUserFromToken(accessToken || '')

    if (!user) {
      return NextResponse.redirect(new URL('/login?error=session_expired', request.url))
    }

    // Store tokens in database
    const supabase = createServerClient()

    await supabase
      .from('profiles')
      .update({
        youtube_access_token: tokens.access_token,
        youtube_refresh_token: tokens.refresh_token,
        youtube_token_expires_at: new Date(tokens.expires_at).toISOString(),
      })
      .eq('id', user.id)

    // Get YouTube channel info
    const { getYouTubeUserInfo } = await import('@/lib/youtube-oauth')
    const channelInfo = await getYouTubeUserInfo(tokens.access_token)

    // Store channel info
    await supabase
      .from('profiles')
      .update({
        youtube_channel_id: channelInfo.channel_id,
        youtube_channel_title: channelInfo.channel_title,
      })
      .eq('id', user.id)

    // Redirect back to stream page with success
    return NextResponse.redirect(new URL('/stream?connected=youtube', request.url))
  } catch (error) {
    console.error('YouTube OAuth callback error:', error)
    return NextResponse.redirect(new URL('/stream?error=oauth_failed', request.url))
  }
}