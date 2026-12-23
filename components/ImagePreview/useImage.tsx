import { useQuery } from '@tanstack/react-query'
import { getUrl } from 'aws-amplify/storage'
import { imagePath } from '../../api/images'

export const useImage = (key?: string | null): string | null => {
  const { data } = useQuery({
    queryKey: ['image', key],
    queryFn: async () => {
      const { url } = await getUrl({ path: imagePath(key) })

      return url.toString()
    },
    enabled: !!key,
    // Signed links last 15 minutes
    staleTime: 10 * 60 * 1000,
  })

  return data ?? null
}
