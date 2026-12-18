import type { AwardsConfig, Category, Person } from '../domain/types'

/**
 * CONFIGURAÇÃO DA PREMIAÇÃO
 *
 * - Para trocar os indicados, edite `people` e os `nomineeIds` de cada categoria.
 * - Os `id` são o que fica gravado no banco: NÃO mude um id depois que a votação abrir.
 * - Fotos: coloque o arquivo em src/assets/people/ e importe aqui, ex.:
 *     import joana from '../assets/people/joana.jpg'
 *     { id: 'joana', name: 'Joana', photo: joana }
 * - Se mudar a quantidade de categorias, atualize também `expected_categories()`
 *   em supabase/migrations/001_voting.sql.
 */

const people: Person[] = [
  { id: 'cesar', name: 'César' },
  { id: 'davi', name: 'Davi' },
  { id: 'emilly', name: 'Emilly' },
  { id: 'igor', name: 'Igor' },
  { id: 'isabela', name: 'Isabela' },
  { id: 'isabelle', name: 'Isabelle' },
  { id: 'julio', name: 'Júlio' },
  { id: 'kayro', name: 'Kayro' },
  { id: 'leni', name: 'Leni' },
  { id: 'marcos', name: 'Marcos' },
  { id: 'marina', name: 'Marina' },
  { id: 'pedro', name: 'Pedro' },
]

const categories: Category[] = [
  {
    id: 'atrasado-oficial',
    title: 'O atrasado oficial do ano',
    nomineeIds: ['isabela', 'julio', 'isabelle'],
  },
  {
    id: 'voz-da-juventude',
    title: 'A voz da juventude',
    nomineeIds: ['leni', 'marina', 'kayro'],
  },
  {
    id: 'pergunta-inesperada',
    title: 'A pergunta que ninguém esperava',
    nomineeIds: ['kayro', 'davi', 'cesar'],
  },
  {
    id: 'filosofo',
    title: 'O filósofo do grupo',
    nomineeIds: ['leni', 'marina', 'julio'],
  },
  {
    id: 'risada-contagiante',
    title: 'A risada mais contagiante',
    nomineeIds: ['isabelle', 'cesar', 'marina'],
  },
  {
    id: 'sumido-que-volta',
    title: 'O sumido que sempre volta',
    nomineeIds: ['pedro', 'emilly', 'marcos'],
  },
  {
    id: 'mais-participativo',
    title: 'O mais participativo',
    nomineeIds: ['pedro', 'cesar', 'davi'],
  },
  {
    id: 'coracao-acolhedor',
    title: 'O coração acolhedor',
    nomineeIds: ['leni', 'julio', 'isabelle'],
  },
  {
    id: 'espirito-de-lideranca',
    title: 'O espírito de liderança',
    nomineeIds: ['marina', 'julio', 'igor'],
  },
  {
    id: 'energia-que-ilumina',
    title: 'A energia que ilumina o grupo',
    nomineeIds: ['leni', 'marina', 'julio'],
  },
  {
    id: 'comediante',
    title: 'O comediante',
    nomineeIds: ['isabelle', 'kayro', 'pedro'],
  },
  {
    id: 'revelacao-do-ano',
    title: 'Revelação do ano',
    nomineeIds: ['igor', 'emilly', 'isabela', 'cesar', 'davi'],
  },
]

export const awards: AwardsConfig = {
  eventName: 'Prêmio Juventude Espírita da Luz',
  edition: '2026',
  // TODO: quando a logo chegar: import logo from '../assets/logo.png' e troque por `logo,`
  logo: undefined,
  // 19/12/2026 às 19h30, horário de Brasília (UTC-3).
  deadline: new Date('2026-12-19T19:30:00-03:00'),
  people,
  categories,
}

const peopleById = new Map(awards.people.map((p) => [p.id, p]))

export function getPerson(id: string): Person {
  const person = peopleById.get(id)
  if (!person) throw new Error(`Indicado desconhecido: "${id}". Confira src/config/awards.ts`)
  return person
}

if (import.meta.env.DEV) {
  // Falha cedo se a configuração tiver ids repetidos ou indicados inexistentes.
  const ids = new Set<string>()
  for (const c of awards.categories) {
    if (ids.has(c.id)) throw new Error(`Categoria repetida: ${c.id}`)
    ids.add(c.id)
    c.nomineeIds.forEach(getPerson)
  }
}
