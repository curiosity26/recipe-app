import { FC } from 'react'
import Head from 'next/head'
import Error from 'next/error'
import { useRouter } from 'next/router'
import { useGetCategory, useListRecipes } from '../../api/queries'
import { RecipeGrid } from '../../components/Recipe/RecipeGrid'
import styles from '../../styles/Home.module.css'

const CategoryPage: FC = () => {
  const router = useRouter()
  const id = router.query.id as string
  const { data: category } = useGetCategory(id)
  const recipes = useListRecipes({
    enabled: router.isReady,
    filter: { recipeCategoryId: { eq: id } },
  })

  // Undefined while loading; null once we know it doesn't exist
  if (category === null) {
    return <Error statusCode={404} />
  }

  return (
    <>
      <Head>
        <title>{`Gram's Recipes | ${category?.name ?? ''} Recipes`}</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.heading}>{category?.name} Recipes</h1>
        <RecipeGrid
          query={recipes}
          emptyMessage={`No recipes found in "${category?.name ?? ''}"`}
        />
      </main>
    </>
  )
}

export default CategoryPage
