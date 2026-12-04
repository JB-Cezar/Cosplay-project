import { describe, expect, it } from 'vitest'
import { isAdminPath } from './adminPath'

describe('isAdminPath', () => {
  it('matches /admin and its subpages', () => {
    expect(isAdminPath('/admin')).toBe(true)
    expect(isAdminPath('/admin/login')).toBe(true)
    expect(isAdminPath('/admin/eventos/123/fotos')).toBe(true)
  })
  it('does not match public pages or look-alikes', () => {
    expect(isAdminPath('/')).toBe(false)
    expect(isAdminPath('/eventos/admin')).toBe(false)
    expect(isAdminPath('/administrador')).toBe(false)
    expect(isAdminPath(null)).toBe(false)
  })
})
