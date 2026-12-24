import { FC, useState } from 'react'
import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import { Category } from '../../api'
import {
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../../api/mutations'
import { useListCategories } from '../../api/queries'
import { AdminList } from '../Admin/AdminList'
import { Button } from '../ui/Button'
import { ConfirmDelete, Drawer } from '../ui/Dialog'
import { FormError, TextField } from '../ui/Field'

const validationSchema = Yup.object({
  name: Yup.string().trim().required('Category name is required'),
})

export const CategoriesTab: FC = () => {
  const categories = useListCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()

  const [active, setActive] = useState<Partial<Category> | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)

  return (
    <>
      <AdminList<Category>
        title="Categories"
        singular="Category"
        query={categories}
        getName={({ name }) => name ?? ''}
        onAdd={() => setActive({})}
        onEdit={setActive}
        onDelete={(category) => {
          deleteCategory.reset()
          setDeleting(category)
        }}
      />

      <Drawer
        label={active?.id ? 'Edit category' : 'Add category'}
        isOpen={active !== null}
        onClose={() => setActive(null)}
      >
        <Formik
          initialValues={{ name: active?.name ?? '' }}
          validationSchema={validationSchema}
          onSubmit={async (values, { setStatus }) => {
            const name = values.name.trim()
            setStatus(undefined)
            try {
              await (active?.id
                ? updateCategory.mutateAsync({ id: active.id, name })
                : createCategory.mutateAsync({ name }))
              setActive(null)
            } catch {
              setStatus('The category could not be saved. Please try again.')
            }
          }}
        >
          {({ isSubmitting, status }) => (
            <Form>
              <TextField name="name" label="Category" autoFocus />
              <FormError>{status}</FormError>
              <Button type="submit" fill isPending={isSubmitting}>
                {active?.id ? 'Update' : 'Create'}
              </Button>
            </Form>
          )}
        </Formik>
      </Drawer>

      <ConfirmDelete
        name={deleting?.name}
        isPending={deleteCategory.isPending}
        isError={deleteCategory.isError}
        onCancel={() => setDeleting(null)}
        onConfirm={() =>
          deleteCategory.mutate(deleting, {
            onSuccess: () => setDeleting(null),
          })
        }
      />
    </>
  )
}
