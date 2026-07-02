// ── Image Upload API (Vercel Blob) ────────────────────────────────────
// POST /api/upload  — body: raw file bytes, header 'x-filename' set
// Requires BLOB_READ_WRITE_TOKEN env var (Vercel Blob store, set automatically
// when you connect a Blob store to this project in the Vercel dashboard).
//
// This route exists because the Blob write token must never be exposed to
// the browser — uploads are proxied through this server function instead.

import { put } from '@vercel/blob'

export const config = {
  api: {
    bodyParser: false,
  },
}

const MAX_BYTES = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'])

function extFromType(type: string): string {
  switch (type) {
    case 'image/png': return 'png'
    case 'image/jpeg': return 'jpg'
    case 'image/webp': return 'webp'
    case 'image/gif': return 'gif'
    case 'image/svg+xml': return 'svg'
    default: return 'bin'
  }
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  const contentType = req.headers.get('content-type') || ''
  if (!ALLOWED_TYPES.has(contentType)) {
    return new Response(JSON.stringify({ error: 'Unsupported file type' }), { status: 415 })
  }

  const contentLength = Number(req.headers.get('content-length') || '0')
  if (contentLength > MAX_BYTES) {
    return new Response(JSON.stringify({ error: 'File too large (max 5MB)' }), { status: 413 })
  }

  try {
    const buffer = await req.arrayBuffer()
    if (buffer.byteLength > MAX_BYTES) {
      return new Response(JSON.stringify({ error: 'File too large (max 5MB)' }), { status: 413 })
    }

    const filename = `synora/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extFromType(contentType)}`

    const blob = await put(filename, buffer, {
      access: 'public',
      contentType,
    })

    return new Response(JSON.stringify({ url: blob.url }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  } catch (err) {
    console.error('Upload failed:', err)
    return new Response(JSON.stringify({ error: 'Upload failed' }), { status: 500 })
  }
}
