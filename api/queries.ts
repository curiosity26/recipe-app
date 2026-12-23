import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import {
  GetCategoryQuery,
  GetRecipeQuery,
  ListCategoriesQuery,
  ListCategoriesQueryVariables,
  ListRecipesQuery,
  ListRecipesQueryVariables,
  ModelRecipeFilterInput,
  Recipe,
} from './models'
import {
  getCategory,
  getRecipe,
  listCategories,
  listRecipes,
} from '../graphql/queries'
import { request } from './client'
import { buildSearchFilter } from './searchText'

const firstPage = null as string | null

export type UseListCategoriesOptions = Pick<
  ListCategoriesQueryVariables,
  'filter' | 'limit'
>

export const useListCategories = ({
  filter,
  limit = 24,
}: UseListCategoriesOptions = {}) =>
  useInfiniteQuery({
    queryKey: ['listCategories', filter, limit],
    queryFn: async ({ pageParam }) => {
      const data = await request<ListCategoriesQuery>(listCategories, {
        filter,
        limit,
        nextToken: pageParam,
      })

      return data.listCategories
    },
    initialPageParam: firstPage,
    getNextPageParam: ({ nextToken }) => nextToken,
  })

export const useGetCategory = (id?: string | null) =>
  useQuery({
    queryKey: ['getCategory', id],
    queryFn: async () => {
      const data = await request<GetCategoryQuery>(getCategory, { id })

      return data.getCategory ?? null
    },
    enabled: !!id,
  })

type RecipePage = ListRecipesQuery['listRecipes']

/**
 * DynamoDB applies `limit` before `filter`, so a filtered page can be short or
 * even empty while matches remain. Keep reading until the page is full.
 */
const fetchRecipePage = async (
  filter: ModelRecipeFilterInput | undefined,
  limit: number,
  pageParam: string | null,
): Promise<RecipePage> => {
  const items = []
  let nextToken = pageParam

  do {
    const { listRecipes: page } = await request<ListRecipesQuery>(listRecipes, {
      filter,
      limit: filter ? 100 : limit,
      nextToken,
    })

    items.push(...(page.items ?? []))
    nextToken = page.nextToken
  } while (nextToken && items.length < limit)

  return { __typename: 'ModelRecipeConnection', items, nextToken }
}

export const useSearchRecipes = (query: string = '', limit: number = 24) => {
  const search = query.trim().toLowerCase()

  return useInfiniteQuery({
    queryKey: ['searchRecipes', search, limit],
    queryFn: ({ pageParam }) =>
      fetchRecipePage(buildSearchFilter(search), limit, pageParam),
    enabled: search.length > 0,
    initialPageParam: firstPage,
    getNextPageParam: ({ nextToken }) => nextToken,
  })
}

export type UseListRecipes = Pick<
  ListRecipesQueryVariables,
  'filter' | 'limit'
> & { readonly enabled?: boolean }

export const useListRecipes = ({
  filter,
  limit = 24,
  enabled = true,
}: UseListRecipes = {}) =>
  useInfiniteQuery({
    enabled,
    queryKey: ['listRecipes', filter, limit],
    queryFn: ({ pageParam }) => fetchRecipePage(filter, limit, pageParam),
    initialPageParam: firstPage,
    getNextPageParam: ({ nextToken }) => nextToken,
  })

export const useGetRecipe = (id?: string) =>
  useQuery({
    queryKey: ['getRecipe', id],
    queryFn: async (): Promise<Recipe | null> => {
      const data = await request<GetRecipeQuery>(getRecipe, { id })

      return (data.getRecipe as Recipe) ?? null
    },
    enabled: !!id,
  })
