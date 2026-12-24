import { FC } from 'react'
import Head from 'next/head'
import { useListRecipes } from '../../api/queries'
import { RecipeGrid } from '../../components/Recipe/RecipeGrid'
import styles from '../../styles/Home.module.css'

const RecipesPage: FC = () => {
  const recipes = useListRecipes()

  return (
    <>
      <Head>
        <title>Gram&apos;s Recipes | Recipes</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.heading}>All Recipes</h1>
        <RecipeGrid query={recipes} emptyMessage="No recipes found" />
      </main>
    </>
  )
}

export default RecipesPage
