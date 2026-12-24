import { FC, useId, useMemo } from 'react'
import { Form, Formik, useField } from 'formik'
import * as Yup from 'yup'
import { CookTimeUnit, Recipe, Step, Unit } from '../../api'
import { useCreateRecipe, useUpdateRecipe } from '../../api/mutations'
import { useGetRecipe, useListCategories } from '../../api/queries'
import { ImageField } from '../ImageField'
import { Button } from '../ui/Button'
import { Drawer } from '../ui/Dialog'
import { Field, FormError, TextareaField, TextField } from '../ui/Field'
import { MultiSelect, Select } from '../ui/Select'
import { Spinner } from '../ui/Spinner'
import { TagInput } from '../ui/TagInput'
import { cookMethodLabels } from './cookMethods'
import { IngredientsField } from './IngredientsField'
import { StepsField } from './StepsField'
import styles from './DrawerForm.module.css'

const validationSchema = Yup.object({
  title: Yup.string().required('Recipe title is required'),
})

const blankRecipe = {
  ingredients: [{ measurement: 1, unit: Unit.CUP, description: '' }],
  steps: [{ order: 0, instruction: '' }],
} as Recipe

const cookMethods = Object.entries(cookMethodLabels).map(([id, label]) => ({
  id,
  label,
}))

const timeUnits = [
  { id: CookTimeUnit.HOURS, label: 'hours' },
  { id: CookTimeUnit.MINUTES, label: 'minutes' },
]

const CategoryField: FC = () => {
  const labelId = useId()
  const [{ value }, , { setValue }] = useField<Recipe['category']>('category')
  const { data } = useListCategories({ limit: 100 })
  const categories = (data?.pages ?? []).flatMap((page) => page?.items ?? [])

  return (
    <Field label="Category" labelId={labelId}>
      <Select
        aria-labelledby={labelId}
        clearable
        options={categories.map(({ id, name }) => ({ id, label: name }))}
        value={value?.id}
        onChange={(id) =>
          setValue(categories.find((category) => category.id === id) ?? null)
        }
      />
    </Field>
  )
}

const KeywordsField: FC = () => {
  const id = useId()
  const [{ value }, , { setValue }] = useField<string[]>('keywords')

  return (
    <Field label="Keywords" htmlFor={id}>
      <TagInput
        id={id}
        label="Keywords"
        value={value ?? []}
        onChange={(next) => setValue(next)}
      />
    </Field>
  )
}

const CookMethodsField: FC = () => {
  const labelId = useId()
  const [{ value }, , { setValue }] = useField<string[]>('cookMethods')

  return (
    <Field label="Cook Methods" labelId={labelId}>
      <MultiSelect
        aria-labelledby={labelId}
        options={cookMethods}
        value={value ?? []}
        onChange={(next) => setValue(next)}
      />
    </Field>
  )
}

const TimeField: FC<{
  readonly name: 'prepTime' | 'cookTime'
  readonly label: string
}> = ({ name, label }) => {
  const [{ value }, , { setValue }] = useField<string>(`${name}Unit`)

  return (
    <Field label={label}>
      <div className={styles.time}>
        <TextField
          name={name}
          aria-label={label}
          type="number"
          min={0}
          step="any"
        />
        <Select
          aria-label={`${label} unit`}
          options={timeUnits}
          value={value ?? CookTimeUnit.MINUTES}
          onChange={(next) => setValue(next)}
        />
      </div>
    </Field>
  )
}

/** The API rejects empty text for numbers, so a cleared box means "not set". */
const cleaned = (recipe: Recipe): Recipe => {
  const numberOrNull = (value: unknown) => (value === '' ? null : value)

  return {
    ...recipe,
    servings: numberOrNull(recipe.servings),
    prepTime: numberOrNull(recipe.prepTime),
    cookTime: numberOrNull(recipe.cookTime),
  } as Recipe
}

export type DrawerFormProps = {
  readonly id?: string
  readonly isOpen: boolean
  readonly onClose: () => void
}

export const DrawerForm: FC<DrawerFormProps> = ({ id, isOpen, onClose }) => {
  const { data: recipe, isError } = useGetRecipe(id)
  const createRecipe = useCreateRecipe()
  const updateRecipe = useUpdateRecipe()

  const initialValues = useMemo<Recipe>(
    () =>
      recipe
        ? {
            ...recipe,
            // The API doesn't promise an order
            steps: [...(recipe.steps ?? [])]
              .sort((a, b) => a.order - b.order)
              .map(
                ({ instruction }, order) => ({ instruction, order } as Step),
              ),
          }
        : blankRecipe,
    [recipe],
  )

  return (
    <Drawer
      label={id ? 'Edit recipe' : 'Add recipe'}
      isOpen={isOpen}
      onClose={onClose}
      full
      keepOpen
    >
      {id && !recipe ? (
        isError ? (
          <FormError>This recipe could not be loaded.</FormError>
        ) : (
          <Spinner size={48} />
        )
      ) : (
        <Formik<Recipe>
          initialValues={id ? initialValues : blankRecipe}
          enableReinitialize
          validationSchema={validationSchema}
          onSubmit={async (values, { setStatus }) => {
            setStatus(undefined)
            try {
              await (id
                ? updateRecipe.mutateAsync(cleaned(values))
                : createRecipe.mutateAsync(cleaned(values)))
              onClose()
            } catch {
              setStatus('The recipe could not be saved. Please try again.')
            }
          }}
        >
          {({ isSubmitting, status }) => (
            <Form>
              <ImageField name="image" />
              <TextField name="title" label="Title" required autoFocus />
              <TextareaField name="description" label="Description" />
              <CategoryField />
              <KeywordsField />
              <CookMethodsField />
              <TimeField name="prepTime" label="Prep Time" />
              <TimeField name="cookTime" label="Cook Time" />
              <TextField
                name="servings"
                label="Servings"
                type="number"
                min={1}
              />
              <IngredientsField />
              <StepsField />
              <FormError>{status}</FormError>
              <Button type="submit" fill isPending={isSubmitting}>
                {id ? 'Update' : 'Create'}
              </Button>
            </Form>
          )}
        </Formik>
      )}
    </Drawer>
  )
}
