/** true para /admin e qualquer subpágina (/admin/...). */
export function isAdminPath(pathname: string | null): boolean {
  if (!pathname) return false
  return pathname === '/admin' || pathname.startsWith('/admin/')
}
