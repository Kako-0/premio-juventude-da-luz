const deadlineFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

/** Ex.: "19/12 às 19h30" (sempre no horário de Brasília). */
export function formatDeadline(date: Date): string {
  const p = Object.fromEntries(deadlineFormat.formatToParts(date).map((x) => [x.type, x.value]))
  return `${p.day}/${p.month} às ${p.hour}h${p.minute}`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}
