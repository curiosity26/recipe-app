import { FC } from 'react'
import styles from './Spinner.module.css'

export const Spinner: FC<{ readonly size?: number }> = ({ size = 24 }) => (
  <span
    role="status"
    aria-label="Loading"
    className={styles.spinner}
    style={{ width: size, height: size }}
  />
)
