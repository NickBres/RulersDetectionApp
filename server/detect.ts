/**
 * Server-side proxy to the Roboflow letter-detection model, so the API key
 * never reaches the browser. Written against the Fetch API (Request/Response)
 * so the same handler runs in the Vite dev server and in serverless hosts.
 */

const ROBOFLOW_MODEL = 'hasmonean_coins_letter_detection'
const ROBOFLOW_VERSION = '15'
const CONFIDENCE = 35 // percent
const OVERLAP = 70 // percent (IoU threshold for NMS)
const MAX_BODY_BYTES = 8 * 1024 * 1024

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

export async function handleDetect(request: Request, apiKey: string | undefined): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' })
  if (!apiKey) {
    return json(501, { error: 'Live detection is not configured on this server (missing ROBOFLOW_API_KEY).' })
  }

  const length = Number(request.headers.get('content-length') ?? 0)
  if (length > MAX_BODY_BYTES) return json(413, { error: 'Image is too large.' })

  let image: unknown
  try {
    ;({ image } = (await request.json()) as { image?: unknown })
  } catch {
    return json(400, { error: 'Expected a JSON body.' })
  }
  if (typeof image !== 'string' || image.length === 0 || image.length > MAX_BODY_BYTES) {
    return json(400, { error: 'Expected { image: <base64> }.' })
  }

  const url = new URL(`https://detect.roboflow.com/${ROBOFLOW_MODEL}/${ROBOFLOW_VERSION}`)
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('confidence', String(CONFIDENCE))
  url.searchParams.set('overlap', String(OVERLAP))

  try {
    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: image,
      signal: AbortSignal.timeout(30_000),
    })
    if (!upstream.ok) {
      return json(502, { error: `Detection service returned ${upstream.status}.` })
    }
    const data = (await upstream.json()) as { image?: unknown; predictions?: unknown }
    return json(200, { image: data.image, predictions: data.predictions ?? [] })
  } catch {
    return json(504, { error: 'Detection service did not respond. Please try again.' })
  }
}
