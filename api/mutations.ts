import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Category,
  CreateCategoryMutation,
  CreateRecipeMutation,
  DeleteCategoryMutation,
  DeleteRecipeInput,
  DeleteRecipeMutation,
  Recipe,
  UpdateCategoryMutation,
  UpdateRecipeMutation,
} from './models'
import {
  createCategory,
  createRecipe,
  deleteCategory,
  deleteRecipe,
  updateCategory,
  updateRecipe,
} from '../graphql/mutations'
import { request } from './client'
import { buildSearchText } from './searchText'

export const useCreateCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (category: Omit<Category, '__typename'>) => {
      const { createCategory: createCategoryResult } =
        await request<CreateCategoryMutation>(
          createCategory,
          {
            input: category,
          },
          'userPool',
        )

      return createCategoryResult
    },
    onSuccess: async ({ id }) => {
      await queryClient.invalidateQueries({ queryKey: ['listCategories'] })
      await queryClient.invalidateQueries({ queryKey: ['getCategory', id] })
    },
  })
}

export const useUpdateCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, name }: Pick<Category, 'id' | 'name'>) => {
      const { updateCategory: updateCategoryResult } =
        await request<UpdateCategoryMutation>(
          updateCategory,
          {
            input: { id, name },
          },
          'userPool',
        )

      return updateCategoryResult
    },
    onSuccess: async ({ id }) => {
      await queryClient.invalidateQueries({ queryKey: ['listCategories'] })
      await queryClient.invalidateQueries({ queryKey: ['getCategory', id] })
    },
  })
}

export const useDeleteCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id }: Pick<Category, 'id'>) => {
      const { deleteCategory: deleteCategoryResult } =
        await request<DeleteCategoryMutation>(
          deleteCategory,
          {
            input: { id },
          },
          'userPool',
        )

      return deleteCategoryResult
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['listCategories'] }),
  })
}

export const useCreateRecipe = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      category,
      ...recipe
    }: Omit<Recipe, '__typename' | 'id' | 'createdAt' | 'updatedAt'>) => {
      const { createRecipe: createRecipeResult } =
        await request<CreateRecipeMutation>(
          createRecipe,
          {
            input: {
              ...recipe,
              recipeCategoryId: category?.id,
              searchText: buildSearchText(recipe),
            },
          },
          'userPool',
        )

      return createRecipeResult
    },
    onSuccess: async ({ id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['listRecipes'] }),
        queryClient.invalidateQueries({ queryKey: ['searchRecipes'] }),
        queryClient.invalidateQueries({ queryKey: ['getRecipe', id] }),
      ])
    },
  })
}

export const useUpdateRecipe = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ category, ...recipe }: Omit<Recipe, '__typename'>) => {
      const input = {
        ...recipe,
        recipeCategoryId: category?.id,
        searchText: buildSearchText(recipe),
      }
      delete input.createdAt
      delete input.updatedAt

      const { updateRecipe: updateRecipeResult } =
        await request<UpdateRecipeMutation>(
          updateRecipe,
          {
            input,
          },
          'userPool',
        )

      return updateRecipeResult
    },
    onSuccess: async ({ id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['listRecipes'] }),
        queryClient.invalidateQueries({ queryKey: ['searchRecipes'] }),
        queryClient.invalidateQueries({ queryKey: ['getRecipe', id] }),
      ])
    },
  })
}

export const useDeleteRecipe = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id }: Pick<Recipe, 'id'>) => {
      const input: DeleteRecipeInput = {
        id,
      }

      const { deleteRecipe: deleteRecipeResult } =
        await request<DeleteRecipeMutation>(
          deleteRecipe,
          {
            input,
          },
          'userPool',
        )

      return deleteRecipeResult
    },
    onSuccess: async ({ id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['listRecipes'] }),
        queryClient.invalidateQueries({ queryKey: ['searchRecipes'] }),
        queryClient.invalidateQueries({ queryKey: ['getRecipe', id] }),
      ])
    },
  })
}
