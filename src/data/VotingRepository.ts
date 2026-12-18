import type { Ballot, VoteTally } from '../domain/types'

/**
 * Porta de dados da votação. A interface não depende de nenhum backend:
 * para trocar o Supabase por outro serviço, basta criar outra implementação
 * e escolhê-la em src/data/index.ts.
 */
export interface VotingRepository {
  /** Este navegador já registrou um voto? */
  hasVoted(): Promise<boolean>
  /** Envia a cédula completa (uma escolha por categoria) de uma vez só. */
  submitBallot(ballot: Ballot): Promise<void>
  /** Apuração. Só é liberada pelo servidor depois do prazo. */
  getResults(): Promise<VoteTally[]>
  /**
   * Esquece a identidade deste navegador, permitindo votar de novo.
   * Usado só pelo painel de testes (em desenvolvimento).
   */
  resetVoter(): Promise<void>
}

export type VotingErrorCode =
  | 'ALREADY_VOTED'
  | 'VOTING_CLOSED'
  | 'INCOMPLETE_BALLOT'
  | 'RESULTS_LOCKED'
  | 'AUTH_FAILED'
  | 'NETWORK'
  | 'UNKNOWN'

export class VotingError extends Error {
  readonly code: VotingErrorCode

  constructor(code: VotingErrorCode, message?: string) {
    super(message ?? code)
    this.name = 'VotingError'
    this.code = code
  }
}

export const votingErrorMessages: Record<VotingErrorCode, string> = {
  ALREADY_VOTED: 'Este aparelho já registrou um voto. Obrigado por participar!',
  VOTING_CLOSED: 'A votação já foi encerrada.',
  INCOMPLETE_BALLOT: 'Falta votar em alguma categoria.',
  RESULTS_LOCKED: 'O resultado só é liberado depois do encerramento.',
  AUTH_FAILED: 'Não conseguimos iniciar sua sessão. Tente de novo em instantes.',
  NETWORK: 'Sem conexão com o servidor. Confira sua internet e tente de novo.',
  UNKNOWN: 'Algo deu errado. Tente de novo em instantes.',
}
