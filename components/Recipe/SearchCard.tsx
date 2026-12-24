import { FC } from 'react'
import Link from 'next/link'
import { Recipe } from '../../api'
import { useGetCategory } from '../../api/queries'
import { useImage } from '../ImagePreview/useImage'
import { buttonClass } from '../ui/Button'
import styles from './SearchCard.module.css'

export type SearchCardProps = {
  readonly recipe: Recipe
}

export const SearchCard: FC<SearchCardProps> = ({ recipe }) => {
  const url = useImage(recipe.image)
  const { data: category } = useGetCategory(recipe.recipeCategoryId)

  return (
    <article className={styles.card}>
      <div
        className={styles.image}
        style={url ? { backgroundImage: `url("${url}")` } : undefined}
      />
      <h2 className={styles.title}>{recipe.title}</h2>
      <p className={styles.category}>{category?.name}</p>
      <div className={styles.description}>{recipe.description}</div>
      <Link
        href={`/recipe/${recipe.id}`}
        className={buttonClass({ fill: true })}
      >
        View Recipe
      </Link>
    </article>
  )
}
