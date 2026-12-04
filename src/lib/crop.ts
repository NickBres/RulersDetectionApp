import type { Area } from 'react-easy-crop'

/**
 * Cut `area` (in pixels of the image rotated by `rotation` degrees, as react-easy-crop
 * reports it) out of `file` and return it as a JPEG file. EXIF orientation is applied first.
 */
export async function cropImage(file: Blob, area: Area, rotation: number, name: string): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const rad = (rotation * Math.PI) / 180
  const sin = Math.abs(Math.sin(rad))
  const cos = Math.abs(Math.cos(rad))
  const boundW = bitmap.width * cos + bitmap.height * sin
  const boundH = bitmap.width * sin + bitmap.height * cos

  // Draw the whole rotated image, then copy out the crop area.
  const rotated = document.createElement('canvas')
  rotated.width = Math.round(boundW)
  rotated.height = Math.round(boundH)
  const rctx = rotated.getContext('2d')!
  rctx.translate(boundW / 2, boundH / 2)
  rctx.rotate(rad)
  rctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2)
  bitmap.close()

  const out = document.createElement('canvas')
  out.width = Math.max(1, Math.round(area.width))
  out.height = Math.max(1, Math.round(area.height))
  const ctx = out.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, out.width, out.height)
  ctx.drawImage(rotated, -Math.round(area.x), -Math.round(area.y))

  const blob = await new Promise<Blob>((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not crop this image.'))), 'image/jpeg', 0.92),
  )
  return new File([blob], name.replace(/\.[^.]+$/, '') + '-cropped.jpg', { type: 'image/jpeg' })
}
