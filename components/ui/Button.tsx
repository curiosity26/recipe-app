import { FC, ReactNode } from 'react'
import {
  Button as AriaButton,
  ButtonProps as AriaProps,
} from 'react-aria-components'
import { cx } from './cx'
import { Spinner } from './Spinner'
import styles from './Button.module.css'

type Look = {
  readonly kind?: 'primary' | 'secondary' | 'tertiary'
  readonly size?: 'default' | 'compact' | 'mini'
  readonly fill?: boolean
}

/** Also used to make links look like buttons. */
export const buttonClass = ({
  kind = 'primary',
  size = 'default',
  fill = false,
}: Look = {}) =>
  cx(
    styles.button,
    styles[kind],
    size !== 'default' && styles[size],
    fill && styles.fill,
  )

export type ButtonProps = Look &
  Omit<AriaProps, 'className' | 'children'> & { readonly children: ReactNode }

export const Button: FC<ButtonProps> = ({
  kind,
  size,
  fill,
  children,
  ...props
}) => (
  <AriaButton {...props} className={buttonClass({ kind, size, fill })}>
    {props.isPending ? <Spinner size={20} /> : children}
  </AriaButton>
)
