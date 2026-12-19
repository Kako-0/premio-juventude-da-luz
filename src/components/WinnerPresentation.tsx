import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { awards, getPerson } from '../config/awards'
import { winnerShare, type CategoryResult } from '../domain/results'
import { celebrate } from '../lib/confetti'
import { Avatar } from './Avatar'
import { Brand } from './Brand'
import { ArrowLeftIcon, ArrowRightIcon, TrophyIcon } from './Icons'

/**
 * Apresentação dos vencedores, em passos:
 *   0            abertura
 *   2i+1         suspense da categoria i ("e o vencedor é…")
 *   2i+2         revelação da categoria i
 *   2n+1         resumo com todos os vencedores
 *
 * Modo celular: o suspense revela sozinho depois de alguns segundos.
 * Modo telão: quem apresenta avança no teclado / passador de slides.
 */

export type PresentationMode = 'auto' | 'telao'

const SUSPENSE_MS = 3600
const SPOTLIGHT_MS = 380

type Step =
  | { kind: 'intro' }
  | { kind: 'suspense' | 'reveal'; index: number }
  | { kind: 'summary' }

function stepAt(step: number, total: number): Step {
  if (step <= 0) return { kind: 'intro' }
  if (step > total * 2) return { kind: 'summary' }
  const index = Math.floor((step - 1) / 2)
  return { kind: (step - 1) % 2 === 0 ? 'suspense' : 'reveal', index }
}

/** Lembra o passo na aba, para um F5 no telão não recomeçar do zero. */
function useStoredStep(mode: PresentationMode, max: number) {
  const key = `jel:results:step:${mode}`
  const [step, setStep] = useState(() => {
    const saved = Number(sessionStorage.getItem(key))
    return Number.isInteger(saved) && saved >= 0 && saved <= max ? saved : 0
  })
  useEffect(() => {
    sessionStorage.setItem(key, String(step))
  }, [key, step])
  return [step, setStep] as const
}

export function WinnerPresentation({ results, mode }: { results: CategoryResult[]; mode: PresentationMode }) {
  const total = results.length
  const last = total * 2 + 1
  const [step, setStep] = useStoredStep(mode, last)
  const current = stepAt(step, total)
  const telao = mode === 'telao'

  const go = useCallback((to: number) => setStep(Math.min(last, Math.max(0, to))), [last, setStep])
  const next = useCallback(() => setStep((s) => Math.min(last, s + 1)), [last, setStep])
  const prev = useCallback(() => setStep((s) => Math.max(0, s - 1)), [setStep])

  // Celular: o suspense se resolve sozinho.
  useEffect(() => {
    if (telao || current.kind !== 'suspense') return
    const id = setTimeout(next, SUSPENSE_MS)
    return () => clearTimeout(id)
  }, [telao, current.kind, step, next])

  // Telão: teclado e passador de slides (que enviam setas / PageUp / PageDown).
  useEffect(() => {
    if (!telao) return
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      // Botão focado (ex.: depois de clicar em "Avançar"): o próprio clique já trata espaço/Enter.
      if ((e.key === ' ' || e.key === 'Enter') && (e.target as HTMLElement).closest('button, a')) return
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) {
        e.preventDefault()
        next()
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) {
        e.preventDefault()
        prev()
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen()
      } else if (e.key === 'Home') {
        go(0)
      } else if (e.key === 'End') {
        go(last)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [telao, next, prev, go, last])

  let content
  switch (current.kind) {
    case 'intro':
      content = <Intro telao={telao} total={total} onStart={next} />
      break
    case 'suspense':
      content = <Suspense result={results[current.index]} position={current.index + 1} total={total} />
      break
    case 'reveal':
      content = (
        <Reveal
          result={results[current.index]}
          telao={telao}
          isLast={current.index === total - 1}
          onNext={next}
          onSkip={() => go(last)}
        />
      )
      break
    case 'summary':
      content = <Summary results={results} telao={telao} onRestart={() => go(1)} />
      break
  }

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          className="show"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {content}
        </motion.section>
      </AnimatePresence>

      {telao && (
        <nav className="telao-bar" aria-label="Controles da apresentação">
          <button type="button" onClick={prev} disabled={step === 0} aria-label="Voltar">
            <ArrowLeftIcon />
          </button>
          <span>
            {step} / {last}
          </span>
          <button type="button" onClick={next} disabled={step === last} aria-label="Avançar">
            <ArrowRightIcon />
          </button>
          <button type="button" onClick={toggleFullscreen}>
            Tela cheia (F)
          </button>
        </nav>
      )}
    </>
  )
}

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen?.().catch(() => {})
}

// ---------------------------------------------------------------------------

function Intro({ telao, total, onStart }: { telao: boolean; total: number; onStart: () => void }) {
  return (
    <>
      <Brand size={telao ? 180 : 112} />
      <header className="hero">
        <p className="eyebrow">
          {awards.eventName} · {awards.edition}
        </p>
        <h1 className="display">E os vencedores são…</h1>
        <p className="lead">
          {total} categorias, um troféu em cada. A votação acabou: chegou a hora de revelar quem a galera
          escolheu!
        </p>
      </header>
      <div className="spacer" />
      {telao ? (
        <p className="telao-hint">
          Pressione <kbd>→</kbd> ou <kbd>espaço</kbd> para começar · <kbd>F</kbd> tela cheia
        </p>
      ) : (
        <div className="actions">
          <button type="button" className="btn btn--primary btn--lg btn--glow" onClick={onStart}>
            <TrophyIcon /> Começar a revelação
          </button>
          <Link className="hint" to="/vencedores?modo=telao">
            Vai projetar? Abrir no modo telão
          </Link>
        </div>
      )}
    </>
  )
}

