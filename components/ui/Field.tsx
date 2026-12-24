import {
  FC,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
  useId,
} from 'react'
import { useField } from 'formik'
import { cx } from './cx'
import styles from './Field.module.css'

type Look = { readonly compact?: boolean; readonly invalid?: boolean }

export const inputClass = ({ compact, invalid }: Look = {}) =>
  cx(styles.input, compact && styles.compact, invalid && styles.invalid)

export type FieldProps = {
  readonly label?: string
  readonly labelId?: string
  readonly htmlFor?: string
  readonly error?: ReactNode
  readonly children: ReactNode
}

/** Label above a control, error message below it. */
export const Field: FC<FieldProps> = ({
  label,
  labelId,
  htmlFor,
  error,
  children,
}) => (
  <div className={label ? styles.field : undefined}>
    {label && (
      <label id={labelId} htmlFor={htmlFor} className={styles.label}>
        {label}
      </label>
    )}
    {children}
    {error && <p className={styles.error}>{error}</p>}
  </div>
)

type Common = {
  readonly name: string
  readonly label?: string
  readonly compact?: boolean
}

export const TextField: FC<Common & InputHTMLAttributes<HTMLInputElement>> = ({
  name,
  label,
  compact,
  ...props
}) => {
  const id = useId()
  const [field, { touched, error }] = useField(name)
  const message = touched && error

  return (
    <Field label={label} htmlFor={id} error={message}>
      <input
        {...props}
        {...field}
        id={id}
        value={field.value ?? ''}
        aria-invalid={!!message}
        className={inputClass({ compact, invalid: !!message })}
      />
    </Field>
  )
}

export const TextareaField: FC<
  Common & TextareaHTMLAttributes<HTMLTextAreaElement>
> = ({ name, label, compact, ...props }) => {
  const id = useId()
  const [field, { touched, error }] = useField(name)
  const message = touched && error

  return (
    <Field label={label} htmlFor={id} error={message}>
      <textarea
        {...props}
        {...field}
        id={id}
        value={field.value ?? ''}
        aria-invalid={!!message}
        className={inputClass({ compact, invalid: !!message })}
      />
    </Field>
  )
}

export const FormError: FC<{ readonly children?: ReactNode }> = ({
  children,
}) =>
  children ? (
    <p role="alert" className={cx(styles.error, styles.formError)}>
      {children}
    </p>
  ) : null
