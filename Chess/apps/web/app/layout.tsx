import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'ChessStream — Play, Stream, Learn',
  description: 'Play live chess with native YouTube streaming and AI mentor analysis.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="bg-bg text-text min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  )
}
