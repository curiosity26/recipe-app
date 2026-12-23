import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { AuthUser, getCurrentUser, signOut } from 'aws-amplify/auth'
import { Hub } from 'aws-amplify/utils'
import '../../api/client'

type AuthContextApi = {
  readonly user?: AuthUser
  readonly logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextApi>({
  logout: () => Promise.resolve(),
})

export const useAuth = (): AuthContextApi => useContext(AuthContext)

export type AuthContextProviderProps = {
  readonly children: ReactNode
}

export const AuthContextProvider: FC<AuthContextProviderProps> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | undefined>()
  const logout = useCallback(() => signOut(), [])

  useEffect(() => {
    // Rejects when nobody is signed in, which is normal for visitors
    getCurrentUser().then(setUser, () => setUser(undefined))

    return Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signedIn') setUser(payload.data)
      if (payload.event === 'signedOut') setUser(undefined)
    })
  }, [])

  return (
    <AuthContext.Provider value={{ user, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
