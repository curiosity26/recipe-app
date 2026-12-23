import { InitialDataFunction, useInfiniteQuery, useQuery } from 'react-query'
import {
  Category,
  GetCategoryQuery,
  GetRecipeQuery,
  ListCategorysQuery,
  ListCategorysQueryVariables,
  ListRecipesQuery,
  ListRecipesQueryVariables,
  ModelRecipeFilterInput,
  Recipe,
  Unit,
} from './models'
import { Amplify, API } from 'aws-amplify'
import {
  getCategory,
  getRecipe,
  listCategorys,
  listRecipes,
} from '../graphql/queries'
import { GRAPHQL_AUTH_MODE, GraphQLResult } from '@aws-amplify/api-graphql'
import awsExports from '../aws-exports'
import { buildSearchFilter } from './searchText'

Amplify.configure(awsExports)

export type UseListCategoriesOptions = Pick<
  ListCategorysQueryVariables,
  'filter' | 'limit'
>

export const useListCategories = ({
  filter,
  limit = 24,
}: UseListCategoriesOptions = {}) => {
  return useInfiniteQuery(
    ['listCategories', filter, limit],
    async (context) => {
      const {
        data: { listCategorys: listCategorysResult },
      } = (await API.graphql({
        query: listCategorys,
        variables: {
          filter,
          limit,
          nextToken: context.pageParam,
        },
      })) as GraphQLResult<ListCategorysQuery>

      return listCategorysResult
    },
    {
      getNextPageParam: ({ nextToken }) => nextToken,
      getPreviousPageParam: ({ nextToken }) => nextToken,
    },
  )
}

export const useGetCategory = (id: string) => {
  return useQuery(['getCategory', id], async () => {
    const {
      data: { getCategory: getCategoryResult },
    } = (await API.graphql({
      query: getCategory,
      variables: {
        id,
      },
    })) as GraphQLResult<GetCategoryQuery>

    return getCategoryResult
  })
}

type RecipePage = ListRecipesQuery['listRecipes']

/**
 * DynamoDB applies `limit` before `filter`, so a filtered page can be short or
 * even empty while matches remain. Keep reading until the page is full.
 */
const fetchRecipePage = async (
  filter: ModelRecipeFilterInput | undefined,
  limit: number,
  pageParam?: string | null,
): Promise<RecipePage> => {
  const items = []
  let nextToken = pageParam

  do {
    const {
      data: { listRecipes: page },
    } = (await API.graphql({
      query: listRecipes,
      variables: { filter, limit: filter ? 100 : limit, nextToken },
      authMode: GRAPHQL_AUTH_MODE.API_KEY,
    })) as GraphQLResult<ListRecipesQuery>

    items.push(...(page.items ?? []))
    nextToken = page.nextToken
  } while (nextToken && items.length < limit)

  return { __typename: 'ModelRecipeConnection', items, nextToken }
}

export const useSearchRecipes = (query: string = '', limit: number = 24) => {
  const search = query.trim().toLowerCase()

  return useInfiniteQuery(
    ['searchRecipes', search, limit],
    ({ pageParam }) =>
      fetchRecipePage(buildSearchFilter(search), limit, pageParam),
    {
      enabled: search.length > 0,
      getNextPageParam: ({ nextToken }) => nextToken,
    },
  )
}

export type UseListRecipes = Pick<ListRecipesQueryVariables, 'filter' | 'limit'>

export const useListRecipes = ({ filter, limit = 24 }: UseListRecipes = {}) => {
  return useInfiniteQuery(
    ['listRecipes', filter, limit],
    ({ pageParam }) => fetchRecipePage(filter, limit, pageParam),
    {
      getNextPageParam: ({ nextToken }) => nextToken,
    },
  )
}

export const useGetRecipe = ({
  id,
  throwIfNotFound = false,
}: Pick<Recipe, 'id'> & { readonly throwIfNotFound?: boolean }) => {
  return useQuery(
    ['getRecipe', id],
    async (): Promise<Recipe | null> => {
      if (!id) {
        if (throwIfNotFound) {
          throw new Error('No ID provided')
        }

        return {
          ingredients: [
            {
              measurement: 1,
              unit: Unit.CUP,
              description: '',
            },
          ],
          steps: [{ order: 0, instruction: '' }],
        } as Recipe
      }
      const { data: { getRecipe: getRecipesResult } = {} } = (await API.graphql(
        {
          query: getRecipe,
          variables: {
            id,
          },
        },
      )) as GraphQLResult<GetRecipeQuery>

      return getRecipesResult
    },
    {
      initialData: {
        ingredients: [
          {
            measurement: 1,
            unit: Unit.CUP,
            description: '',
          },
        ],
        steps: [{ order: 0, instruction: '' }],
      } as Recipe,
    },
  )
}
