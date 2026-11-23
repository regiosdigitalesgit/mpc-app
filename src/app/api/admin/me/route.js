import { NextResponse } from 'next/server'
import { sessionFromRequest } from '@/lib/session'
import { ROLES } from '@/lib/roles'

// Datos de quien está usando el panel (para el menú, el saludo y el vendedor por defecto)
export async function GET(req) {
  const s = await sessionFromRequest(req)
  if (!s) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  return NextResponse.json({ ...s, roleLabel: ROLES[s.role]?.label || s.role })
}
