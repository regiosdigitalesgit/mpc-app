import { LoginScreen } from '@/lib/data'
import { withLoginDefaults } from '@/lib/login-screen'
import LoginView from './LoginView'

// Los textos y el fondo se editan en Panel → Configuración → Pantalla de acceso
export const dynamic = 'force-dynamic'

export default function LoginPage() {
  return <LoginView config={withLoginDefaults(LoginScreen.get())} />
}
