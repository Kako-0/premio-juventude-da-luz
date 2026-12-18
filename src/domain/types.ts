/** Uma pessoa que pode ser indicada em uma ou mais categorias. */
export type Person = {
  id: string
  name: string
  /** Caminho da foto (ex.: importada de src/assets). Sem foto, mostramos as iniciais. */
  photo?: string
}

/** Um título da premiação e seus indicados. */
export type Category = {
  id: string
  title: string
  nomineeIds: string[]
}

/** Escolhas do votante: categoryId -> personId. */
export type Ballot = Record<string, string>

/** Contagem de votos de um indicado em uma categoria. */
export type VoteTally = {
  categoryId: string
  nomineeId: string
  votes: number
}

export type AwardsConfig = {
  eventName: string
  edition: string
  /** Logo (importada de src/assets). Sem logo, mostramos um selo provisório. */
  logo?: string
  /** Momento em que a votação fecha. O servidor aplica a mesma data. */
  deadline: Date
  people: Person[]
  categories: Category[]
}
