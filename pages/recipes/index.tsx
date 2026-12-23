import { FC } from 'react'
import { useListRecipes } from '../../api/queries'
import styles from '../../styles/Home.module.css'
import Head from 'next/head'
import { Block } from 'baseui/block'
import { SearchCard } from '../../components/Recipe/SearchCard'
import { ScrollPagination } from '../../components/ScrollPagination'
import { useStyletron } from 'baseui'
import { HeadingMedium, ParagraphMedium } from 'baseui/typography'

const RecipesPage: FC = () => {
  const [, theme] = useStyletron()
  const {
    data: { pages } = { pages: [] },
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
  } = useListRecipes()

  return (
    <div className={styles.container}>
      <Head>
        <title>Gram's Recipes | Recipes</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Block as="main" flex="1 1">
        <Block
          paddingLeft={theme.sizing.scale600}
          paddingRight={theme.sizing.scale600}
        >
          <HeadingMedium>All Recipes</HeadingMedium>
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
            <ParagraphMedium>No recipes found</ParagraphMedium>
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

export default RecipesPage
