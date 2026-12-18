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

// TODO: substituir pelos indicados reais (mock temporário).
const people: Person[] = Array.from({ length: 8 }, (_, i) => ({
  id: `indicado-${i + 1}`,
  name: `Indicado ${i + 1}`,
}))

/** Escolhe 4 indicados mock diferentes por categoria, só para visualizar. */
const mockNominees = (seed: number) =>
  [0, 1, 2, 3].map((offset) => people[(seed + offset * 2) % people.length].id)

const titles: [id: string, title: string][] = [
  ['atrasado-oficial', 'O atrasado oficial do ano'],
  ['voz-da-juventude', 'A voz da juventude'],
  ['pergunta-inesperada', 'A pergunta que ninguém esperava'],
  ['filosofo', 'O filósofo do grupo'],
  ['risada-contagiante', 'A risada mais contagiante'],
  ['sumido-que-volta', 'O sumido que sempre volta'],
  ['mais-participativo', 'O mais participativo'],
  ['conversas-paralelas', 'O dono das conversas paralelas'],
  ['coracao-acolhedor', 'O coração acolhedor'],
  ['espirito-de-lideranca', 'O espírito de liderança'],
  ['futuro-coordenador', 'O mais provável de virar coordenador'],
  ['energia-que-ilumina', 'A energia que ilumina o grupo'],
  ['rei-rainha-dos-debates', 'O rei/rainha dos debates'],
  ['faz-todo-mundo-rir', 'O mais provável de fazer todo mundo rir'],
  ['revelacao-do-ano', 'Revelação do ano'],
]

const categories: Category[] = titles.map(([id, title], i) => ({
  id,
  title,
  nomineeIds: mockNominees(i),
}))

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
