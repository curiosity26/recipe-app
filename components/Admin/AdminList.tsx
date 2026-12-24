import { ReactNode } from 'react'
import { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query'
import { ScrollPagination } from '../ScrollPagination'
import { Button } from '../ui/Button'
import { Close, Plus } from '../ui/icons'
import styles from './Admin.module.css'

type Page<T> = { readonly items?: ReadonlyArray<T | null> | null } | null

export type AdminListProps<T> = {
  readonly title: string
  readonly singular: string
  readonly query: UseInfiniteQueryResult<InfiniteData<Page<T>>>
  readonly getName: (item: T) => string
  readonly onAdd: () => void
  readonly onEdit: (item: T) => void
  readonly onDelete: (item: T) => void
  readonly renderActions?: (item: T) => ReactNode
}

export const AdminList = <T extends { readonly id?: string }>({
  title,
  singular,
  query,
  getName,
  onAdd,
  onEdit,
  onDelete,
  renderActions,
}: AdminListProps<T>) => {
  const { data, isError, isLoading, isSuccess, hasNextPage, fetchNextPage } =
    query
  const items = (data?.pages ?? []).flatMap((page) =>
    (page?.items ?? []).filter(Boolean),
  ) as T[]

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.heading}>{title}</h1>
        <Button size="compact" onPress={onAdd}>
          <Plus />
          Add {singular}
        </Button>
      </div>

      {items.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{singular}</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{getName(item)}</td>
                <td>
                  <div className={styles.actions}>
                    {renderActions?.(item)}
                    <Button
                      kind="tertiary"
                      size="compact"
                      onPress={() => onEdit(item)}
                    >
                      Edit
                    </Button>
                    <Button
                      kind="tertiary"
                      size="compact"
                      aria-label={`Delete ${getName(item)}`}
                      onPress={() => onDelete(item)}
                    >
                      <Close />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {isError && (
        <p className={styles.message}>
          Sorry, this list could not be loaded. Please try again later.
        </p>
      )}
      {isSuccess && items.length === 0 && (
        <p className={styles.message}>Nothing has been added yet</p>
      )}
      <ScrollPagination
        onPage={fetchNextPage}
        loading={isLoading}
        complete={isError || !hasNextPage}
      />
    </>
  )
}
