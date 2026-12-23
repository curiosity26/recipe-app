import { a, ClientSchema, defineData } from '@aws-amplify/backend'

const schema = a
  .schema({
    CookMethod: a.enum([
      'FRYING',
      'BAKING',
      'STEAMING',
      'ROASTING',
      'GRILLING',
      'SIMMERING',
      'BROILING',
      'POACHING',
      'BLANCHING',
      'BRAISING',
      'STEWING',
    ]),
    Unit: a.enum([
      'POUND',
      'GALLON',
      'QUART',
      'CUP',
      'OUNCE',
      'PINT',
      'FLUID_CUP',
      'FLUID_OUNCE',
      'TABLESPOON',
      'TEASPOON',
      'DASH',
      'PINCH',
    ]),
    CookTimeUnit: a.enum(['MINUTES', 'HOURS']),
    Ingredient: a.customType({
      measurement: a.float().required(),
      unit: a.ref('Unit'),
      description: a.string().required(),
    }),
    Step: a.customType({
      order: a.integer().required(),
      instruction: a.string().required(),
    }),
    Recipe: a.model({
      title: a.string().required(),
      description: a.string(),
      image: a.string(),
      cookTime: a.float(),
      cookTimeUnit: a.ref('CookTimeUnit'),
      cookMethods: a.ref('CookMethod').array(),
      prepTime: a.float(),
      prepTimeUnit: a.ref('CookTimeUnit'),
      recipeCategoryId: a.id(),
      category: a.belongsTo('Category', 'recipeCategoryId'),
      ingredients: a.ref('Ingredient').array().required(),
      steps: a.ref('Step').array().required(),
      keywords: a.string().array(),
      servings: a.integer(),
      // Lowercase title, description and keywords; see api/searchText.ts
      searchText: a.string(),
    }),
    Category: a.model({
      name: a.string().required(),
      recipes: a.hasMany('Recipe', 'recipeCategoryId'),
    }),
  })
  .authorization((allow) => [
    // Visitors read through the identity pool, so there is no key to expire
    allow.guest().to(['read']),
    allow.authenticated().to(['read']),
    allow.group('Admin'),
  ])

export type Schema = ClientSchema<typeof schema>

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: 'userPool' },
})
