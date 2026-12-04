import type { DetectionResult } from './types'

/** Longest edge sent to the detector. Phone photos are downscaled to keep uploads fast. */
const MAX_EDGE = 1280

export class DetectError extends Error {
  readonly notConfigured: boolean
  constructor(message: string, notConfigured = false) {
    super(message)
    this.notConfigured = notConfigured
  }
}

/** Downscale and re-encode an image as base64 JPEG (EXIF orientation applied). */
async function encodeForUpload(file: Blob) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff' // flatten transparent PNGs
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const base64 = canvas.toDataURL('image/jpeg', 0.9).split(',')[1]
  return { base64, width, height }
}

/** Send an image to the server-side detection proxy. Coordinates are in the uploaded image's pixel space. */
export async function detectLetters(file: Blob, signal?: AbortSignal): Promise<DetectionResult> {
  const { base64, width, height } = await encodeForUpload(file)
  const res = await fetch('/api/detect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64 }),
    signal,
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new DetectError(body.error ?? `Detection failed (${res.status})`, res.status === 501)
  }
  return { image: body.image ?? { width, height }, predictions: body.predictions ?? [] }
}
