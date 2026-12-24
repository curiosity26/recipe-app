import { FC, Fragment } from 'react'
import plur from 'plur'
import Head from 'next/head'
import Error from 'next/error'
import { useRouter } from 'next/router'
import { CookTimeUnit } from '../../api'
import { useGetRecipe } from '../../api/queries'
import { useImage } from '../../components/ImagePreview/useImage'
import { getCookMethodLabel } from '../../components/Recipe/cookMethods'
import { getUnitLabel } from '../../components/Recipe/unitLabels'
import { Spinner } from '../../components/ui/Spinner'
import styles from './Recipe.module.css'

const formatTime = (amount: number, unit: CookTimeUnit) =>
  `${amount} ${plur(unit === CookTimeUnit.HOURS ? 'Hour' : 'Minute', amount)}`

const RecipePage: FC = () => {
  const router = useRouter()
  const {
    data: recipe,
    isLoading,
    isError,
  } = useGetRecipe(router.query.id as string)
  const image = useImage(recipe?.image)

  if (!router.isReady || isLoading) {
    return (
      <div className={styles.loading}>
        <Spinner size={48} />
      </div>
    )
  }

  if (isError) {
    return <Error statusCode={500} title="This recipe could not be loaded" />
  }

  if (!recipe) {
    return <Error statusCode={404} />
  }

  const details = [
    [
      'Cook Method',
      recipe.cookMethods
        ?.map((method) => getCookMethodLabel(method))
        .join(', '),
    ],
    ['Servings', recipe.servings],
    [
      'Prep Time',
      recipe.prepTime &&
        formatTime(
          recipe.prepTime,
          recipe.prepTimeUnit ?? CookTimeUnit.MINUTES,
        ),
    ],
    [
      'Cook Time',
      recipe.cookTime &&
        formatTime(
          recipe.cookTime,
          recipe.cookTimeUnit ?? CookTimeUnit.MINUTES,
        ),
    ],
  ].filter(([, value]) => value)

  return (
    <main className={styles.page}>
      <Head>
        <title>{`Gram's Recipes | ${recipe.title}`}</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>
      {image && (
        <div
          className={styles.hero}
          style={{ backgroundImage: `url("${image}")` }}
        />
      )}
      <div className={styles.content}>
        <div className={styles.title}>{recipe.title}</div>
        <div className={styles.meta}>
          <div className={styles.category}>{recipe.category?.name}</div>
          <div className={styles.tags}>
            {recipe.keywords?.map((keyword) => (
              <span key={keyword} className={styles.tag}>
                {keyword.toLowerCase()}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.details}>
          {details.map(([label, value]) => (
            <Fragment key={label}>
              <div>{label}</div>
              <div className={styles.detail}>{value}</div>
            </Fragment>
          ))}
        </div>

        {recipe.description && (
          <div className={styles.description}>{recipe.description}</div>
        )}

        <div className={styles.subtitle}>Ingredients</div>
        <div className={styles.ingredients}>
          {recipe.ingredients.map(
            ({ measurement, unit, description }, index) => (
              <Fragment key={index}>
                <div className={styles.ingredient_measurement}>
                  {measurement}
                </div>
                <div className={styles.ingredient_unit}>
                  {getUnitLabel(unit)}
                </div>
                <div className={styles.ingredient_description}>
                  {description}
                </div>
              </Fragment>
            ),
          )}
        </div>

        <div className={styles.subtitle}>Instructions</div>
        {[...recipe.steps]
          .sort((a, b) => a.order - b.order)
          .map(({ instruction, order }) => (
            <div className={styles.step} key={order}>
              {instruction}
            </div>
          ))}

        <footer className={styles.footer}>
          &copy; 2021. All Rights Reserved
        </footer>
      </div>
    </main>
  )
}

export default RecipePage
