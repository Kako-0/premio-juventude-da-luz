import type { Person } from '../domain/types'
import { initials } from '../lib/format'

const TONES = ['primary', 'secondary', 'accent', 'highlight'] as const

function toneFor(id: string) {
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) | 0
  return TONES[Math.abs(hash) % TONES.length]
}

/** Foto do indicado, ou as iniciais em um círculo colorido. */
export function Avatar({ person, className = '' }: { person: Person; className?: string }) {
  if (person.photo) {
    return <img className={`avatar ${className}`} src={person.photo} alt="" loading="lazy" />
  }
  return (
    <span className={`avatar avatar--${toneFor(person.id)} ${className}`} aria-hidden="true">
      {initials(person.name)}
    </span>
  )
}
