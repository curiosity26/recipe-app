import { FC, ReactNode } from 'react'
import {
  Button as AriaButton,
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from 'react-aria-components'
import { Button } from './Button'
import { cx } from './cx'
import { Close } from './icons'
import styles from './Dialog.module.css'

const CloseButton: FC<{ readonly onClose: () => void }> = ({ onClose }) => (
  <AriaButton aria-label="Close" className={styles.close} onPress={onClose}>
    <Close />
  </AriaButton>
)

export type DrawerProps = {
  readonly label: string
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly full?: boolean
  /** Ignore Escape and outside clicks, so a form isn't lost by accident. */
  readonly keepOpen?: boolean
  readonly children: ReactNode
}

export const Drawer: FC<DrawerProps> = ({
  label,
  isOpen,
  onClose,
  full = false,
  keepOpen = false,
  children,
}) => (
  <ModalOverlay
    className={styles.overlay}
    isOpen={isOpen}
    onOpenChange={(open) => !open && onClose()}
    isDismissable={!keepOpen}
    isKeyboardDismissDisabled={keepOpen}
  >
    <Modal className={cx(styles.drawer, full && styles.full)}>
      <Dialog className={styles.drawerBody} aria-label={label}>
        <CloseButton onClose={onClose} />
        {children}
      </Dialog>
    </Modal>
  </ModalOverlay>
)

export type ConfirmDeleteProps = {
  /** The dialog is open while there is a name. */
  readonly name?: string | null
  readonly isPending: boolean
  readonly isError: boolean
  readonly onCancel: () => void
  readonly onConfirm: () => void
}

export const ConfirmDelete: FC<ConfirmDeleteProps> = ({
  name,
  isPending,
  isError,
  onCancel,
  onConfirm,
}) => (
  <ModalOverlay
    className={cx(styles.overlay, styles.center)}
    isOpen={!!name}
    onOpenChange={(open) => !open && onCancel()}
    isDismissable
  >
    <Modal className={styles.modal}>
      <Dialog role="alertdialog" className={styles.modalBody}>
        <CloseButton onClose={onCancel} />
        <Heading slot="title" className={styles.title}>
          Confirm Delete
        </Heading>
        <p className={styles.text}>
          {isError
            ? `"${name}" could not be deleted. Please try again.`
            : `Are you sure you want to delete "${name}"?`}
        </p>
        <div className={styles.actions}>
          <Button kind="tertiary" onPress={onCancel}>
            Cancel
          </Button>
          <Button autoFocus isPending={isPending} onPress={onConfirm}>
            Delete
          </Button>
        </div>
      </Dialog>
    </Modal>
  </ModalOverlay>
)
