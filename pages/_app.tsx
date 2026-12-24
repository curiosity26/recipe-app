import type { AppProps } from 'next/app'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import '@aws-amplify/ui-react/styles.css'
import '../styles/globals.css'
import '../api/client'
import { AuthContextProvider } from '../components/Authenticator'
import { Nav } from '../components/Nav'
import styles from '../styles/App.module.css'

const client = new QueryClient()

const RecipeApp = ({ Component, pageProps }: AppProps) => (
  <QueryClientProvider client={client}>
    <AuthContextProvider>
      <div className={styles.app}>
        <Nav />
        <Component {...pageProps} />
      </div>
    </AuthContextProvider>
    <ReactQueryDevtools />
  </QueryClientProvider>
)

export default RecipeApp
