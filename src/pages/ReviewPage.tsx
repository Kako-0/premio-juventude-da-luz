import { motion } from 'motion/react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { Page } from '../components/Page'
import { awards, getPerson } from '../config/awards'
import { VotingError, votingErrorMessages, votingRepository } from '../data'
import { useIsClosed } from '../hooks/useCountdown'
import { useVoting } from '../state/voting-context'

type Status = 'idle' | 'sending' | 'done'

export function ReviewPage() {
  const { ballot, isComplete, firstMissingIndex, hasVoted, markVoted, clearBallot } = useVoting()
  const navigate = useNavigate()
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)
  const closed = useIsClosed(awards.deadline)

  // Depois do envio a tela ainda anima a saída: não redirecionar nesse meio-tempo.
  if (status !== 'done') {
    if (hasVoted || closed) return <Navigate to="/" replace />
    if (!isComplete) return <Navigate to={`/votar/${firstMissingIndex + 1}`} replace />
  }

  function finish(alreadyVoted: boolean) {
    setStatus('done')
    markVoted()
    clearBallot()
    navigate('/obrigado', { replace: true, state: { alreadyVoted } })
  }

  async function submit() {
    setStatus('sending')
    setError(null)
    try {
      // Só as categorias atuais: chaves antigas no sessionStorage fariam o servidor recusar.
      const payload = Object.fromEntries(awards.categories.map((c) => [c.id, ballot[c.id]]))
      await votingRepository.submitBallot(payload)
      finish(false)
    } catch (e) {
      const code = e instanceof VotingError ? e.code : 'UNKNOWN'
      if (code === 'ALREADY_VOTED') return finish(true)
      setError(votingErrorMessages[code])
      setStatus('idle')
    }
  }

  return (
    <Page>
      <header className="category-head">
        <p className="eyebrow">Último passo</p>
        <h1 className="title">Confira seus votos</h1>
        <p className="muted">Toque em “Trocar” para mudar uma escolha.</p>
      </header>

      <ol className="review-list">
        {awards.categories.map((category, i) => {
          const nomineeId = ballot[category.id]
          if (!nomineeId) return null
          const person = getPerson(nomineeId)
          return (
            <motion.li
              key={category.id}
              className="review-item"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.5) }}
            >
              <Avatar person={person} className="review-item__photo" />
              <div className="review-item__text">
                <span className="review-item__category">{category.title}</span>
                <span className="review-item__name">{person.name}</span>
              </div>
              <Link className="review-item__edit" to={`/votar/${i + 1}`}>
                Trocar
              </Link>
            </motion.li>
          )
        })}
      </ol>

      <div className="actions actions--sticky">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button
          className="btn btn--primary btn--lg btn--glow"
          type="button"
          onClick={submit}
          disabled={status !== 'idle'}
        >
          {status === 'sending' ? 'Enviando…' : 'Confirmar votos'}
        </button>
        <p className="hint">Depois de confirmar não é possível alterar.</p>
      </div>
    </Page>
  )
}
