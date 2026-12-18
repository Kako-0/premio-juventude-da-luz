import { useCallback, useEffect, useState } from 'react'
import { awards } from '../config/awards'
import { VotingError, votingErrorMessages, votingRepository } from '../data'
import { computeResults, type CategoryResult } from '../domain/results'

type ResultsState =
  | { status: 'waiting' }
  | { status: 'loading' }
  | { status: 'ready'; results: CategoryResult[] }
  | { status: 'error'; message: string }

/** Se o relógio do aparelho estiver adiantado, o servidor ainda trava: tenta de novo. */
const LOCKED_RETRY_MS = 4000

/** Busca a apuração assim que `enabled` vira true (fim da votação). */
export function useResults(enabled: boolean) {
  const [state, setState] = useState<ResultsState>({ status: 'waiting' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!enabled) return
    let alive = true
    let retry: ReturnType<typeof setTimeout> | undefined

    votingRepository
      .getResults()
      .then((tallies) => {
        if (alive) setState({ status: 'ready', results: computeResults(awards.categories, tallies) })
      })
      .catch((e: unknown) => {
        if (!alive) return
        const code = e instanceof VotingError ? e.code : 'UNKNOWN'
        if (code === 'RESULTS_LOCKED') {
          retry = setTimeout(() => setAttempt((n) => n + 1), LOCKED_RETRY_MS)
          return
        }
        setState({ status: 'error', message: votingErrorMessages[code] })
      })

    return () => {
      alive = false
      clearTimeout(retry)
    }
  }, [enabled, attempt])

  const reload = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  // Votação encerrada e nada respondido ainda = carregando.
  const current: ResultsState = enabled && state.status === 'waiting' ? { status: 'loading' } : state
  return { ...current, reload } as ResultsState & { reload: () => void }
}
