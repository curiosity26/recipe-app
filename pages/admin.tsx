import { FC } from 'react'
import Head from 'next/head'
import { Tab, TabList, TabPanel, Tabs } from 'react-aria-components'
import { withAuthenticator } from '../components/Authenticator'
import { CategoriesTab } from '../components/Category/tab'
import { RecipeTab } from '../components/Recipe/tab'
import styles from '../components/Admin/Admin.module.css'

const AdminPage: FC = () => (
  <>
    <Head>
      <title>Gram&apos;s Recipes - Admin</title>
      <link rel="icon" href="/favicon.ico" />
    </Head>
    <main className={styles.main}>
      <Tabs orientation="vertical" className={styles.tabs}>
        <TabList aria-label="Admin sections" className={styles.tabList}>
          <Tab id="categories" className={styles.tab}>
            Categories
          </Tab>
          <Tab id="recipes" className={styles.tab}>
            Recipes
          </Tab>
        </TabList>
        <TabPanel id="categories" className={styles.panel}>
          <CategoriesTab />
        </TabPanel>
        <TabPanel id="recipes" className={styles.panel}>
          <RecipeTab />
        </TabPanel>
      </Tabs>
    </main>
  </>
)

export default withAuthenticator(AdminPage)
