import { FC, PointerEvent, useEffect, useRef, useState } from 'react'
import { useField } from 'formik'
import { Step } from '../../api'
import { Button } from '../ui/Button'
import { cx } from '../ui/cx'
import { TextareaField } from '../ui/Field'
import { Close, Grip, Plus } from '../ui/icons'
import styles from './DrawerForm.module.css'

const inOrder = (steps: Step[]): Step[] =>
  steps.map((step, order) => ({ ...step, order }))

type Drag = { readonly from: number; readonly to: number }

/** Steps can be dragged by the handle, or moved with the up and down keys. */
export const StepsField: FC = () => {
  const [{ value }, , { setValue }] = useField<Step[]>('steps')
  const steps = value ?? []
  const list = useRef<HTMLOListElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [message, setMessage] = useState('')

  // Stable identity for each row, so focus follows a moved step
  const nextId = useRef(0)
  const ids = useRef<number[]>([])
  while (ids.current.length < steps.length) ids.current.push(nextId.current++)

  const focusRow = useRef<number | null>(null)
  useEffect(() => {
    if (focusRow.current === null) return
    list.current?.children[focusRow.current]?.querySelector('button')?.focus()
    focusRow.current = null
  })

  const move = (from: number, to: number) => {
    if (to < 0 || to >= steps.length || to === from) return

    const order = steps.map((_, index) => index).filter((i) => i !== from)
    order.splice(to, 0, from)
    ids.current = order.map((index) => ids.current[index])
    focusRow.current = to
    setMessage(`Step moved to position ${to + 1} of ${steps.length}`)
    setValue(inOrder(order.map((index) => steps[index])))
  }

  const remove = (index: number) => {
    ids.current = ids.current.filter((_, i) => i !== index)
    setValue(inOrder(steps.filter((_, i) => i !== index)))
  }

  /** The position the dragged step would take if dropped at this height. */
  const positionAt = (from: number, y: number) =>
    [...(list.current?.children ?? [])].filter((row, index) => {
      const { top, height } = row.getBoundingClientRect()
      return index !== from && top + height / 2 < y
    }).length

  const onPointerMove = (event: PointerEvent) => {
    if (!drag) return
    const to = positionAt(drag.from, event.clientY)
    if (to !== drag.to) setDrag({ ...drag, to })
  }

  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>Steps</h2>
      <ol className={styles.steps} ref={list}>
        {steps.map((_, index) => (
          <li
            key={ids.current[index]}
            className={cx(
              styles.step,
              drag?.from === index && styles.dragging,
              drag && index === drag.to && drag.to < drag.from && styles.above,
              drag && index === drag.to && drag.to > drag.from && styles.below,
            )}
          >
            <button
              type="button"
              className={styles.handle}
              aria-label={`Move step ${index + 1}`}
              title="Drag, or press the up and down keys"
              onPointerDown={(event) => {
                if (event.button !== 0) return
                event.currentTarget.setPointerCapture(event.pointerId)
                setDrag({ from: index, to: index })
              }}
              onPointerMove={onPointerMove}
              onPointerUp={() => {
                if (drag) move(drag.from, drag.to)
                setDrag(null)
              }}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
                event.preventDefault()
                move(index, index + (event.key === 'ArrowUp' ? -1 : 1))
              }}
            >
              <Grip />
            </button>
            <TextareaField
              name={`steps[${index}].instruction`}
              aria-label={`Step ${index + 1}`}
            />
            {steps.length > 1 ? (
              <button
                type="button"
                aria-label={`Remove step ${index + 1}`}
                className={styles.remove}
                onClick={() => remove(index)}
              >
                <Close />
              </button>
            ) : (
              <span />
            )}
          </li>
        ))}
      </ol>
      <p role="status" className={styles.announce}>
        {message}
      </p>
      <Button
        kind="secondary"
        fill
        onPress={() =>
          setValue(inOrder([...steps, { instruction: '' } as Step]))
        }
      >
        <Plus /> Add Step
      </Button>
    </section>
  )
}
