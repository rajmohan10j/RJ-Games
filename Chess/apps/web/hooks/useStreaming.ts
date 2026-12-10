'use client'
import { useRef, useState, useCallback, useEffect } from 'react'

interface StreamState {
  status: 'idle' | 'connecting' | 'live' | 'ended' | 'error'
  streamUrl: string | null
  previewUrl: string | null
  error: string | null
  bitrate: number
  viewers: number
}

interface UseStreamingOptions {
  gameId: string
  accessToken: string
  onStreamCreated?: (streamUrl: string) => void
  onStatusChange?: (status: StreamState['status']) => void
}

export function useStreaming({ gameId, accessToken, onStreamCreated, onStatusChange }: UseStreamingOptions) {
  const [state, setState] = useState<StreamState>({
    status: 'idle',
    streamUrl: null,
    previewUrl: null,
    error: null,
    bitrate: 2500,
    viewers: 0,
  })

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const websocketRef = useRef<WebSocket | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const updateState = useCallback((partial: Partial<StreamState>) => {
    setState(prev => {
      const next = { ...prev, ...partial }
      if (partial.status && partial.status !== prev.status) {
        onStatusChange?.(partial.status)
      }
      return next
    })
  }, [onStatusChange])

  const startCapture = useCallback(async (canvas: HTMLCanvasElement, audioEnabled = true) => {
    try {
      setState(prev => ({ ...prev, status: 'connecting', error: null }))

      // Capture canvas stream (30fps)
      const canvasStream = canvas.captureStream(30)

      // Get audio if enabled
      let audioStream: MediaStream | null = null
      if (audioEnabled) {
        try {
          audioStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        } catch (err) {
          console.warn('Audio capture failed:', err)
        }
      }

      // Combine video + audio
      const combinedStream = new MediaStream()
      canvasStream.getVideoTracks().forEach(t => combinedStream.addTrack(t))
      if (audioStream) {
        audioStream.getAudioTracks().forEach(t => combinedStream.addTrack(t))
      }

      streamRef.current = combinedStream

      // Create MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm'

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 2500000, // 2.5 Mbps
      })

      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType })
        const url = URL.createObjectURL(blob)
        setState(prev => ({ ...prev, previewUrl: url }))
      }

      recorder.start(100) // Collect data every 100ms
      setState(prev => ({ ...prev, status: 'live' }))

      // Connect to Restream RTMP (via WebSocket proxy)
      await connectToRestream(combinedStream)

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start capture'
      setState(prev => ({ ...prev, status: 'error', error: message }))
    }
  }, [onStatusChange])

  const connectToRestream = useCallback(async (stream: MediaStream) => {
    // In production, this connects to Restream's RTMP ingest via a WebSocket proxy
    // For now, we'll simulate the connection
    console.log('Connecting to Restream RTMP...')

    // Simulate Restream connection
    // Real implementation would use Restream's API to get RTMP URL + stream key
    // Then pipe MediaRecorder output to RTMP via a relay server

    // For now, just track viewers via polling
    const pollViewers = setInterval(async () => {
      try {
        const res = await fetch(`/api/streams/${gameId}/viewers`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
        })
        if (res.ok) {
          const data = await res.json()
          setState(prev => ({ ...prev, viewers: data.count }))
        }
      } catch {
        // Ignore polling errors
      }
    }, 5000)

    // Cleanup on stop
    return () => clearInterval(pollViewers)
  }, [gameId])

  const stopCapture = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }

    // Stop all tracks
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null

    // Close websocket
    websocketRef.current?.close()
    websocketRef.current = null

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }

    setState(prev => ({ ...prev, status: 'ended' }))
  }, [])

  const goLive = useCallback(async (canvas: HTMLCanvasElement) => {
    // First create stream via API
    try {
      const res = await fetch('/api/streams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ gameId, title: `ChessStream Live - ${gameId.slice(0, 8)}` }),
      })

      if (!res.ok) throw new Error('Failed to create stream')

      const { stream } = await res.json()

      // Start local capture
      // Canvas element needs to be passed from the component
      // The component will call startCapture with the canvas ref

      return stream
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to go live'
      setState(prev => ({ ...prev, status: 'error', error: message }))
      throw err
    }
  }, [accessToken, gameId])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCapture()
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [stopCapture])

  return {
    ...state,
    startCapture,
    stopCapture,
    goLive,
  }
}