import { NextResponse } from 'next/server'
import { Sellers } from '@/lib/data'
import { cleanSeller } from './clean'

export async function GET() {
  return NextResponse.json(Sellers.all().slice().sort((a, b) => a.name.localeCompare(b.name, 'es')))
}

export async function POST(req) {
  const { seller, error } = cleanSeller(await req.json().catch(() => ({})))
  if (error) return NextResponse.json({ error }, { status: 400 })
  // Si ya existe uno con el mismo correo (o nombre, si no tiene correo), se actualiza en lugar de duplicarlo
  const same = Sellers.all().find(x => (seller.email && x.email?.toLowerCase() === seller.email.toLowerCase()) || (!seller.email && x.name.toLowerCase() === seller.name.toLowerCase()))
  return NextResponse.json(same ? Sellers.update(same.id, seller) : Sellers.create(seller))
}
