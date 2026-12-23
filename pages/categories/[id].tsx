import { FC } from 'react'
import { useRouter } from 'next/router'
import Error from 'next/error'
import { useGetCategory, useListRecipes } from '../../api/queries'
import styles from '../../styles/Home.module.css'
import Head from 'next/head'
import { Block } from 'baseui/block'
import { SearchCard } from '../../components/Recipe/SearchCard'
import { ScrollPagination } from '../../components/ScrollPagination'
import { useStyletron } from 'baseui'
import { HeadingMedium, ParagraphMedium } from 'baseui/typography'

const CategoryPage: FC = () => {
  const [, theme] = useStyletron()
  const router = useRouter()
  const { id } = router.query
  const { data: category, isLoading: categoryIsLoading } = useGetCategory(
    id as string,
  )
  const {
    data: { pages } = { pages: [] },
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
  } = useListRecipes({
    enabled: router.isReady,
    filter: {
      recipeCategoryId: {
        eq: id as string,
      },
    },
  })

  if (router.isReady && category === null && !categoryIsLoading) {
    return <Error statusCode={404} />
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Gram's Recipes | {category?.name} Recipes</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Block as="main" flex="1 1">
        <Block
          paddingLeft={theme.sizing.scale600}
          paddingRight={theme.sizing.scale600}
        >
          <HeadingMedium>{category?.name} Recipes</HeadingMedium>
        </Block>
        {pages[0]?.items?.length > 0 && (
          <Block
            display="grid"
            gridTemplateColumns={[
              '1fr',
              '1fr',
              '1fr 1fr 1fr',
              '1fr 1fr 1fr 1fr',
            ]}
            gridArea="result"
            gridGap={theme.sizing.scale600}
            paddingLeft={theme.sizing.scale600}
            paddingRight={theme.sizing.scale600}
          >
            {pages.flatMap(({ items = [] }) =>
              items.map((recipe) => (
                <SearchCard key={recipe.id} recipe={recipe} />
              )),
            )}
          </Block>
        )}
        {isError && (
          <Block justifyContent="center" display="flex">
            <ParagraphMedium>
              Sorry, recipes could not be loaded. Please try again later.
            </ParagraphMedium>
          </Block>
        )}
        {!isLoading && !isError && !pages[0]?.items?.length && (
          <Block justifyContent="center" display="flex">
            <ParagraphMedium>
              No recipes found in "{category?.name}"
            </ParagraphMedium>
          </Block>
        )}
        <ScrollPagination
          onPage={fetchNextPage}
          loading={isLoading}
          complete={isError || !hasNextPage}
        />
      </Block>
    </div>
  )
}

export default CategoryPage
