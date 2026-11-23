import { NextResponse } from 'next/server'
import { Chatbot } from '@/lib/data'

export async function GET() {
  return NextResponse.json(Chatbot.get())
}
