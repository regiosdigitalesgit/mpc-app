import { readFile } from 'fs/promises'
import path from 'path'

const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif', '.pdf': 'application/pdf' }

// Sirve las imágenes subidas desde el panel (data/uploads)
export async function GET(_, { params }) {
  const { name } = await params
  const safe = path.basename(name)
  const type = TYPES[path.extname(safe).toLowerCase()]
  if (!type) return new Response('No encontrado', { status: 404 })
  try {
    const buf = await readFile(path.join(process.cwd(), 'data', 'uploads', safe))
    return new Response(buf, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' } })
  } catch {
    return new Response('No encontrado', { status: 404 })
  }
}
