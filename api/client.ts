import { Amplify } from 'aws-amplify'
import { generateClient, GraphQLResult } from 'aws-amplify/api'
import { fetchAuthSession } from 'aws-amplify/auth'
import outputs from '../amplify_outputs.json'

Amplify.configure(outputs)

const client = generateClient()

/**
 * Visitors use the identity pool's guest access; signed-in users use their
 * login. Rejects when the API returns errors, so callers only ever see data.
 */
export const request = async <T>(
  query: string,
  variables: Record<string, unknown>,
): Promise<T> => {
  const { tokens } = await fetchAuthSession()
  const { data } = (await client.graphql({
    query,
    variables: variables as never,
    authMode: tokens ? 'userPool' : 'identityPool',
  })) as GraphQLResult<T>

  return data
}
