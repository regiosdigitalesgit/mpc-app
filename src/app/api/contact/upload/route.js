import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { CV_DIR } from '@/lib/data-dir'

// CV de candidatos: se guardan fuera de /public (DATA_DIR/uploads/cv) y solo se descargan con sesión del panel
const ALLOWED = { '.pdf': 'application/pdf', '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
const MAX_BYTES = 5 * 1024 * 1024

export async function POST(req) {
  const fd = await req.formData().catch(() => null)
  const file = fd?.get('file')
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'Adjunta tu CV' }, { status: 400 })
  if (fd.get('website')) return NextResponse.json({ ok: true, path: '' }) // campo trampa contra bots
  const ext = path.extname(file.name || '').toLowerCase()
  if (!ALLOWED[ext]) return NextResponse.json({ error: 'El CV debe ser PDF o Word (.doc, .docx)' }, { status: 400 })
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'El CV supera 5 MB' }, { status: 400 })
  const name = `cv-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`
  const dir = CV_DIR
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()))
  return NextResponse.json({ ok: true, path: `/api/admin/cv/${name}` })
}
