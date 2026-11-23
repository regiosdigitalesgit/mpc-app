import { NextResponse } from 'next/server'
import { Articles } from '@/lib/data'

export async function GET() {
  return NextResponse.json(Articles.all())
}

export async function POST(req) {
  const data = await req.json()
  const item = Articles.create(data)
  return NextResponse.json(item, { status: 201 })
}
