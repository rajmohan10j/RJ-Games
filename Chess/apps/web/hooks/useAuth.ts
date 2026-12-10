'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  email: string
  username: string
  rating_blitz: number
  is_mentor: boolean
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const initAuth = async () => {
      // Get access token from cookie
      const token = document.cookie.split('; ').find(row => row.startsWith('access_token='))?.split('=')[1] || null
      if (token) {
        setAccessToken(token)
        try {
          const res = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (res.ok) {
            const { user } = await res.json()
            setUser(user)
          } else {
            // Token invalid, clear cookies
            document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
            document.cookie = 'refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
          }
        } catch {
          // Ignore errors
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!res.ok) throw new Error('Login failed')
    const data = await res.json()
    setAccessToken(data.accessToken)
    setUser(data.user)
    router.push('/play')
  }, [])

  const register = useCallback(async (email: string, password: string, username: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, username }),
    })
    if (!res.ok) throw new Error('Registration failed')
    const data = await res.json()
    setAccessToken(data.accessToken)
    setUser(data.user)
    router.push('/play')
  }, [])

  const logout = useCallback(() => {
    document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
    document.cookie = 'refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
    setUser(null)
    setAccessToken(null)
    router.push('/login')
  }, [])

  return { user, accessToken, loading, login, register, logout }
}