import { useMutation, useQueryClient } from '@tanstack/react-query'
import { remove } from 'aws-amplify/storage'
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
import { imagePath } from './images'
import { buildSearchText } from './searchText'

export const useCreateCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (category: Omit<Category, '__typename'>) => {
      const { createCategory: createCategoryResult } =
        await request<CreateCategoryMutation>(createCategory, {
          input: category,
        })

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
        await request<UpdateCategoryMutation>(updateCategory, {
          input: { id, name },
        })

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
        await request<DeleteCategoryMutation>(deleteCategory, {
          input: { id },
        })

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
        await request<CreateRecipeMutation>(createRecipe, {
          input: {
            ...recipe,
            recipeCategoryId: category?.id,
            searchText: buildSearchText(recipe),
          },
        })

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
        await request<UpdateRecipeMutation>(updateRecipe, {
          input,
        })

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
        await request<DeleteRecipeMutation>(deleteRecipe, {
          input,
        })

      if (deleteRecipeResult?.image) {
        // The recipe is already gone, so a leftover file isn't worth an error
        await remove({ path: imagePath(deleteRecipeResult.image) }).catch(
          console.error,
        )
      }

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
