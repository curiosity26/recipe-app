import { FC } from 'react'
import { UseInfiniteQueryResult, InfiniteData } from '@tanstack/react-query'
import { Recipe } from '../../api'
import { ScrollPagination } from '../ScrollPagination'
import { SearchCard } from './SearchCard'
import styles from './RecipeGrid.module.css'

type Page = { readonly items?: ReadonlyArray<unknown> | null } | null

export type RecipeGridProps = {
  readonly query: UseInfiniteQueryResult<InfiniteData<Page>>
  readonly emptyMessage: string
  readonly errorMessage?: string
}

/** Recipe cards with loading, empty and error states, and endless scroll. */
export const RecipeGrid: FC<RecipeGridProps> = ({
  query,
  emptyMessage,
  errorMessage = 'Sorry, recipes could not be loaded. Please try again later.',
}) => {
  const { data, isError, isLoading, isSuccess, fetchNextPage, hasNextPage } =
    query
  const recipes = (data?.pages ?? []).flatMap(
    (page) => (page?.items ?? []) as Recipe[],
  )

  return (
    <>
      {recipes.length > 0 && (
        <div className={styles.grid}>
          {recipes.map((recipe) => (
            <SearchCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
      {isError && <p className={styles.message}>{errorMessage}</p>}
      {isSuccess && recipes.length === 0 && (
        <p className={styles.message}>{emptyMessage}</p>
      )}
      <ScrollPagination
        onPage={fetchNextPage}
        loading={isLoading}
        complete={isError || !hasNextPage}
      />
    </>
  )
}
