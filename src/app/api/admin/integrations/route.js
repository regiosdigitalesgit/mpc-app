import { NextResponse } from 'next/server'
import { Integrations } from '@/lib/data'
import { cleanIntegrations } from '@/lib/integrations-def'

// Integraciones (solo administrador: el middleware no se las abre a otros perfiles)
export async function GET() {
  return NextResponse.json(cleanIntegrations(Integrations.get() || {}).data)
}

export async function PUT(req) {
  const body = await req.json().catch(() => ({}))
  const { data, error } = cleanIntegrations(body)
  if (error) return NextResponse.json({ error }, { status: 400 })
  return NextResponse.json(Integrations.set(data))
}
