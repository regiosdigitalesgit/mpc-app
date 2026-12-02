import { readFile } from 'fs/promises'
import fs from 'fs'
import path from 'path'
import { dataPaths } from '@/lib/data-dir'

const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif', '.pdf': 'application/pdf' }

// Sirve las imágenes subidas desde el panel (DATA_DIR/uploads; si no está, la copia inicial del repositorio)
export async function GET(_, { params }) {
  const { name } = await params
  const safe = path.basename(name)
  const type = TYPES[path.extname(safe).toLowerCase()]
  if (!type) return new Response('No encontrado', { status: 404 })
  try {
    const file = dataPaths('uploads', safe).find(f => fs.existsSync(f))
    if (!file) return new Response('No encontrado', { status: 404 })
    const buf = await readFile(file)
    return new Response(buf, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' } })
  } catch {
    return new Response('No encontrado', { status: 404 })
  }
}
