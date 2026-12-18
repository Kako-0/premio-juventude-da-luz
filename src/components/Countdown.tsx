import { AnimatePresence, motion } from 'motion/react'
import { useCountdown } from '../hooks/useCountdown'
import { formatDeadline } from '../lib/format'

const pad = (n: number) => String(n).padStart(2, '0')

export function Countdown({ target, label }: { target: Date; label: string }) {
  const { days, hours, minutes, seconds } = useCountdown(target)
  const units: [number, string][] = [
    [days, 'dias'],
    [hours, 'horas'],
    [minutes, 'min'],
    [seconds, 'seg'],
  ]

  return (
    <section className="countdown">
      <p className="countdown__label">{label}</p>
      <div className="countdown__grid">
        {units.map(([value, name]) => (
          <div className="countdown__unit" key={name}>
            <span className="countdown__value">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={value}
                  initial={{ y: '-70%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '70%', opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  {pad(value)}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="countdown__name">{name}</span>
          </div>
        ))}
      </div>
      <p className="countdown__date">{formatDeadline(target)}</p>
    </section>
  )
}
