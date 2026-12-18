import { awards } from '../config/awards'
import { LocalVotingRepository } from './LocalVotingRepository'
import { SupabaseVotingRepository } from './SupabaseVotingRepository'
import type { VotingRepository } from './VotingRepository'

export * from './VotingRepository'

export type Backend = 'supabase' | 'local'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const DEV_BACKEND_KEY = 'jel:dev:backend'

export const supabaseConfigured = Boolean(url && key)

/**
 * Produção: Supabase (se configurado).
 * Desenvolvimento: banco LOCAL por padrão, para testes nunca sujarem o banco real.
 * O painel de testes troca para o Supabase quando você quiser.
 */
function chooseBackend(): Backend {
  if (import.meta.env.DEV) {
    return supabaseConfigured && localStorage.getItem(DEV_BACKEND_KEY) === 'supabase'
      ? 'supabase'
      : 'local'
  }
  return supabaseConfigured ? 'supabase' : 'local'
}

export const activeBackend: Backend = chooseBackend()

function createRepository(): VotingRepository {
  if (activeBackend === 'supabase') return new SupabaseVotingRepository(url!, key!)

  if (import.meta.env.PROD) {
    console.error('Supabase não configurado: os votos NÃO estão sendo salvos no servidor.')
  }
  return new LocalVotingRepository(awards.deadline, awards.categories.length)
}

/** Único ponto do app que sabe qual backend está em uso. */
export const votingRepository: VotingRepository = createRepository()

/** Só em desenvolvimento: escolhe o backend e recarrega a página. */
export function setDevBackend(backend: Backend) {
  if (!import.meta.env.DEV) return
  localStorage.setItem(DEV_BACKEND_KEY, backend)
  location.reload()
}
