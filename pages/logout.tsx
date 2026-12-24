import { FC, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../components/Authenticator'
import { Spinner } from '../components/ui/Spinner'
import styles from './recipe/Recipe.module.css'

const Logout: FC = () => {
  const router = useRouter()
  const { logout } = useAuth()

  useEffect(() => {
    logout().then(() => router.push('/'))
    // Runs once, when the page opens
  }, [])

  return (
    <div className={styles.loading}>
      <Spinner size={48} />
    </div>
  )
}

export default Logout