function Suspense({ result, position, total }: { result: CategoryResult; position: number; total: number }) {
  const ids = result.category.nomineeIds
  const lit = useSpotlight(ids.length)

  return (
    <>
      <header className="hero">
        <p className="eyebrow">
          Categoria {position} de {total}
        </p>
        <h1 className="title">{result.category.title}</h1>
      </header>

      <ul className="suspense-grid" data-count={ids.length}>
        {ids.map((id, i) => {
          const person = getPerson(id)
          return (
            <motion.li
              key={id}
              className={`suspense-card${lit === i ? ' is-lit' : ''}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1, type: 'spring', stiffness: 260, damping: 22 }}
            >
              <Avatar person={person} className="suspense-card__photo" />
              <span className="suspense-card__name">{person.name}</span>
            </motion.li>
          )
        })}
      </ul>

      <motion.p
        className="drumroll"
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
      >
        E o troféu vai para…
      </motion.p>
    </>
  )
}

/** Holofote que pula de indicado em indicado, sem repetir o mesmo seguido. */
function useSpotlight(count: number) {
  const [lit, setLit] = useState(0)
  useEffect(() => {
    if (count < 2) return
    const id = setInterval(() => {
      setLit((cur) => (cur + 1 + Math.floor(Math.random() * (count - 1))) % count)
    }, SPOTLIGHT_MS)
    return () => clearInterval(id)
  }, [count])
  return lit
}

function Reveal({
  result,
  telao,
  isLast,
  onNext,
  onSkip,
}: {
  result: CategoryResult
  telao: boolean
  isLast: boolean
  onNext: () => void
  onSkip: () => void
}) {
  const winners = result.winnerIds.map(getPerson)
  const tie = winners.length > 1

  useEffect(() => {
    if (winners.length === 0) return
    const id = setTimeout(celebrate, 350)
    return () => clearTimeout(id)
  }, [winners.length])

  return (
    <>
      <header className="hero">
        <p className="eyebrow">{tie ? 'Empate!' : 'Vencedor'}</p>
        <h2 className="reveal-category">{result.category.title}</h2>
      </header>

      {winners.length === 0 ? (
        <p className="lead">Ninguém votou nesta categoria.</p>
      ) : (
        <div className="winners" data-count={winners.length}>
          {winners.map((person, i) => (
            <motion.div
              key={person.id}
              className="winner"
              initial={{ scale: 0.3, opacity: 0, rotate: -8 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 13, delay: 0.15 + i * 0.15 }}
            >
              <span className="winner__rays" aria-hidden="true" />
              <Avatar person={person} className="winner__photo" />
              <span className="winner__trophy" aria-hidden="true">
                <TrophyIcon size={telao ? 36 : 24} />
              </span>
            </motion.div>
          ))}
        </div>
      )}

      {winners.length > 0 && (
        <motion.div
          className="hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.45 }}
        >
          <h1 className="display winner__name">{winners.map((p) => p.name).join(' e ')}</h1>
          <p className="lead">
            {tie ? `${winnerShare(result)}% dos votos cada` : `com ${winnerShare(result)}% dos votos`}
          </p>
        </motion.div>
      )}

      <div className="spacer" />

      {!telao && (
        <motion.div
          className="actions"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <button type="button" className="btn btn--primary btn--lg" onClick={onNext}>
            {isLast ? 'Ver todos os vencedores' : 'Próxima categoria'} <ArrowRightIcon />
          </button>
          {!isLast && (
            <button type="button" className="btn btn--ghost" onClick={onSkip}>
              Pular para o resumo
            </button>
          )}
        </motion.div>
      )}
    </>
  )
}

function Summary({
  results,
  telao,
  onRestart,
}: {
  results: CategoryResult[]
  telao: boolean
  onRestart: () => void
}) {
  return (
    <>
      <header className="hero">
        <p className="eyebrow">
          {awards.eventName} · {awards.edition}
        </p>
        <h1 className="title">Os grandes vencedores</h1>
      </header>

      <ol className="summary-list">
        {results.map((result, i) => {
          const winners = result.winnerIds.map(getPerson)
          return (
            <motion.li
              key={result.category.id}
              className="summary-item"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.06, 0.8) }}
            >
              <span className="summary-item__avatars">
                {winners.length ? (
                  winners.map((p) => <Avatar key={p.id} person={p} className="summary-item__photo" />)
                ) : (
                  <span className="summary-item__photo summary-item__empty">
                    <TrophyIcon />
                  </span>
                )}
              </span>
              <span className="summary-item__text">
                <span className="summary-item__category">{result.category.title}</span>
                <span className="summary-item__name">
                  {winners.length ? winners.map((p) => p.name).join(' e ') : 'Sem votos'}
                </span>
              </span>
            </motion.li>
          )
        })}
      </ol>

      {!telao && (
        <div className="actions">
          <button type="button" className="btn btn--ghost" onClick={onRestart}>
            Rever a apresentação
          </button>
          <Link className="hint" to="/">
            Voltar ao início
          </Link>
        </div>
      )}
    </>
  )
}
