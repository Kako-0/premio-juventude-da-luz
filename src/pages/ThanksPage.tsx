import { motion } from 'motion/react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Countdown } from '../components/Countdown'
import { CheckIcon } from '../components/Icons'
import { Page } from '../components/Page'
import { awards } from '../config/awards'
import { celebrate } from '../lib/confetti'

export function ThanksPage() {
  const location = useLocation()
  const alreadyVoted = (location.state as { alreadyVoted?: boolean } | null)?.alreadyVoted

  useEffect(() => {
    if (!alreadyVoted) celebrate()
  }, [alreadyVoted])

  return (
    <Page className="screen--center">
      <motion.div
        className="success-badge"
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
      >
        <CheckIcon size={64} />
      </motion.div>

      <header className="hero">
        <h1 className="display">{alreadyVoted ? 'Você já tinha votado!' : 'Voto registrado!'}</h1>
        <p className="lead">
          {alreadyVoted
            ? 'Este aparelho já registrou um voto antes. Obrigado por participar!'
            : 'Obrigado por participar. Agora é torcer pelos seus favoritos!'}
        </p>
      </header>

      <Countdown target={awards.deadline} label="Os vencedores serão revelados em" />

      <div className="spacer" />

      <div className="actions">
        <Link className="btn btn--ghost" to="/">
          Voltar ao início
        </Link>
      </div>
    </Page>
  )
}
