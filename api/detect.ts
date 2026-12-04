// Vercel serverless function: POST /api/detect
import { handleDetect } from '../server/detect.ts'

export function POST(request: Request) {
  return handleDetect(request, process.env.ROBOFLOW_API_KEY)
}
