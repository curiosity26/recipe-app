import { useState, FC } from 'react'
import { uploadData } from 'aws-amplify/storage'
import { FileUploaderBasic } from 'baseui/file-uploader-basic'
import { imagePath } from '../../api/images'

export type ImageUploaderProps = {
  readonly errorMessage?: string
  readonly onError?: (err: Error) => void
  readonly onComplete?: (key: string) => void
}

export const ImageUploader: FC<ImageUploaderProps> = ({
  errorMessage,
  onError = () => {},
  onComplete = () => {},
}) => {
  const [progress, setProgress] = useState(0)
  return (
    <FileUploaderBasic
      errorMessage={errorMessage}
      accept={['image/*']}
      onDrop={([file]) => {
        if (!file) return
        const ext = file.name.split('.').pop()
        const key = `${crypto.randomUUID()}.${ext}`

        uploadData({
          path: imagePath(key),
          data: file,
          options: {
            contentType: file.type,
            onProgress: ({ transferredBytes, totalBytes }) => {
              if (totalBytes) setProgress((transferredBytes / totalBytes) * 100)
            },
          },
        })
          .result.then(() => onComplete(key))
          .catch((e) => onError(e))
      }}
      progressAmount={progress}
    />
  )
}
