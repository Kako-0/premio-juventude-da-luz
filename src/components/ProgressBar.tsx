import { motion } from 'motion/react'

/** Barra de progresso que anima a partir do passo anterior. */
export function ProgressBar({ step, total }: { step: number; total: number }) {
  const pct = (step / total) * 100
  const fromPct = ((step - 1) / total) * 100

  return (
    <div className="progress">
      <div className="progress__text">
        <span>
          Categoria {step} de {total}
        </span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div
        className="progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-label="Progresso da votação"
      >
        <motion.div
          className="progress__fill"
          initial={{ width: `${fromPct}%` }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  )
}
