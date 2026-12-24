import { FC, useId, useMemo, useState } from 'react'
import { Form, Formik, useField } from 'formik'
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
import { cleanRecipe, recipeSchema } from './validation'
import styles from './DrawerForm.module.css'

const blankRecipe = {
  ingredients: [{ measurement: 1, unit: Unit.CUP, description: '' }],
  steps: [{ order: 0, instruction: '' }],
  prepTimeUnit: CookTimeUnit.MINUTES,
  cookTimeUnit: CookTimeUnit.MINUTES,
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
  const [{ value }, { touched, error }, { setValue }] = useField<string>(
    `${name}Unit`,
  )

  return (
    <Field label={label} error={touched && error}>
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
          value={value}
          onChange={(next) => setValue(next)}
        />
      </div>
    </Field>
  )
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
  const [uploading, setUploading] = useState(false)

  const initialValues = useMemo<Recipe>(
    () =>
      recipe
        ? {
            ...recipe,
            // Older recipes may have no unit; their page shows minutes
            prepTimeUnit: recipe.prepTimeUnit ?? CookTimeUnit.MINUTES,
            cookTimeUnit: recipe.cookTimeUnit ?? CookTimeUnit.MINUTES,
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
          validationSchema={recipeSchema}
          onSubmit={async (values, { setStatus }) => {
            setStatus(undefined)
            try {
              await (id
                ? updateRecipe.mutateAsync(cleanRecipe(values))
                : createRecipe.mutateAsync(cleanRecipe(values)))
              onClose()
            } catch {
              setStatus('The recipe could not be saved. Please try again.')
            }
          }}
        >
          {({ isSubmitting, isValid, status, submitCount }) => (
            <Form>
              <ImageField name="image" onUploading={setUploading} />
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
              <FormError>
                {submitCount > 0 && !isValid
                  ? 'Not saved yet: please fix the fields marked in red.'
                  : status}
              </FormError>
              <Button
                type="submit"
                fill
                isPending={isSubmitting}
                isDisabled={uploading}
              >
                {uploading ? 'Uploading photo...' : id ? 'Update' : 'Create'}
              </Button>
            </Form>
          )}
        </Formik>
      )}
    </Drawer>
  )
}
