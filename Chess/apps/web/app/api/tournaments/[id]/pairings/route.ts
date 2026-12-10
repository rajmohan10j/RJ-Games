import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { getUserFromToken } from '@/lib/auth'

async function hasPlayedBefore(supabase: any, tournamentId: string, userId1: string, userId2: string): Promise<boolean> {
  const { data } = await supabase
    .from('tournament_pairings')
    .select('id')
    .eq('white_id', userId1)
    .eq('black_id', userId2)
    .single()
  return !!data
}

async function generateSwissPairings(supabase: any, tournamentId: string, tournament: any, roundNumber: number): Promise<any[]> {
  const { data: standings } = await supabase
    .from('tournament_standings')
    .select('user_id, score, buchholz, sonneborn_berger, games_played, wins, draws, losses')
    .eq('tournament_id', tournamentId)
    .order('rank', { ascending: true })

  const pairings: any[] = []
  const used = new Set<string>()

  for (const player of standings || []) {
    if (used.has(player.user_id)) continue

    const opponent = (standings || []).find(p =>
      !used.has(p.user_id) &&
      p.user_id !== player.user_id &&
      Math.abs(p.score - player.score) <= 0.5 &&
      !(await hasPlayedBefore(supabase, tournamentId, player.user_id, p.user_id))
    )

    if (opponent) {
      pairings.push({ whiteId: player.user_id, blackId: opponent.user_id })
      used.add(player.user_id)
      used.add(opponent.user_id)
    } else {
      // Bye
      pairings.push({ whiteId: player.user_id, blackId: null })
    }
  }

  return pairings
}

async function generateRoundRobinPairings(supabase: any, tournamentId: string, tournament: any, roundNumber: number): Promise<any[]> {
  const { data: participants } = await supabase
    .from('tournament_participants')
    .select('user_id')
    .eq('tournament_id', tournamentId)
    .eq('status', 'active')

  const players = (participants || []).map(p => p.user_id)
  const n = players.length

  if (n % 2 !== 0) return []

  const half = n / 2
  const fixed = players[0]
  const rotating = players.slice(1)

  const rotated = rotateArray(rotating, roundNumber - 1)

  const pairings: any[] = []
  pairings.push({ whiteId: fixed, blackId: rotating[rotating.length - 1] })

  for (let i = 1; i < half; i++) {
    const p1 = rotating[i - 1]
    const p2 = rotating[rotating.length - i]
    pairings.push({ whiteId: p1, blackId: p2 })
  }

  return pairings
}

function rotateArray(arr: any[], rotations: number): any[] {
  const len = arr.length
  const result = new Array(len)
  for (let i = 0; i < len; i++) {
    result[(i + rotations) % len] = arr[i]
  }
  return result
}

