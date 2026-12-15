import { exigirSesion } from '@/lib/admin/sesion-servidor'

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
    exigirSesion()
    return <>{children}</>
}
