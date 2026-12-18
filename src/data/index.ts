import { awards } from '../config/awards'
import { LocalVotingRepository } from './LocalVotingRepository'
import { SupabaseVotingRepository } from './SupabaseVotingRepository'
import type { VotingRepository } from './VotingRepository'

export * from './VotingRepository'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

function createRepository(): VotingRepository {
  if (url && key) return new SupabaseVotingRepository(url, key)

  if (import.meta.env.PROD) {
    console.error('Supabase não configurado: os votos NÃO estão sendo salvos no servidor.')
  }
  return new LocalVotingRepository(awards.deadline, awards.categories.length)
}

/** Único ponto do app que sabe qual backend está em uso. */
export const votingRepository: VotingRepository = createRepository()
