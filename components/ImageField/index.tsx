import { FC, useState } from 'react'
import { uploadData } from 'aws-amplify/storage'
import { useField } from 'formik'
import {
  Button as AriaButton,
  DropZone,
  FileTrigger,
  Text,
} from 'react-aria-components'
import { imagePath } from '../../api/images'
import { useImage } from '../ImagePreview/useImage'
import { Button } from '../ui/Button'
import styles from './ImageField.module.css'

/** Shows the photo, or an upload area when there isn't one. */
export const ImageField: FC<{
  readonly name: string
  /** Saving mid-upload would lose the photo, so the form waits. */
  readonly onUploading: (uploading: boolean) => void
}> = ({ name, onUploading }) => {
  const [{ value }, , { setValue }] = useField<string | null>(name)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const url = useImage(value)

  const upload = async (file?: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }

    const key = `${crypto.randomUUID()}.${file.name.split('.').pop()}`
    setError(null)
    setProgress(0)
    onUploading(true)

    try {
      await uploadData({
        path: imagePath(key),
        data: file,
        options: {
          contentType: file.type,
          onProgress: ({ transferredBytes, totalBytes }) => {
            if (totalBytes) setProgress((transferredBytes / totalBytes) * 100)
          },
        },
      }).result
      await setValue(key)
    } catch {
      setError('The photo could not be uploaded. Please try again.')
    } finally {
      setProgress(null)
      onUploading(false)
    }
  }

  if (value) {
    return (
      <div
        className={styles.preview}
        style={url ? { backgroundImage: `url("${url}")` } : undefined}
      >
        <Button size="mini" onPress={() => setValue(null)}>
          Remove
        </Button>
      </div>
    )
  }

  return (
    <DropZone
      className={styles.drop}
      onDrop={async ({ items }) => {
        const item = items.find(({ kind }) => kind === 'file')
        if (item?.kind === 'file') await upload(await item.getFile())
      }}
    >
      {progress === null ? (
        <>
          <Text slot="label">Drop files here to upload...</Text>
          <FileTrigger
            acceptedFileTypes={['image/*']}
            onSelect={(files) => upload(files?.[0])}
          >
            <AriaButton className={styles.browse}>Browse files</AriaButton>
          </FileTrigger>
        </>
      ) : (
        <>
          <Text slot="label">Uploading...</Text>
          <progress className={styles.progress} max={100} value={progress} />
        </>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </DropZone>
  )
}
