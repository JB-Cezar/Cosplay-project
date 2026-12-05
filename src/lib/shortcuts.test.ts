import { describe, expect, it } from 'vitest'
import { shortcutItems } from './shortcuts'

const hrefs = (o: Parameters<typeof shortcutItems>[0]) => shortcutItems(o).map(i => [i.label, i.href])

describe('shortcutItems', () => {
  it('leva cada atalho para a sua seção da página inicial', () => {
    expect(hrefs({ hasMoreEvents: true, hasPhotos: true })).toEqual([
      ['Eventos', '#mais-eventos'],
      ['Placar', '#podio'],
      ['Fotos', '#fotos-recentes'],
    ])
  })
  it('sem a seção "Mais eventos", Eventos vai para a página de eventos', () => {
    expect(hrefs({ hasMoreEvents: false, hasPhotos: true })[0]).toEqual(['Eventos', '/eventos'])
  })
  it('sem fotos recentes, não mostra o atalho Fotos', () => {
    expect(hrefs({ hasMoreEvents: true, hasPhotos: false }).map(([l]) => l)).toEqual(['Eventos', 'Placar'])
  })
})
