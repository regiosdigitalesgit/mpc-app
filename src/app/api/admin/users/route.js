import { NextResponse } from 'next/server'
import { Users } from '@/lib/users'
import { validateUser } from './validate'

// Solo administradores (lo asegura el middleware con src/lib/roles.js)
export async function GET() {
  return NextResponse.json(Users.all())
}

export async function POST(req) {
  const { user, error } = validateUser(await req.json().catch(() => ({})))
  if (error) return NextResponse.json({ error }, { status: 400 })
  return NextResponse.json(Users.create(user))
}
