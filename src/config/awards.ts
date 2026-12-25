import type { AwardsConfig, Category, Person } from '../domain/types'
import logo from '../assets/logo-juventude-da-luz.webp'

/**
 * Fotos dos indicados: opcionais e fora do git (src/assets/people/ está no .gitignore).
 * Se existir src/assets/people/<id>.png, ela é usada; senão o card mostra as iniciais.
 */
const photos = import.meta.glob<string>('../assets/people/*.png', {
  eager: true,
  import: 'default',
})

function photoOf(id: string): string | undefined {
  return photos[`../assets/people/${id}.png`]
}

/**
 * CONFIGURAÇÃO DA PREMIAÇÃO
 *
 * - Para trocar os indicados, edite `people` e os `nomineeIds` de cada categoria.
 * - Os `id` são o que fica gravado no banco: NÃO mude um id depois que a votação abrir.
 * - Fotos: imagem quadrada (1:1, ex.: 256×256) em src/assets/people/<id>.png.
 *   Ela é carregada sozinha pelo id; sem foto, aparecem as iniciais.
 * - Se mudar a quantidade de categorias, atualize também `expected_categories()`
 *   em supabase/migrations/001_voting.sql.
 */

const people: Person[] = [
  { id: 'cesar', name: 'César', photo: photoOf('cesar') },
  { id: 'davi', name: 'Davi', photo: photoOf('davi') },
  { id: 'emilly', name: 'Emilly', photo: photoOf('emilly') },
  { id: 'igor', name: 'Igor', photo: photoOf('igor') },
  { id: 'isabela', name: 'Isabela', photo: photoOf('isabela') },
  { id: 'isabelle', name: 'Isabelle', photo: photoOf('isabelle') },
  { id: 'julio', name: 'Júlio', photo: photoOf('julio') },
  { id: 'kayro', name: 'Kayro', photo: photoOf('kayro') },
  { id: 'leni', name: 'Leni', photo: photoOf('leni') },
  { id: 'marcos', name: 'Marcos', photo: photoOf('marcos') },
  { id: 'marina', name: 'Marina', photo: photoOf('marina') },
  { id: 'pedro', name: 'Pedro', photo: photoOf('pedro') },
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
  logo,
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
