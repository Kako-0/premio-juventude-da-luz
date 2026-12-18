import { createContext, useContext } from 'react'
import type { Ballot } from '../domain/types'

export type VotingState = {
  ballot: Ballot
  choose: (categoryId: string, nomineeId: string) => void
  clearBallot: () => void
  /** Todas as categorias têm uma escolha. */
  isComplete: boolean
  /** Índice da primeira categoria sem voto, ou -1 se a cédula está completa. */
  firstMissingIndex: number
  /** null enquanto verificamos no servidor. */
  hasVoted: boolean | null
  markVoted: () => void
}

export const VotingContext = createContext<VotingState | null>(null)

export function useVoting(): VotingState {
  const ctx = useContext(VotingContext)
  if (!ctx) throw new Error('useVoting precisa estar dentro de <VotingProvider>')
  return ctx
}
