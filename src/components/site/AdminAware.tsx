'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { isAdminPath } from '@/lib/adminPath'

/** Mostra `admin` nas rotas /admin e `children` no resto do site. */
export function AdminAware({ admin, children }: { admin: ReactNode; children: ReactNode }) {
  return <>{isAdminPath(usePathname()) ? admin : children}</>
}
