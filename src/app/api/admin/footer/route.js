import { NextResponse } from 'next/server'
import { Footer } from '@/lib/data'

export async function GET() {
  return NextResponse.json(Footer.get())
}

export async function PUT(req) {
  const data = await req.json()
  return NextResponse.json(Footer.set(data))
}
