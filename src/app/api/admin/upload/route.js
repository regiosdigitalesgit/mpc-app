import fs from 'fs'
import { NextResponse } from 'next/server'
import { writeFile, mkdir, unlink } from 'fs/promises'
import path from 'path'
import { Media } from '@/lib/data'
import { guard } from '@/lib/session'
import { DATA_DIR, SEED_DIR, UPLOADS_DIR } from '@/lib/data-dir'

const ALLOWED = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.pdf']
const MAX_BYTES = 8 * 1024 * 1024
const MAX_PDF = 25 * 1024 * 1024

export async function GET(req) {
  const deny = await guard(req); if (deny) return deny
  return NextResponse.json(Media.all())
}

export async function POST(req) {
  const deny = await guard(req); if (deny) return deny
  const formData = await req.formData()
  const file = formData.get('file')
  const slotKey = String(formData.get('slotKey') || '').replace(/[^a-z0-9-]/gi, '')
  const alt = formData.get('alt') || ''
  const label = formData.get('label') || ''

  if (!file || !slotKey) {
    return NextResponse.json({ error: 'Archivo y slotKey requeridos' }, { status: 400 })
  }
  const ext = path.extname(file.name).toLowerCase() || '.jpg'
  if (!ALLOWED.includes(ext)) {
    return NextResponse.json({ error: 'Formato no permitido. Usa JPG, PNG, WebP, GIF, AVIF o PDF.' }, { status: 400 })
  }
  const isPdf = ext === '.pdf'
  if (file.size > (isPdf ? MAX_PDF : MAX_BYTES)) {
    return NextResponse.json({ error: isPdf ? 'El PDF supera 25 MB' : 'La imagen supera 8 MB' }, { status: 400 })
  }

  // Se guarda fuera de /public para que funcione también en producción (next start)
  const filename = `${slotKey}-${Date.now()}${ext}`
  const dir = UPLOADS_DIR
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()))

  const publicPath = `/uploads/${filename}`
  // Los PDF (descargables) no forman parte de la biblioteca de imágenes
  if (isPdf) return NextResponse.json({ ok: true, path: publicPath })
  const entry = Media.set(slotKey, { file: publicPath, alt, label })
  return NextResponse.json({ ok: true, path: publicPath, entry })
}

// Restaurar la imagen original de un espacio (borra la imagen subida del registro)
// ¿Algún contenido del panel (artículos, cursos, menú…) usa este archivo?
function inContent(file) {
  try {
    return [...new Set([DATA_DIR, SEED_DIR])].filter(d => fs.existsSync(d)).some(dir => fs.readdirSync(dir).filter(n => n.endsWith('.json') && n !== 'media.json').some(n => fs.readFileSync(path.join(dir, n), 'utf8').includes(file)))
  } catch { return true }
}

export async function DELETE(req) {
  const deny = await guard(req); if (deny) return deny
  const { slotKey } = await req.json().catch(() => ({}))
  if (!slotKey) return NextResponse.json({ error: 'slotKey requerido' }, { status: 400 })
  const prev = Media.all()[slotKey]
  Media.remove(slotKey)
  // Borra también el archivo, si ningún otro espacio ni contenido lo usa (evita imágenes huérfanas)
  const file = prev?.file && path.basename(prev.file)
  if (file && !Object.values(Media.all()).some(m => m?.file === prev.file) && !inContent(file)) {
    await unlink(path.join(UPLOADS_DIR, file)).catch(() => {})
  }
  return NextResponse.json({ ok: true })
}
