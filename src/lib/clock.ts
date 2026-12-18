/**
 * Relógio do app. Em produção é só Date.now().
 * Em desenvolvimento o painel de testes pode "viajar no tempo" aplicando um deslocamento.
 * (Isso muda apenas a interface: o Supabase sempre usa o horário real do servidor.)
 */
const OFFSET_KEY = 'jel:dev:clock-offset'

let offsetMs = import.meta.env.DEV ? Number(localStorage.getItem(OFFSET_KEY)) || 0 : 0

export const clock = {
  now: (): number => Date.now() + offsetMs,

  isSimulated: (): boolean => offsetMs !== 0,

  /** Só em desenvolvimento. `null` volta para o horário real. */
  travelTo(target: number | null): void {
    if (!import.meta.env.DEV) return
    offsetMs = target === null ? 0 : target - Date.now()
    if (offsetMs) localStorage.setItem(OFFSET_KEY, String(offsetMs))
    else localStorage.removeItem(OFFSET_KEY)
  },
}
