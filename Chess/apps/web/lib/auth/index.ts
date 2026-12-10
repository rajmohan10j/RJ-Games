import jwt from 'jsonwebtoken'
import { createServerClient } from './supabase'

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_min_32_chars'
const JWT_EXPIRY = '7d'
const REFRESH_EXPIRY = '30d'

export interface TokenPayload {
  userId: string
  email: string
}

export function generateTokens(payload: TokenPayload): { accessToken: string; refreshToken: string } {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY })
  const refreshToken = jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_EXPIRY })
  return { accessToken, refreshToken }
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload
  } catch {
    return null
  }
}

export async function registerUser(email: string, password: string, username: string) {
  const supabase = createServerClient()

  // Check if username exists
  const { data: existingUser } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', username)
    .single()

  if (existingUser) {
    throw new Error('Username already taken')
  }

  // Create auth user
  const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username },
  })

  if (authError || !authUser.user) {
    throw new Error(authError?.message || 'Failed to create user')
  }

  // Create profile
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: authUser.user.id,
      username,
      email,
      rating_blitz: 800,
      rating_bullet: 800,
      rating_rapid: 800,
    })

  if (profileError) {
    throw new Error('Failed to create profile')
  }

  const tokens = generateTokens({ userId: authUser.user.id, email })
  return { user: authUser.user, ...tokens }
}

export async function loginUser(email: string, password: string) {
  const supabase = createServerClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data.user) {
    throw new Error('Invalid credentials')
  }

  const tokens = generateTokens({ userId: data.user.id, email: data.user.email! })
  return { user: data.user, ...tokens }
}

export async function refreshAccessToken(refreshToken: string) {
  const payload = verifyToken(refreshToken)
  if (!payload) {
    throw new Error('Invalid refresh token')
  }

  return generateTokens({ userId: payload.userId, email: payload.email })
}

export async function getUserFromToken(accessToken: string) {
  const payload = verifyToken(accessToken)
  if (!payload) return null

  const supabase = createServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', payload.userId)
    .single()

  return profile
}