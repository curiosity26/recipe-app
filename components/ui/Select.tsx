import { FC } from 'react'
import {
  Button,
  Key,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
} from 'react-aria-components'
import { cx } from './cx'
import { inputClass } from './Field'
import { ChevronDown, Close } from './icons'
import styles from './Select.module.css'

export type SelectOption = { readonly id: string; readonly label: string }

type Common = {
  readonly 'aria-label'?: string
  readonly 'aria-labelledby'?: string
  readonly options: ReadonlyArray<SelectOption>
  readonly placeholder?: string
  readonly compact?: boolean
}

const Body: FC<
  Omit<Common, 'aria-label' | 'aria-labelledby'> & { readonly chips?: boolean }
> = ({ options, compact, chips = false }) => (
  <>
    <Button className={cx(inputClass({ compact }), styles.trigger)}>
      <SelectValue<SelectOption> className={styles.value}>
        {({ selectedItems, defaultChildren }) =>
          chips && selectedItems.length
            ? selectedItems.map((item) => (
                <span key={item?.id} className={styles.chip}>
                  {item?.label}
                </span>
              ))
            : defaultChildren
        }
      </SelectValue>
      <ChevronDown />
    </Button>
    <Popover className={styles.popover}>
      <ListBox className={styles.list} items={options}>
        {({ id, label }) => (
          <ListBoxItem id={id} textValue={label} className={styles.option}>
            {label}
          </ListBoxItem>
        )}
      </ListBox>
    </Popover>
  </>
)

export type SelectProps = Common & {
  readonly value?: string | null
  readonly onChange: (value: string | null) => void
  readonly clearable?: boolean
}

export const Select: FC<SelectProps> = ({
  value,
  onChange,
  clearable = false,
  options,
  compact,
  placeholder = 'Select...',
  ...aria
}) => (
  <div className={cx(styles.wrap, clearable && value && styles.clearable)}>
    <AriaSelect
      {...aria}
      placeholder={placeholder}
      value={value ?? null}
      onChange={(key: Key | null) => onChange(key === null ? null : `${key}`)}
    >
      <Body options={options} compact={compact} />
    </AriaSelect>
    {clearable && value && (
      <button
        type="button"
        aria-label="Clear"
        className={styles.clear}
        onClick={() => onChange(null)}
      >
        <Close />
      </button>
    )}
  </div>
)

export type MultiSelectProps = Common & {
  readonly value: ReadonlyArray<string>
  readonly onChange: (value: string[]) => void
}

export const MultiSelect: FC<MultiSelectProps> = ({
  value,
  onChange,
  options,
  compact,
  placeholder = 'Select...',
  ...aria
}) => (
  <div className={styles.wrap}>
    <AriaSelect
      {...aria}
      selectionMode="multiple"
      placeholder={placeholder}
      value={[...value]}
      onChange={(keys: Key[]) => onChange(keys.map(String))}
    >
      <Body options={options} compact={compact} chips />
    </AriaSelect>
  </div>
)
