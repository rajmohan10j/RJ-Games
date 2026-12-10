'use client'
import { useRef, useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface FeedCardProps {
  game: {
    id: string
    white: { username: string; rating: number; avatar_url?: string }
    black: { username: string; rating: number; avatar_url?: string }
    time_control: string
    status: 'live' | 'ended' | 'paused'
    stream_url?: string
    video_preview_url?: string
    viewers: number
    started_at: string
  }
  variant?: 'live' | 'streamer' | 'clip'
}

export function FeedCard({ game, variant = 'live' }: FeedCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [showControls, setShowControls] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const prefersReducedMotion = useReducedMotion()

  const videoSrc = game.video_preview_url || game.stream_url

  // Auto-play when card is in viewport
  const observerRef = useRef<IntersectionObserver | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (prefersReducedMotion) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && videoSrc && !isPlaying) {
            playVideo()
          } else if (!entry.isIntersecting && isPlaying) {
            pauseVideo()
          }
        })
      },
      { threshold: 0.5, rootMargin: '100px' }
    )

    if (cardRef.current) {
      observerRef.current.observe(cardRef.current)
    }

    return () => {
      if (observerRef.current) observerRef.current.disconnect()
    }
  }, [videoSrc, isPlaying, prefersReducedMotion])

  const playVideo = useCallback(async () => {
    if (!videoRef.current || !videoSrc) return

    try {
      videoRef.current.muted = true
      videoRef.current.volume = 0
      await videoRef.current.play()
      setIsPlaying(true)
    } catch (err) {
      console.warn('Auto-play prevented:', err)
      setError('Auto-play blocked')
      setTimeout(() => setError(null), 3000)
    }
  }, [videoSrc])

  const pauseVideo = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause()
      setIsPlaying(false)
    }
  }, [])

  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted
      setIsMuted(!isMuted)
    }
  }, [isMuted])

  const handleVideoError = useCallback((e: React.SyntheticEvent<HTMLVideoElement>) => {
    console.error('Video error:', e.currentTarget.error)
    setError('Video unavailable')
    setIsPlaying(false)
  }, [])

  const formatViewers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  const statusColors: Record<string, string> = {
    live: 'bg-success/10 text-success border-success',
    ended: 'bg-text-muted/10 text-text-muted border-text-muted',
    paused: 'bg-warning/10 text-warning border-warning',
  }

  return (
    <div
      ref={cardRef}
      className="group bg-surface border border-border rounded-xl overflow-hidden transition-all hover:border-accent/50"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* Video Preview */}
      <div className="relative aspect-video bg-bg overflow-hidden">
        {videoSrc && (
          <video
            ref={videoRef}
            src={videoSrc}
            className="w-full h-full object-cover transition-opacity duration-200"
            muted={true}
            playsInline
            preload="metadata"
            onError={handleVideoError}
            onWaiting={() => setIsPlaying(false)}
            onPlaying={() => setIsPlaying(true)}
          />
        )}
        {!videoSrc && (
          <div className="w-full h-full flex items-center justify-center bg-bg">
            <svg className="w-16 h-16 text-text-muted" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
              <path d="M8 5v14l11-7z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}

        {/* Live Badge */}
        <div className="absolute top-2 left-2">
          <span className={`px-2 py-0.5 rounded text-xs font-bold ${statusColors[game.status] || 'bg-surface'}`}>
            {game.status === 'live' ? '● LIVE' : game.status.toUpperCase()}
          </span>
        </div>

        {/* Viewer Count */}
        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-black/50 rounded text-white text-xs font-medium">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
          {formatViewers(game.viewers)}
        </div>

        {/* Play/Pause Overlay */}
        {(isPlaying || showControls) && (
          <button
            onClick={isPlaying ? pauseVideo : playVideo}
            className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg">
              {isPlaying ? (
                <svg className="w-8 h-8 text-bg mx-1" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              ) : (
                <svg className="w-8 h-8 text-bg ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              )}
            </div>
          </button>
        )}

        {/* Mute Toggle */}
        <button
          onClick={toggleMute}
          className="absolute bottom-2 right-2 p-2 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4C7.58 4 4 7.58 4 12s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z"/></svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3z"/></svg>
          )}
        </button>

        {error && (
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-danger/90 text-white text-xs rounded">
            {error}
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-4 space-y-3">
        {/* Header: Players + Time Control */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={`/profile/${game.white.username}`} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent text-sm font-bold">
                {game.white.username[0].toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-text text-sm">{game.white.username}</p>
                <p className="text-text-muted text-xs">{game.white.rating}</p>
              </div>
            </Link>
            <span className="text-text-muted text-sm">vs</span>
            <Link href={`/profile/${game.black.username}`} className="flex items-center gap-2">
              <div>
                <p className="font-medium text-text text-sm">{game.black.username}</p>
                <p className="text-text-muted text-xs">{game.black.rating}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-on-accent text-sm font-bold">
                {game.black.username[0].toUpperCase()}
              </div>
            </Link>
          </div>
          <span className="px-2 py-1 bg-surface border border-border rounded text-xs font-medium text-text-muted">
            {game.time_control}
          </span>
        </div>

        {/* Meta: Time + Viewers */}
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>{formatTime(game.started_at)}</span>
          <div className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
            <span>{formatViewers(game.viewers)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Link
            href={`/replay/${game.id}`}
            className="flex-1 py-2 px-3 bg-accent text-on-accent rounded-md text-sm font-medium text-center hover:bg-accent-hover transition-colors"
          >
            {game.status === 'live' ? 'Watch Live' : 'View Replay'}
          </Link>
          <button className="px-3 py-2 bg-surface border border-border rounded-md text-sm text-text-muted hover:bg-surface-elevated hover:text-text">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.488 9 12c0-.488-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6.632l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
          </button>
        </div>
      </div>
    </div>
  )
}