async function generateEliminationPairings(supabase: any, tournamentId: string, tournament: any, roundNumber: number): Promise<any[]> {
  const { data: participants } = await supabase
    .from('tournament_participants')
    .select('user_id')
    .eq('tournament_id', tournamentId)
    .eq('status', 'active')

  const players = (participants || []).map(p => p.user_id)

  if (players.length % 2 !== 0) return []

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, rating_blitz')
    .in('id', `(${players.map(p => `'${p}'`).join(',')})`)

  const ratingMap = new Map(profiles?.forEach(p => ratingMap.set(p.id, p.rating_blitz)) || [])

  players.sort((a, b) => (ratingMap.get(b) || 0) - (ratingMap.get(a) || 0))

  const pairings: any[] = []
  for (let i = 0; i < players.length / 2; i++) {
    const p1 = players[i]
    const p2 = players[players.length - 1 - i]
    pairings.push({ whiteId: p1, blackId: p2 })
  }

  return pairings
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    const user = await getUserFromToken(accessToken || '')

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const roundNumber = parseInt(searchParams.get('round') || '1')

    const supabase = createServerClient()

    const { data: tournament } = await supabase
      .from('tournaments')
      .select('format, current_round')
      .eq('id', id)
      .single()

    if (!tournament) {
      return NextResponse.json({ error: 'Tournament not found' }, { status: 404 })
    }

    const { data: round } = await supabase
      .from('tournament_rounds')
      .select('*')
      .eq('tournament_id', id)
      .eq('round_number', roundNumber)
      .single()

    if (!round) {
      return NextResponse.json({ pairings: [] })
    }

    const { data: pairings } = await supabase
      .from('tournament_pairings')
      .select(`
        *,
        white:profiles!tournament_pairings_white_id_fkey(username, avatar_url, rating_blitz),
        black:profiles!tournament_pairings_black_id_fkey(username, avatar_url, rating_blitz)
      `)
      .eq('round_id', round.id)
      .order('board_number', { ascending: true })

    return NextResponse.json({ pairings: pairings || [], round: tournament.current_round })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch pairings' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    const user = await getUserFromToken(accessToken || '')

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const supabase = createServerClient()

    const { data: tournament } = await supabase
      .from('tournaments')
      .select('format, status, current_round')
      .eq('id', id)
      .single()

    if (!tournament || tournament.organizer_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    if (tournament.status !== 'registration_closed') {
      return NextResponse.json({ error: 'Tournament not ready for pairing' }, { status: 400 })
    }

    const nextRound = tournament.current_round + 1

    const { data: round, error: roundError } = await supabase
      .from('tournament_rounds')
      .insert({
        tournament_id: id,
        round_number: nextRound,
        status: 'pairing',
      })
      .select()
      .single()

    if (roundError || !round) {
      return NextResponse.json({ error: 'Failed to create round' }, { status: 500 })
    }

    let pairings: any[] = []

    if (tournament.format === 'swiss') {
      pairings = await generateSwissPairings(supabase, id, tournament, nextRound)
    } else if (tournament.format === 'round_robin') {
      pairings = await generateRoundRobinPairings(supabase, id, tournament, nextRound)
    } else if (tournament.format === 'single_elimination') {
      pairings = await generateEliminationPairings(supabase, id, tournament, nextRound)
    }

    const pairingsData = pairings.map((p, i) => ({
      round_id: round.id,
      white_id: p.whiteId,
      black_id: p.blackId,
      board_number: i + 1,
      result: 'unfinished',
    }))

    const { error: pairingsError } = await supabase
      .from('tournament_pairings')
      .insert(pairingsData)

    if (pairingsError) {
      return NextResponse.json({ error: 'Failed to create pairings' }, { status: 500 })
    }

    await supabase
      .from('tournaments')
      .update({ current_round: nextRound, status: 'in_progress', updated_at: new Date().toISOString() })
      .eq('id', id)

    const { data: pairingsDataFull } = await supabase
      .from('tournament_pairings')
      .select(`
        *,
        white:profiles!tournament_pairings_white_id_fkey(username, avatar_url, rating_blitz),
        black:profiles!tournament_pairings_black_id_fkey(username, avatar_url, rating_blitz)
      `)
      .eq('round_id', round.id)
      .order('board_number', { ascending: true })

    return NextResponse.json({ pairings: pairingsDataFull || [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate pairings' },
      { status: 500 }
    )
  }
}

async function hasPlayedBefore(supabase: any, tournamentId: string, userId1: string, userId2: string): Promise<boolean> {
  const { data } = await supabase
    .from('tournament_pairings')
    .select('id')
    .eq('white_id', userId1)
    .eq('black_id', userId2)
    .single()
  return !!data
}

async function generateSwissPairings(supabase: any, tournamentId: string, tournament: any, roundNumber: number): Promise<any[]> {
  const { data: standings } = await supabase
    .from('tournament_standings')
    .select('user_id, score, buchholz, sonneborn_berger, games_played, wins, draws, losses')
    .eq('tournament_id', tournamentId)
    .order('rank', { ascending: true })

  const pairings: any[] = []
  const used = new Set<string>()

  for (const player of standings || []) {
    if (used.has(player.user_id)) continue

    const opponent = (standings || []).find(p =>
      !used.has(p.user_id) &&
      p.user_id !== player.user_id &&
      Math.abs(p.score - player.score) <= 0.5 &&
      !(await hasPlayedBefore(supabase, tournamentId, player.user_id, p.user_id))
    )

    if (opponent) {
      pairings.push({ whiteId: player.user_id, blackId: opponent.user_id })
      used.add(player.user_id)
      used.add(opponent.user_id)
    } else {
      pairings.push({ whiteId: player.user_id, blackId: null })
    }
  }

  return pairings
}

async function generateRoundRobinPairings(supabase: any, tournamentId: string, tournament: any, roundNumber: number): Promise<any[]> {
  const { data: participants } = await supabase
    .from('tournament_participants')
    .select('user_id')
    .eq('tournament_id', tournamentId)
    .eq('status', 'active')

  const players = (participants || []).map(p => p.user_id)
  const n = players.length

  if (n % 2 !== 0) return []

  const half = n / 2
  const fixed = players[0]
  const rotating = players.slice(1)

  const rotated = rotateArray(rotating, roundNumber - 1)

  const pairings: any[] = []
  pairings.push({ whiteId: fixed, blackId: rotating[rotating.length - 1] })

  for (let i = 1; i < half; i++) {
    const p1 = rotating[i - 1]
    const p2 = rotating[rotating.length - i]
    pairings.push({ whiteId: p1, blackId: p2 })
  }

  return pairings
}

function rotateArray(arr: any[], rotations: number): any[] {
  const len = arr.length
  const result = new Array(len)
  for (let i = 0; i < len; i++) {
    result[(i + rotations) % len] = arr[i]
  }
  return result
}

async function generateEliminationPairings(supabase: any, tournamentId: string, tournament: any, roundNumber: number): Promise<any[]> {
  const { data: participants } = await supabase
    .from('tournament_participants')
    .select('user_id')
    .eq('tournament_id', tournamentId)
    .eq('status', 'active')

  const players = (participants || []).map(p => p.user_id)

  if (players.length % 2 !== 0) return []

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, rating_blitz')
    .in('id', `(${players.map(p => `'${p}'`).join(',')})`)

  const ratingMap = new Map()
  profiles?.forEach(p => ratingMap.set(p.id, p.rating_blitz))

  players.sort((a, b) => (ratingMap.get(b) || 0) - (ratingMap.get(a) || 0))

  const pairings: any[] = []
  for (let i = 0; i < players.length / 2; i++) {
    const p1 = players[i]
    const p2 = players[players.length - 1 - i]
    pairings.push({ whiteId: p1, blackId: p2 })
  }

  return pairings
}