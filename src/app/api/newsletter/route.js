import { NextResponse } from 'next/server'
import { Subscribers } from '@/lib/data'

// Alta al newsletter desde el sitio (blog y footer). Solo pide correo; el nombre es opcional.
export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  // Campo trampa contra bots: si viene lleno, se responde OK sin guardar
  if (body.hp_nx) return NextResponse.json({ ok: true })

  const email = typeof body.email === 'string' ? body.email.trim().slice(0, 200) : ''
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: 'Escribe un correo válido.' }, { status: 400 })
  const name = typeof body.name === 'string' ? body.name.slice(0, 120) : ''
  const source = typeof body.source === 'string' ? body.source.slice(0, 40) : 'sitio'

  const { existed } = Subscribers.add({ email, name, source })
  return NextResponse.json({
    ok: true,
    message: existed ? 'Ya estabas suscrito. Seguirás recibiendo nuestras novedades.' : 'Listo, ya estás suscrito. Te escribiremos con lo más nuevo de MPC: artículos, casos y fechas de cursos.',
  })
}
