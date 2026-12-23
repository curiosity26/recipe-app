import { Amplify } from 'aws-amplify'
import { generateClient, GraphQLResult } from 'aws-amplify/api'
import awsExports from '../aws-exports'

Amplify.configure(awsExports)

const client = generateClient()

type AuthMode = 'apiKey' | 'userPool'

/** Rejects when the API returns errors, so callers only ever see data. */
export const request = async <T>(
  query: string,
  variables: Record<string, unknown>,
  authMode: AuthMode = 'apiKey',
): Promise<T> => {
  const { data } = (await client.graphql({
    query,
    variables: variables as never,
    authMode,
  })) as GraphQLResult<T>

  return data
}
