import { NextResponse } from 'next/server'
import { Subscribers } from '@/lib/data'

export async function GET() {
  return NextResponse.json(Subscribers.all().slice().reverse())
}
