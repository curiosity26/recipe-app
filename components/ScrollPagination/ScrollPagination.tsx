import { FC, useEffect, useRef } from 'react'
import { Spinner } from '../ui/Spinner'
import styles from './ScrollPagination.module.css'

export type ScrollPaginationProps = {
  readonly onPage: () => void
  readonly loading?: boolean
  readonly complete?: boolean
}

/** Loads the next page whenever the end of the list scrolls into view. */
export const ScrollPagination: FC<ScrollPaginationProps> = ({
  onPage,
  loading = false,
  complete = false,
}) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (complete || loading || !ref.current) return

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) onPage()
    })
    observer.observe(ref.current)

    return () => observer.disconnect()
  }, [complete, loading, onPage])

  return (
    <div className={styles.sentinel} ref={ref}>
      {loading && <Spinner />}
    </div>
  )
}
