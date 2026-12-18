import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { Countdown } from '../components/Countdown'
import { CheckIcon, TrophyIcon } from '../components/Icons'
import { Page } from '../components/Page'
import { awards } from '../config/awards'
import { useIsClosed } from '../hooks/useCountdown'
import { useVoting } from '../state/voting-context'

export function HomePage() {
  const closed = useIsClosed(awards.deadline)
  const { hasVoted } = useVoting()
  const total = awards.categories.length

  const lead = closed
    ? 'A votação terminou. Chegou a hora de conhecer os vencedores!'
    : hasVoted
      ? 'Seu voto já está registrado. Agora é torcer!'
      : `Escolha os destaques do ano em ${total} categorias.`

  return (
    <Page className="screen--center">
      <Brand />

      <motion.header
        className="hero"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
      >
        <p className="eyebrow">Edição {awards.edition}</p>
        <h1 className="display">{awards.eventName}</h1>
        <p className="lead">{lead}</p>
      </motion.header>

      {!closed && (
        <motion.div
          className="w-full"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <Countdown
            target={awards.deadline}
            label={hasVoted ? 'Os vencedores serão revelados em' : 'A votação encerra em'}
          />
        </motion.div>
      )}

      <div className="spacer" />

      <motion.div
        className="actions"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.4 }}
      >
        {closed ? (
          <Link className="btn btn--primary btn--lg btn--glow" to="/vencedores">
            <TrophyIcon /> Ver vencedores
          </Link>
        ) : hasVoted ? (
          <p className="voted-badge">
            <CheckIcon /> Você já votou
          </p>
        ) : (
          <>
            <Link className="btn btn--primary btn--lg btn--glow" to="/votar/1">
              Começar votação
            </Link>
            <p className="hint">Sem login · leva uns 2 minutos</p>
          </>
        )}
      </motion.div>
    </Page>
  )
}
