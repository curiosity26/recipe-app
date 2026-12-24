import * as Yup from 'yup'
import { CookMethod, CookTimeUnit, Recipe, Unit } from '../../api'

const text = (message: string) => Yup.string().trim().required(message)

const positive = () =>
  Yup.number().typeError('Enter a number').positive('Must be more than 0')

/** Hours can be fractional (1.25 hours); minutes can't. */
const time = (unit: 'prepTimeUnit' | 'cookTimeUnit') =>
  positive()
    .nullable()
    .test(
      'whole-minutes',
      'Minutes must be a whole number',
      (value, { parent }) =>
        value == null ||
        parent[unit] === CookTimeUnit.HOURS ||
        Number.isInteger(value),
    )

const timeUnit = (time: 'prepTime' | 'cookTime') =>
  Yup.string()
    .nullable()
    .oneOf([...Object.values(CookTimeUnit), null])
    .when(time, {
      is: (value: unknown) => value != null,
      then: (schema) => schema.required('Choose hours or minutes'),
    })

export const recipeSchema = Yup.object({
  title: text('Recipe title is required'),
  prepTime: time('prepTimeUnit'),
  prepTimeUnit: timeUnit('prepTime'),
  cookTime: time('cookTimeUnit'),
  cookTimeUnit: timeUnit('cookTime'),
  servings: positive().integer('Must be a whole number').nullable(),
  cookMethods: Yup.array()
    .of(Yup.string().oneOf(Object.values(CookMethod)))
    .nullable(),
  ingredients: Yup.array()
    .of(
      Yup.object({
        measurement: positive().required('Enter an amount'),
        unit: Yup.string()
          .nullable()
          .oneOf([...Object.values(Unit), null]),
        description: text('Enter an ingredient'),
      }),
    )
    .min(1, 'Add at least one ingredient'),
  steps: Yup.array()
    .of(Yup.object({ instruction: text('Describe this step') }))
    .min(1, 'Add at least one step'),
})

const blankToNull = <T>(value: T): T | null =>
  (value as unknown) === '' || value === undefined ? null : value

/** What gets saved: no stray spaces, no empty text, no unit without a time. */
export const cleanRecipe = (recipe: Recipe): Recipe => {
  const prepTime = blankToNull(recipe.prepTime)
  const cookTime = blankToNull(recipe.cookTime)

  return {
    ...recipe,
    title: recipe.title.trim(),
    description: blankToNull(recipe.description?.trim()),
    servings: blankToNull(recipe.servings),
    prepTime,
    prepTimeUnit: prepTime === null ? null : recipe.prepTimeUnit,
    cookTime,
    cookTimeUnit: cookTime === null ? null : recipe.cookTimeUnit,
    ingredients: recipe.ingredients.map((ingredient) => ({
      ...ingredient,
      description: ingredient.description.trim(),
    })),
    steps: recipe.steps.map((step, order) => ({
      ...step,
      order,
      instruction: step.instruction.trim(),
    })),
  }
}
