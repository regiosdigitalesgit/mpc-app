import { NextResponse } from 'next/server'
import { LoginScreen } from '@/lib/data'
import { withLoginDefaults } from '@/lib/login-screen'

const HEX = /^#[0-9a-f]{6}$/i
const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function GET() {
  return NextResponse.json(withLoginDefaults(LoginScreen.get()))
}

// Guarda solo campos conocidos y con formato válido
export async function PUT(req) {
  const b = await req.json().catch(() => ({}))
  const bg = b.background || {}
  const clean = {
    eyebrow: str(b.eyebrow, 80), title: str(b.title, 140), footer: str(b.footer, 120),
    formTitle: str(b.formTitle, 60), formSubtitle: str(b.formSubtitle, 160),
    modules: (Array.isArray(b.modules) ? b.modules : []).slice(0, 6).map(m => ({ icon: str(m?.icon, 20) || 'layout', title: str(m?.title, 40), desc: str(m?.desc, 90) })),
    background: {
      mode: bg.mode === 'image' ? 'image' : 'gradient',
      from: HEX.test(bg.from) ? bg.from : undefined, via: HEX.test(bg.via) ? bg.via : undefined, to: HEX.test(bg.to) ? bg.to : undefined,
      glows: bg.glows !== false,
      image: typeof bg.image === 'string' && /^\/uploads\/[\w.-]+$/.test(bg.image) ? bg.image : '',
      overlay: Math.max(0, Math.min(90, Number(bg.overlay) || 0)),
    },
  }
  LoginScreen.set(clean)
  return NextResponse.json(withLoginDefaults(clean))
}
