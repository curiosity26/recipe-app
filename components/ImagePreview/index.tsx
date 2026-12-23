import { FC } from 'react'
import { AspectRatioBox, AspectRatioBoxBody } from 'baseui/aspect-ratio-box'
import { Button, SHAPE, SIZE } from 'baseui/button'
import { useStyletron } from 'baseui'
import { useImage } from './useImage'

export type ImagePreviewProps = {
  readonly fileKey: string
  readonly onRemove?: () => void
}

export const ImagePreview: FC<ImagePreviewProps> = ({
  fileKey: key,
  onRemove = () => {},
}) => {
  const [, theme] = useStyletron()
  const url = useImage(key)

  return (
    <AspectRatioBox aspectRatio={16 / 9}>
      <AspectRatioBoxBody
        overrides={{
          Block: {
            style: url
              ? {
                  backgroundImage: `url(${url})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center center',
                  backgroundRepeat: 'no-repeat',
                }
              : {},
          },
        }}
        padding={theme.sizing.scale600}
      >
        <Button shape={SHAPE.pill} onClick={() => onRemove()} size={SIZE.mini}>
          Remove
        </Button>
      </AspectRatioBoxBody>
    </AspectRatioBox>
  )
}
