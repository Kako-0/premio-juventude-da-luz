import type { Ballot, Category, VoteTally } from '../domain/types'
import { clock } from '../lib/clock'
import { VotingError, type VotingRepository } from './VotingRepository'

const VOTED_KEY = 'jel:local:voted'
const BALLOTS_KEY = 'jel:local:ballots'

/**
 * Implementação de teste: guarda tudo no localStorage deste navegador.
 * Usada em desenvolvimento (padrão) e quando o Supabase não está configurado.
 */
export class LocalVotingRepository implements VotingRepository {
  private readonly deadline: Date
  private readonly categoryCount: number

  constructor(deadline: Date, categoryCount: number) {
    this.deadline = deadline
    this.categoryCount = categoryCount
  }

  async hasVoted() {
    return localStorage.getItem(VOTED_KEY) === '1'
  }

  async submitBallot(ballot: Ballot) {
    await delay(600)
    if (clock.now() >= this.deadline.getTime()) throw new VotingError('VOTING_CLOSED')
    if (Object.keys(ballot).length !== this.categoryCount) throw new VotingError('INCOMPLETE_BALLOT')
    if (await this.hasVoted()) throw new VotingError('ALREADY_VOTED')
    this.saveBallots([...this.ballots(), ballot])
    localStorage.setItem(VOTED_KEY, '1')
  }

  async getResults(): Promise<VoteTally[]> {
    if (clock.now() < this.deadline.getTime()) throw new VotingError('RESULTS_LOCKED')
    return this.peekResults()
  }

  async resetVoter() {
    localStorage.removeItem(VOTED_KEY)
  }

  // ---------- Ferramentas do painel de testes ----------

  /** Apuração sem a trava do prazo. */
  peekResults(): VoteTally[] {
    const counts = new Map<string, VoteTally>()
    for (const ballot of this.ballots()) {
      for (const [categoryId, nomineeId] of Object.entries(ballot)) {
        const key = `${categoryId}:${nomineeId}`
        const tally = counts.get(key) ?? { categoryId, nomineeId, votes: 0 }
        tally.votes += 1
        counts.set(key, tally)
      }
    }
    return [...counts.values()]
  }

  ballotCount(): number {
    return this.ballots().length
  }

  /** Cria `count` cédulas aleatórias, com favoritos diferentes em cada categoria. */
  seedFakeBallots(categories: Category[], count: number) {
    const weights = categories.map((c) => c.nomineeIds.map(() => 0.2 + Math.random()))
    const fake: Ballot[] = Array.from({ length: count }, () =>
      Object.fromEntries(categories.map((c, i) => [c.id, pickWeighted(c.nomineeIds, weights[i])])),
    )
    this.saveBallots([...this.ballots(), ...fake])
  }

  clearAll() {
    localStorage.removeItem(BALLOTS_KEY)
    localStorage.removeItem(VOTED_KEY)
  }

  private ballots(): Ballot[] {
    return JSON.parse(localStorage.getItem(BALLOTS_KEY) ?? '[]') as Ballot[]
  }

  private saveBallots(ballots: Ballot[]) {
    localStorage.setItem(BALLOTS_KEY, JSON.stringify(ballots))
  }
}

function pickWeighted<T>(items: T[], weights: number[]): T {
  let r = Math.random() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]
    if (r <= 0) return items[i]
  }
  return items[items.length - 1]
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))
