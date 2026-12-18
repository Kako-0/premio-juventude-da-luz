import { motion } from 'motion/react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeftIcon, ArrowRightIcon } from '../components/Icons'
import { NomineeCard } from '../components/NomineeCard'
import { Page } from '../components/Page'
import { ProgressBar } from '../components/ProgressBar'
import { awards, getPerson } from '../config/awards'
import { useIsClosed } from '../hooks/useCountdown'
import { useVoting } from '../state/voting-context'

export function VotePage() {
  const { step } = useParams()
  const { ballot, choose, hasVoted, firstMissingIndex } = useVoting()
  const closed = useIsClosed(awards.deadline)

  const total = awards.categories.length
  const index = Number(step) - 1
  const category = awards.categories[index]

  if (closed || hasVoted) return <Navigate to="/" replace />
  if (!category) return <Navigate to="/votar/1" replace />
  // Não deixa pular categorias pela URL.
  if (firstMissingIndex !== -1 && firstMissingIndex < index) {
    return <Navigate to={`/votar/${firstMissingIndex + 1}`} replace />
  }

  const selected = ballot[category.id]
  const isLast = index === total - 1
  const nextHref = isLast ? '/revisao' : `/votar/${index + 2}`
  const backHref = index === 0 ? '/' : `/votar/${index}`

  return (
    <Page>
      <ProgressBar step={index + 1} total={total} />

      <motion.header
        className="category-head"
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      >
        <p className="eyebrow">Categoria</p>
        <h1 className="title">{category.title}</h1>
        <p className="muted">Toque em um indicado para escolher.</p>
      </motion.header>

      <div className="nominee-grid">
        {category.nomineeIds.map((id, i) => (
          <NomineeCard
            key={id}
            person={getPerson(id)}
            index={i}
            selected={selected === id}
            onSelect={() => choose(category.id, id)}
          />
        ))}
      </div>

      <div className="spacer" />

      <nav className="step-nav">
        <Link className="btn btn--ghost" to={backHref}>
          <ArrowLeftIcon /> Voltar
        </Link>
        {selected ? (
          <Link className="btn btn--primary btn--grow" to={nextHref}>
            {isLast ? 'Revisar votos' : 'Próxima'} <ArrowRightIcon />
          </Link>
        ) : (
          <button className="btn btn--primary btn--grow" type="button" disabled>
            Escolha um indicado
          </button>
        )}
      </nav>
    </Page>
  )
}
