import { useEffect, useState } from 'react'
import Head from 'next/head'
import { useSearchRecipes } from '../api/queries'
import { RecipeGrid } from '../components/Recipe/RecipeGrid'
import { cx } from '../components/ui/cx'
import { Search } from '../components/ui/icons'
import { inputClass } from '../components/ui/Field'
import { Spinner } from '../components/ui/Spinner'
import styles from '../styles/Home.module.css'

export default function Home() {
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const search = useSearchRecipes(query, 24)

  // Each search reads the table, so wait for a pause in typing
  useEffect(() => {
    const timer = setTimeout(() => setQuery(input), 250)
    return () => clearTimeout(timer)
  }, [input])

  return (
    <>
      <Head>
        <title>Gram&apos;s Recipes</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <div className={cx(styles.home, input && styles.searching)}>
          <div className={styles.search}>
            <span className={styles.searchIcon}>
              {search.isLoading ? (
                <Spinner />
              ) : (
                <Search width={24} height={24} />
              )}
            </span>
            <input
              className={inputClass()}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search for Recipes..."
              aria-label="Search for recipes"
            />
          </div>
          {query.trim() && (
            <div className={styles.results}>
              <RecipeGrid
                query={search}
                emptyMessage={`No recipes found for "${query.trim()}"`}
                errorMessage="Sorry, search is not working right now. Please try again later."
              />
            </div>
          )}
        </div>
      </main>
    </>
  )
}
