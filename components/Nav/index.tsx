import { FC, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import {
  Button,
  Dialog,
  Menu,
  MenuItem,
  MenuTrigger,
  Modal,
  ModalOverlay,
  Popover,
} from 'react-aria-components'
import { useListCategories } from '../../api/queries'
import { useAuth } from '../Authenticator'
import { cx } from '../ui/cx'
import { ChevronDown, Close, Menu as MenuIcon } from '../ui/icons'
import styles from './Nav.module.css'

export const Nav: FC = () => {
  const router = useRouter()
  const { user } = useAuth()
  const { data } = useListCategories({ limit: 100 })
  const [showCategories, setShowCategories] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Close the menus after navigating
  useEffect(() => {
    setShowCategories(false)
    setMenuOpen(false)
  }, [router.asPath])

  const username =
    user?.signInDetails?.loginId ?? (user ? 'Admin' : 'Anonymous')
  const account = user
    ? { label: 'Logout', href: '/logout' }
    : { label: 'Login', href: '/admin' }
  const links = [
    { label: 'Home', href: '/' },
    { label: 'Recipes', href: '/recipes' },
  ]
  const categories = (data?.pages ?? []).flatMap((page) =>
    (page?.items ?? []).map(({ id, name }) => ({
      label: name,
      href: `/categories/${id}`,
    })),
  )

  const barLink = ({ label, href }: { label: string; href: string }) => (
    <Link key={href} href={href} className={styles.link}>
      {label}
    </Link>
  )
  const panelLink = (
    { label, href }: { label: string; href: string },
    child = false,
  ) => (
    <Link
      key={href}
      href={href}
      onClick={() => setMenuOpen(false)}
      className={cx(styles.panelItem, child && styles.panelChild)}
    >
      {label}
    </Link>
  )
  const admin = { label: 'Administer', href: '/admin' }
  const CategoriesIcon = showCategories ? Close : ChevronDown

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Button
          className={styles.menuButton}
          aria-label="Open menu"
          onPress={() => setMenuOpen(true)}
        >
          <MenuIcon width={24} height={24} strokeWidth={2} />
        </Button>
        <Link href="/" className={styles.brand}>
          Gram&apos;s Recipes
        </Link>
        <nav className={styles.links}>
          {links.map(barLink)}
          <button
            type="button"
            aria-expanded={showCategories}
            onClick={() => setShowCategories((shown) => !shown)}
            className={cx(styles.link, showCategories && styles.active)}
          >
            Categories
          </button>
          {user && barLink(admin)}
        </nav>
        <MenuTrigger>
          <Button className={styles.userButton} aria-label="Account">
            <span className={styles.avatar}>{username[0]}</span>
            <ChevronDown />
          </Button>
          <Popover placement="bottom end">
            <Menu
              className={styles.userMenu}
              onAction={() => router.push(account.href)}
            >
              <MenuItem className={styles.userItem}>{account.label}</MenuItem>
            </Menu>
          </Popover>
        </MenuTrigger>
      </div>

      {showCategories && (
        <nav className={styles.subnav} aria-label="Categories">
          {categories.map(barLink)}
        </nav>
      )}

      <ModalOverlay
        className={styles.overlay}
        isOpen={menuOpen}
        onOpenChange={setMenuOpen}
        isDismissable
      >
        <Modal className={styles.panel}>
          <Dialog className={styles.dialog} aria-label="Menu">
            <div className={styles.panelUser}>
              <span className={styles.avatar}>{username[0]}</span>
              {username}
            </div>
            {links.map((link) => panelLink(link))}
            <button
              type="button"
              className={styles.panelItem}
              aria-expanded={showCategories}
              onClick={() => setShowCategories((shown) => !shown)}
            >
              <CategoriesIcon width={24} height={24} />
              Categories
            </button>
            {showCategories && categories.map((link) => panelLink(link, true))}
            {user && panelLink(admin)}
            {panelLink(account)}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </header>
  )
}
