import { NextResponse } from 'next/server'
import { EmailConfig } from '@/lib/data'

export async function GET() {
  const config = { ...EmailConfig.get() }
  if (config.password) config.password = '••••••••'
  return NextResponse.json(config)
}

export async function PUT(req) {
  const body = await req.json()
  // Keep existing password if the user didn't change it
  if (body.password === '••••••••') {
    const current = EmailConfig.get()
    body.password = current.password || ''
  }
  EmailConfig.set(body)
  return NextResponse.json({ ok: true })
}
