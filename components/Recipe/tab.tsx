import { FC, useState } from 'react'
import Link from 'next/link'
import { Recipe } from '../../api'
import { useDeleteRecipe } from '../../api/mutations'
import { useListRecipes } from '../../api/queries'
import { AdminList } from '../Admin/AdminList'
import { buttonClass } from '../ui/Button'
import { ConfirmDelete } from '../ui/Dialog'
import { DrawerForm } from './DrawerForm'

export const RecipeTab: FC = () => {
  const recipes = useListRecipes()
  const deleteRecipe = useDeleteRecipe()

  const [active, setActive] = useState<Partial<Recipe> | null>(null)
  const [deleting, setDeleting] = useState<Recipe | null>(null)

  return (
    <>
      <AdminList<Recipe>
        title="Recipes"
        singular="Recipe"
        query={recipes as never}
        getName={({ title }) => title ?? ''}
        onAdd={() => setActive({})}
        onEdit={setActive}
        onDelete={(recipe) => {
          deleteRecipe.reset()
          setDeleting(recipe)
        }}
        renderActions={({ id }) => (
          <Link
            href={`/recipe/${id}`}
            className={buttonClass({ kind: 'tertiary', size: 'compact' })}
          >
            View
          </Link>
        )}
      />

      <DrawerForm
        id={active?.id}
        isOpen={active !== null}
        onClose={() => setActive(null)}
      />

      <ConfirmDelete
        name={deleting?.title}
        isPending={deleteRecipe.isPending}
        isError={deleteRecipe.isError}
        onCancel={() => setDeleting(null)}
        onConfirm={() =>
          deleteRecipe.mutate(deleting, { onSuccess: () => setDeleting(null) })
        }
      />
    </>
  )
}
