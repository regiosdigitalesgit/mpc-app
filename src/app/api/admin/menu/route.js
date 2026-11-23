import { NextResponse } from 'next/server'
import { Menu } from '@/lib/data'

export async function GET() {
  return NextResponse.json(Menu.get())
}

export async function PUT(req) {
  const data = await req.json()
  const updated = Menu.set(data)
  return NextResponse.json(updated)
}
