import { motion } from 'motion/react'
import { awards } from '../config/awards'

/** Logo do grupo. Enquanto não houver arquivo, mostra um selo provisório. */
export function Brand({ size = 112 }: { size?: number }) {
  return (
    <motion.div
      className="brand"
      style={{ width: size, height: size }}
      initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
    >
      {awards.logo ? (
        <img src={awards.logo} alt={awards.eventName} />
      ) : (
        <span className="brand__placeholder" role="img" aria-label={awards.eventName}>
          JEL
        </span>
      )}
    </motion.div>
  )
}
