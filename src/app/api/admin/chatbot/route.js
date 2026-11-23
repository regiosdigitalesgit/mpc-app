import { NextResponse } from 'next/server'
import { Chatbot } from '@/lib/data'

export async function GET() {
  return NextResponse.json(Chatbot.get())
}

export async function PUT(req) {
  const data = await req.json()
  return NextResponse.json(Chatbot.set(data))
}
