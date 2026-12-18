import { AnimatePresence, motion } from 'motion/react'
import type { Person } from '../domain/types'
import { Avatar } from './Avatar'
import { CheckIcon } from './Icons'

type Props = {
  person: Person
  selected: boolean
  index: number
  onSelect: () => void
}

export function NomineeCard({ person, selected, index, onSelect }: Props) {
  const enterDelay = 0.08 + index * 0.07

  return (
    <motion.button
      type="button"
      className={`nominee${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
      initial={{ opacity: 0, y: 24, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: selected ? 1.03 : 1 }}
      whileTap={{ scale: 0.95 }}
      transition={{
        opacity: { delay: enterDelay, duration: 0.3 },
        y: { delay: enterDelay, type: 'spring', stiffness: 320, damping: 24 },
        scale: { type: 'spring', stiffness: 420, damping: 20 },
      }}
    >
      <Avatar person={person} className="nominee__photo" />
      <span className="nominee__name">{person.name}</span>
      <AnimatePresence>
        {selected && (
          <motion.span
            className="nominee__check"
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
          >
            <CheckIcon size={18} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
