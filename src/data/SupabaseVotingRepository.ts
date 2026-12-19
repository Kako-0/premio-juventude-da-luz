import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Ballot, VoteTally } from '../domain/types'
import { VotingError, type VotingErrorCode, type VotingRepository } from './VotingRepository'

type ResultRow = { category_id: string; nominee_id: string; votes: number | string }

/**
 * Implementação com Supabase. Toda regra importante (prazo, um voto por
 * pessoa, sigilo do resultado) fica no banco: veja supabase/migrations.
 */
export class SupabaseVotingRepository implements VotingRepository {
  private readonly client: SupabaseClient

  constructor(url: string, publishableKey: string) {
    this.client = createClient(url, publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  }

  async hasVoted(): Promise<boolean> {
    // Sem sessão, este navegador nunca votou: não criamos usuário só para checar.
    const { data } = await this.client.auth.getSession()
    if (!data.session) return false

    const { data: voted, error } = await this.client.rpc('has_voted')
    if (error) throw toVotingError(error)
    return voted === true
  }

  async submitBallot(ballot: Ballot): Promise<void> {
    await this.ensureSession()
    let { error } = await this.client.rpc('cast_ballot', { p_votes: ballot })

    // Sessão guardada no navegador, mas o usuário anônimo não existe mais no
    // banco (ex.: apagado na limpeza dos votos de teste). Recomeça com outro.
    if (error && isStaleSession(error)) {
      await this.client.auth.signOut({ scope: 'local' })
      await this.ensureSession()
      ;({ error } = await this.client.rpc('cast_ballot', { p_votes: ballot }))
    }

    if (error) {
      console.error('cast_ballot falhou:', error)
      throw toVotingError(error)
    }
  }

  async getResults(): Promise<VoteTally[]> {
    const { data, error } = await this.client.rpc('get_results')
    if (error) throw toVotingError(error)
    return ((data ?? []) as ResultRow[]).map((row) => ({
      categoryId: row.category_id,
      nomineeId: row.nominee_id,
      votes: Number(row.votes),
    }))
  }

  async resetVoter(): Promise<void> {
    // Sai da sessão anônima: o próximo voto cria um novo usuário.
    await this.client.auth.signOut({ scope: 'local' })
  }

  /** Login anônimo e invisível: dá um id estável a este navegador. */
  private async ensureSession(): Promise<void> {
    const { data } = await this.client.auth.getSession()
    if (data.session) return
    const { error } = await this.client.auth.signInAnonymously()
    if (error) throw new VotingError(isNetwork(error.message) ? 'NETWORK' : 'AUTH_FAILED', error.message)
  }
}

const SERVER_CODES: VotingErrorCode[] = [
  'ALREADY_VOTED',
  'VOTING_CLOSED',
  'INCOMPLETE_BALLOT',
  'RESULTS_LOCKED',
]

function isNetwork(message: string) {
  return /fetch|network|load failed/i.test(message)
}

function isStaleSession(error: { message: string; code?: string }) {
  return (
    error.code === '23503' || // foreign key: voter_id sem usuário em auth.users
    error.code === 'PGRST301' ||
    error.code === 'PGRST302' ||
    /NOT_AUTHENTICATED|foreign key|JWT/i.test(error.message)
  )
}

function toVotingError(error: { message: string }): VotingError {
  const code = SERVER_CODES.find((c) => error.message.includes(c))
  if (code) return new VotingError(code, error.message)
  return new VotingError(isNetwork(error.message) ? 'NETWORK' : 'UNKNOWN', error.message)
}
