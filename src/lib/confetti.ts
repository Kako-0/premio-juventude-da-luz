import confetti from 'canvas-confetti'

/** Usa as cores do tema (src/styles/theme.css) no confete. */
function themeColors(): string[] {
  const style = getComputedStyle(document.documentElement)
  return ['--color-primary', '--color-secondary', '--color-accent', '--color-highlight']
    .map((v) => style.getPropertyValue(v).trim())
    .filter(Boolean)
}

/** Explosão central + dois "canhões" laterais. Respeita "reduzir movimento". */
export function celebrate() {
  const base = { colors: themeColors(), disableForReducedMotion: true, zIndex: 50 }
  confetti({ ...base, particleCount: 140, spread: 90, startVelocity: 45, origin: { y: 0.6 } })
  setTimeout(() => {
    confetti({ ...base, particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } })
    confetti({ ...base, particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } })
  }, 250)
}
