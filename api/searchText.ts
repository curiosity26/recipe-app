import { ModelRecipeFilterInput, Recipe } from './models'

/**
 * DynamoDB's `contains` is case-sensitive and, on lists, only matches whole
 * entries. Recipes therefore store a lowercase copy of everything searchable.
 */
export const buildSearchText = ({
  title,
  description,
  keywords,
}: Pick<Recipe, 'title' | 'description' | 'keywords'>): string =>
  [title, description, ...(keywords ?? [])]
    .filter(Boolean)
    .join('\n')
    .toLowerCase()

/** Every word must appear somewhere in the name, description or tags. */
export const buildSearchFilter = (query: string): ModelRecipeFilterInput => ({
  and: query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => ({ searchText: { contains: word } })),
})
