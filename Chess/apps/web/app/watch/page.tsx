'use client'
import { FeedCard } from '@/components/FeedCard'

// Mock live games data - in production this comes from API
const mockLiveGames = [
  {
    id: 'game-1',
    white: { username: 'Hikaru', rating: 2850, avatar_url: null },
    black: { username: 'Magnus', rating: 2882, avatar_url: null },
    time_control: '3+2',
    status: 'live' as const,
    stream_url: 'https://youtube.com/watch?v=abc123',
    video_preview_url: 'https://example.com/preview1.mp4',
    viewers: 12543,
    started_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'game-2',
    white: { username: 'GothamChess', rating: 2500, avatar_url: null },
    black: { username: 'AnnaCramling', rating: 2200, avatar_url: null },
    time_control: '5+3',
    status: 'live' as const,
    stream_url: 'https://youtube.com/watch?v=def456',
    video_preview_url: 'https://example.com/preview2.mp4',
    viewers: 8921,
    started_at: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
  {
    id: 'game-3',
    white: { username: 'BotezLive', rating: 2350, avatar_url: null },
    black: { username: 'ChessBrah', rating: 2450, avatar_url: null },
    time_control: '10+0',
    status: 'live' as const,
    stream_url: 'https://youtube.com/watch?v=ghi789',
    video_preview_url: 'https://example.com/preview3.mp4',
    viewers: 5634,
    started_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  },
  {
    id: 'game-4',
    white: { username: 'EricRosen', rating: 2400, avatar_url: null },
    black: { username: 'Danya', rating: 2550, avatar_url: null },
    time_control: '3+2',
    status: 'live' as const,
    stream_url: 'https://youtube.com/watch?v=jkl012',
    video_preview_url: 'https://example.com/preview4.mp4',
    viewers: 3421,
    started_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: 'game-5',
    white: { username: 'NemoZhou', rating: 2300, avatar_url: null },
    black: { username: 'ItsAndre', rating: 2250, avatar_url: null },
    time_control: '1+0',
    status: 'live' as const,
    stream_url: 'https://youtube.com/watch?v=mno345',
    video_preview_url: 'https://example.com/preview5.mp4',
    viewers: 2108,
    started_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  },
  {
    id: 'game-6',
    white: { username: 'GMHikaru', rating: 2850, avatar_url: null },
    black: { username: 'FMJubi', rating: 2300, avatar_url: null },
    time_control: '3+2',
    status: 'ended' as const,
    stream_url: 'https://youtube.com/watch?v=pqr678',
    video_preview_url: 'https://example.com/preview6.mp4',
    viewers: 15600,
    started_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
]

export default function WatchPage() {
  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <header className="h-[56px] bg-surface border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8 text-accent" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L10 8H4L10 12L6 18H12L16 12L22 8H16L12 2Z" />
          </svg>
          <span className="text-xl font-bold text-text">ChessStream</span>
        </div>
        <nav className="flex items-center gap-4">
          <a href="/play" className="text-text-muted hover:text-text">Play</a>
          <a href="/learn" className="text-text-muted hover:text-text">Learn</a>
          <a href="/watch" className="text-accent font-medium">Watch</a>
        </nav>
      </header>
      <main className="flex-1 px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-text">Live Games</h1>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 bg-success/10 text-success rounded text-xs font-bold">● LIVE</span>
            <span className="text-text-muted text-sm">Auto-play on hover</span>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {mockLiveGames.map((game) => (
            <FeedCard key={game.id} game={game} />
          ))}
        </div>
      </main>
    </div>
  )
}