import { readFile } from 'fs/promises'
import path from 'path'
import { CV_DIR } from '@/lib/data-dir'

// Descarga de CV: la ruta /api/admin/* ya exige sesión del panel (middleware)
const TYPES = { '.pdf': 'application/pdf', '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
export async function GET(_, { params }) {
  const { name } = await params
  const safe = path.basename(name)
  const type = TYPES[path.extname(safe).toLowerCase()]
  if (!type) return new Response('No encontrado', { status: 404 })
  try {
    const buf = await readFile(path.join(CV_DIR, safe))
    return new Response(buf, { headers: { 'Content-Type': type, 'Content-Disposition': `inline; filename="${safe}"`, 'Cache-Control': 'private, no-store' } })
  } catch { return new Response('No encontrado', { status: 404 }) }
}
