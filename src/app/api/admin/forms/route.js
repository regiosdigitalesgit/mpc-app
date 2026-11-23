import { NextResponse } from 'next/server'
import { FormsConfig } from '@/lib/data'

export async function GET() {
  return NextResponse.json(FormsConfig.all())
}

export async function PUT(req) {
  const { formKey, ...data } = await req.json()
  const updated = FormsConfig.set(formKey, data)
  return NextResponse.json(updated)
}
