import { useEffect, useState } from 'react'
import { clock } from '../lib/clock'

/** Horário atual, atualizado a cada segundo. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => clock.now())
  useEffect(() => {
    const id = setInterval(() => setNow(clock.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export function useCountdown(target: Date) {
  const now = useNow()
  const diff = Math.max(0, target.getTime() - now)
  const totalSeconds = Math.floor(diff / 1000)
  return {
    isOver: diff === 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

/** A votação já encerrou? (o servidor confirma; isto é só para a interface) */
export function useIsClosed(deadline: Date): boolean {
  return useCountdown(deadline).isOver
}
