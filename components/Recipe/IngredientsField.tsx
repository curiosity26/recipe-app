import { FC, Fragment } from 'react'
import { useField } from 'formik'
import { Ingredient, Unit } from '../../api'
import { Button } from '../ui/Button'
import { TextField } from '../ui/Field'
import { Close, Plus } from '../ui/icons'
import { Select } from '../ui/Select'
import { unitLabels } from './unitLabels'
import styles from './DrawerForm.module.css'

const units = Object.entries(unitLabels).map(([id, label]) => ({ id, label }))

export const IngredientsField: FC = () => {
  const [{ value }, , { setValue }] = useField<Ingredient[]>('ingredients')
  const ingredients = value ?? []

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Ingredients</h2>
      <div className={styles.ingredients}>
        {ingredients.map(({ unit }, index) => (
          <Fragment key={index}>
            <TextField
              name={`ingredients[${index}].measurement`}
              aria-label={`Ingredient ${index + 1} amount`}
              type="number"
              min={0.125}
              step="any"
              required
              compact
            />
            <Select
              aria-label={`Ingredient ${index + 1} unit`}
              options={units}
              value={unit}
              clearable
              compact
              onChange={(next) =>
                setValue(
                  ingredients.map((item, i) =>
                    i === index ? { ...item, unit: next as Unit | null } : item,
                  ),
                )
              }
            />
            <TextField
              name={`ingredients[${index}].description`}
              aria-label={`Ingredient ${index + 1}`}
              required
              compact
            />
            {ingredients.length > 1 ? (
              <Button
                kind="tertiary"
                size="compact"
                aria-label={`Remove ingredient ${index + 1}`}
                onPress={() =>
                  setValue(ingredients.filter((_, i) => i !== index))
                }
              >
                <Close />
              </Button>
            ) : (
              <span />
            )}
          </Fragment>
        ))}
      </div>
      <Button
        kind="secondary"
        fill
        onPress={() =>
          setValue([
            ...ingredients,
            { measurement: 1, unit: Unit.CUP, description: '' } as Ingredient,
          ])
        }
      >
        <Plus /> Add Ingredient
      </Button>
    </section>
  )
}
