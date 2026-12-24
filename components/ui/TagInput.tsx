import { FC, useState } from 'react'
import { Button, Tag, TagGroup, TagList } from 'react-aria-components'
import { cx } from './cx'
import { inputClass } from './Field'
import { Close } from './icons'
import styles from './TagInput.module.css'

export type TagInputProps = {
  readonly id?: string
  readonly label: string
  readonly value: ReadonlyArray<string>
  readonly onChange: (value: string[]) => void
}

/** Enter, comma, or leaving the box adds what was typed. */
export const TagInput: FC<TagInputProps> = ({ id, label, value, onChange }) => {
  const [text, setText] = useState('')

  const add = () => {
    const tag = text.trim()
    if (tag && !value.includes(tag)) onChange([...value, tag])
    setText('')
  }

  return (
    <div className={cx(inputClass(), styles.box)}>
      {value.length > 0 && (
        <TagGroup
          aria-label={label}
          className={styles.tags}
          onRemove={(keys) => onChange(value.filter((tag) => !keys.has(tag)))}
        >
          <TagList className={styles.list}>
            {[...new Set(value)].map((tag) => (
              <Tag key={tag} id={tag} textValue={tag} className={styles.tag}>
                {tag}
                <Button slot="remove" className={styles.remove}>
                  <Close />
                </Button>
              </Tag>
            ))}
          </TagList>
        </TagGroup>
      )}
      <input
        id={id}
        className={styles.text}
        value={text}
        placeholder={value.length ? undefined : 'Type a tag and press Enter'}
        onChange={(e) => setText(e.target.value)}
        onBlur={add}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            add()
          }
          if (e.key === 'Backspace' && !text) onChange(value.slice(0, -1))
        }}
      />
    </div>
  )
}
