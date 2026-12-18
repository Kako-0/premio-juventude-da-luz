import type { Category, VoteTally } from './types'

/** Resultado apurado de uma categoria. */
export type CategoryResult = {
  category: Category
  /** Ids dos vencedores: mais de um em caso de empate, vazio se ninguém votou. */
  winnerIds: string[]
  winnerVotes: number
  totalVotes: number
}

/** Transforma a contagem bruta em vencedores, na ordem das categorias. */
export function computeResults(categories: Category[], tallies: VoteTally[]): CategoryResult[] {
  return categories.map((category) => {
    const votesFor = (id: string) =>
      tallies.find((t) => t.categoryId === category.id && t.nomineeId === id)?.votes ?? 0

    const counts = category.nomineeIds.map((id) => ({ id, votes: votesFor(id) }))
    const totalVotes = counts.reduce((sum, c) => sum + c.votes, 0)
    const winnerVotes = Math.max(0, ...counts.map((c) => c.votes))
    const winnerIds = winnerVotes > 0 ? counts.filter((c) => c.votes === winnerVotes).map((c) => c.id) : []

    return { category, winnerIds, winnerVotes, totalVotes }
  })
}

export function winnerShare(result: CategoryResult): number {
  return result.totalVotes ? Math.round((result.winnerVotes / result.totalVotes) * 100) : 0
}
