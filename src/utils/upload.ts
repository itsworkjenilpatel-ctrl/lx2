// ── Image Upload Helper ────────────────────────────────────────────────
// Uploads a file to /api/upload (Vercel Blob) and returns a hosted URL.
// Falls back to a rejected promise with a friendly error if the upload
// fails or the file is too large — callers should surface `.message` to
// the user rather than silently falling back to base64 (base64 in
// localStorage is capped hard below to avoid quota errors).

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5MB — keep in sync with api/upload.ts
const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'])

export class UploadError extends Error {}

export async function uploadImage(file: File): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new UploadError('Please choose a PNG, JPEG, WebP, GIF, or SVG image.')
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadError('Image is too large — max 5MB.')
  }

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'content-type': file.type },
    body: file,
  })

  if (!res.ok) {
    let message = 'Upload failed. Please try again.'
    try {
      const body = await res.json()
      if (body?.error) message = body.error
    } catch {
      // ignore parse failure, use default message
    }
    throw new UploadError(message)
  }

  const data = await res.json()
  if (!data?.url) {
    throw new UploadError('Upload failed. Please try again.')
  }
  return data.url as string
}
