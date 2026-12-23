import { defineBackend } from '@aws-amplify/backend'
import { auth } from './auth/resource'
import { data } from './data/resource'
import { storage } from './storage/resource'

const backend = defineBackend({ auth, data, storage })

// Admins are added by hand; nobody can sign themselves up
backend.auth.resources.cfnResources.cfnUserPool.adminCreateUserConfig = {
  allowAdminCreateUserOnly: true,
}

// Protect real data, but let personal sandboxes be deleted cleanly
if (process.env.AWS_BRANCH) {
  const tables = backend.data.resources.cfnResources.amplifyDynamoDbTables
  for (const table of Object.values(tables)) {
    table.pointInTimeRecoveryEnabled = true
    table.deletionProtectionEnabled = true
  }
}
