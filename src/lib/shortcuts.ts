export type ShortcutItem = { href: string; icon: string; label: string }

/**
 * Atalhos da página inicial: cada um desce até a sua seção da própria página
 * (que tem o botão para a página completa). Sem a seção, vai direto à página.
 */
export function shortcutItems({ hasMoreEvents, hasPhotos }: { hasMoreEvents: boolean; hasPhotos: boolean }): ShortcutItem[] {
  return [
    { href: hasMoreEvents ? '#mais-eventos' : '/eventos', icon: '📅', label: 'Eventos' },
    { href: '#podio', icon: '🏆', label: 'Placar' },
    ...(hasPhotos ? [{ href: '#fotos-recentes', icon: '📸', label: 'Fotos' }] : []),
  ]
}
