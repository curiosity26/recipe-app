/** Recipes store only the file name; files live under this folder in S3. */
export const imagePath = (key: string): string => `public/${key}`
