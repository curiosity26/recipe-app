import { ComponentType } from 'react'
import { withAuthenticator as withAmplifyAuthenticator } from '@aws-amplify/ui-react'

/** Accounts are created by an admin, so the sign-up tab is always hidden. */
export const withAuthenticator = <P extends object>(
  Component: ComponentType<P>,
) =>
  withAmplifyAuthenticator(Component, {
    hideSignUp: true,
    variation: 'default',
  })
