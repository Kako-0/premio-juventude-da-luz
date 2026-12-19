import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { awards } from '../config/awards'
import { votingRepository } from '../data'
import type { Ballot } from '../domain/types'
import { VotingContext, type VotingState } from './voting-context'

const BALLOT_KEY = 'jel:ballot'
const VOTED_KEY = 'jel:voted'

/** Lê a cédula da aba, descartando categorias ou indicados que não existem mais. */
function readBallot(): Ballot {
  try {
    const saved = JSON.parse(sessionStorage.getItem(BALLOT_KEY) ?? '{}') as Ballot
    const ballot: Ballot = {}
    for (const c of awards.categories) {
      const nomineeId = saved?.[c.id]
      if (typeof nomineeId === 'string' && c.nomineeIds.includes(nomineeId)) ballot[c.id] = nomineeId
    }
    return ballot
  } catch {
    return {}
  }
}

export function VotingProvider({ children }: { children: ReactNode }) {
  const [ballot, setBallot] = useState<Ballot>(readBallot)
  const [hasVoted, setHasVoted] = useState<boolean | null>(() =>
    localStorage.getItem(VOTED_KEY) === '1' ? true : null,
  )

  // Confirma no servidor (o aviso local é só um atalho visual).
  useEffect(() => {
    let alive = true
    votingRepository
      .hasVoted()
      .then((voted) => alive && setHasVoted((prev) => prev === true || voted))
      .catch(() => alive && setHasVoted((prev) => prev ?? false))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    sessionStorage.setItem(BALLOT_KEY, JSON.stringify(ballot))
  }, [ballot])

  const choose = useCallback((categoryId: string, nomineeId: string) => {
    setBallot((prev) => ({ ...prev, [categoryId]: nomineeId }))
  }, [])

  const clearBallot = useCallback(() => setBallot({}), [])

  const markVoted = useCallback(() => {
    localStorage.setItem(VOTED_KEY, '1')
    setHasVoted(true)
  }, [])

  const value = useMemo<VotingState>(() => {
    const firstMissingIndex = awards.categories.findIndex((c) => !ballot[c.id])
    return {
      ballot,
      choose,
      clearBallot,
      isComplete: firstMissingIndex === -1,
      firstMissingIndex,
      hasVoted,
      markVoted,
    }
  }, [ballot, choose, clearBallot, hasVoted, markVoted])

  return <VotingContext.Provider value={value}>{children}</VotingContext.Provider>
}
