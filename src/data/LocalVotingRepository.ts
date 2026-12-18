import type { Ballot, VoteTally } from '../domain/types'
import { VotingError, type VotingRepository } from './VotingRepository'

const VOTED_KEY = 'jel:local:voted'
const BALLOTS_KEY = 'jel:local:ballots'

/**
 * Implementação só para desenvolvimento, quando o Supabase não está
 * configurado. Guarda tudo no localStorage deste navegador.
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
    if (Date.now() >= this.deadline.getTime()) throw new VotingError('VOTING_CLOSED')
    if (Object.keys(ballot).length !== this.categoryCount) throw new VotingError('INCOMPLETE_BALLOT')
    if (await this.hasVoted()) throw new VotingError('ALREADY_VOTED')
    localStorage.setItem(BALLOTS_KEY, JSON.stringify([...this.ballots(), ballot]))
    localStorage.setItem(VOTED_KEY, '1')
  }

  async getResults(): Promise<VoteTally[]> {
    if (Date.now() < this.deadline.getTime()) throw new VotingError('RESULTS_LOCKED')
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

  private ballots(): Ballot[] {
    return JSON.parse(localStorage.getItem(BALLOTS_KEY) ?? '[]') as Ballot[]
  }
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))
