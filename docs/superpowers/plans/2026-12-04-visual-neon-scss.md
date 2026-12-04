# Visual Neon (estilo Anime NYC) em SCSS — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reestilizar o site inteiro (público + admin) no layout "fiel ao Anime NYC" com a paleta Neon, trocando Tailwind por SCSS (CSS Modules + tokens centrais).

**Architecture:** `sass` + CSS Modules (`*.module.scss` ao lado de cada componente/página) que fazem `@use` de `src/styles/_tokens.scss` e `_mixins.scss`. Durante a migração Tailwind e SCSS convivem (o `@theme` do Tailwind passa a apontar para a paleta nova já na Task 1, para o que ainda não migrou ficar coerente); a Task 7 remove o Tailwind. Só apresentação muda — dados, ações e consultas ficam iguais, exceto as leituras novas que a spec permite (fotos do banner, próximo evento).

**Tech Stack:** Next.js 16.5 (App Router, Cache Components, Turbopack), React 19, `sass` (Dart Sass), CSS Modules, `next/font/google` (Russo One + Nunito), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-04-visual-neon-scss-design.md`

## Global Constraints

- Paleta (só em `src/styles/_tokens.scss`): fundo `#10101C`, roxo `#7027F5`, ciano `#00D9FF`, rosa `#FF3DAE`, claro `#F5F5FA`; superfície `#1A1830`. **Nenhum hex fora de `_tokens.scss`** (nos `.scss` e nos `.tsx`).
- Roxo `#7027F5` **nunca** como cor de texto; só fundo (com texto claro). Todo par texto/fundo ≥ 4.5:1; bordas de campo ≥ 3:1.
- Fontes: display **Russo One** (títulos, menu, botões, números do placar; caixa alta) e **Nunito** (texto). Baloo 2 sai.
- Variáveis SCSS em português claro (`$cor-rosa`, `$cor-texto-suave`, `$fonte-display`); identificadores TS em inglês; interface em pt-BR.
- Estilo "A — fiel ao Anime NYC": blocos retos, linhas sólidas, **botão-carimbo** (borda 2 px na cor do fundo, sombra 3px 3px 0 sem blur — ciano no roxo, claro no rosa; `:active` desloca 3px e some a sombra; altura ≥ 44 px; disabled = opacidade reduzida, sem sombra). **Sem brilho neon.**
- Mobile-first a partir de 360 px, sem rolagem horizontal; alvos de toque ≥ 44 px; foco visível em ciano que **não pode ser cortado** por `overflow` de ancestral; um só `h1` por página.
- Preservar: Cache Components (`"use cache"` em `cached.ts`, `connection()` + Suspense para "hoje"); **nenhum `loading.tsx` acima de `[slug]`**; 404 reais do proxy; "Ver no mapa" fora do `<Link>`; textos pt-BR existentes; todos os testes atuais passando.
- Nenhuma Server Action, consulta ou regra de dados muda.
- Não parar nem usar a porta 3000 (dev server da usuária). Verificação visual com `npx next start -p 3100` após `npm run build`, em 375 px.
- Cada task termina com `npm test`, `npx tsc --noEmit`, `npx eslint`, `npm run build` passando.

## Review Focus

1. **Roxo como texto / contraste** — qualquer texto roxo ou par abaixo de 4.5:1 é bug. Pinned por `src/styles/contrast.test.ts` (Task 1), que lê os pares declarados em `_tokens.scss`.
2. **Foco cortado** — cartões, faixa de fotos, carrossel e calendário com `overflow: hidden/auto` não podem cortar o contorno do foco. Pinned por checagem manual de Tab em 375 px em cada task + regra no mixin `foco-visivel` (outline com offset negativo dentro de áreas com overflow).
3. **Âncora embaixo do cabeçalho fixo** — `#fotos` e `#fotos-recentes` precisam de `scroll-margin-top` ≥ altura do cabeçalho. Pinned na Task 2 (mixin `alvo-ancora`) e verificado na Task 4/5.
4. **Carrossel e movimento** — troca automática pausa em hover/foco e fica desligada com `prefers-reduced-motion`; setas ≥ 44 px com rótulo. Pinned por teste de `carouselPhotos` + checagem manual (Task 4).
5. **Estado misto durante a migração** — páginas ainda em Tailwind devem continuar legíveis entre as tasks. Pinned na Task 1 (o `@theme` do Tailwind passa a usar a paleta nova) e no build/screenshot de cada task.

---

### Task 1: Base SCSS — tokens, mixins, fontes e teste de contraste

**Files:**
- Modify: `package.json` (devDependency `sass`)
- Create: `src/styles/_tokens.scss`, `src/styles/_mixins.scss`, `src/styles/globals.scss`
- Create: `src/lib/contrast.ts`, `src/lib/contrast.test.ts`, `src/styles/contrast.test.ts`
- Modify: `src/app/layout.tsx` (fontes: Russo One + Nunito; importar `globals.scss` depois de `globals.css`)
- Modify: `src/app/globals.css` (o `@theme` do Tailwind passa a apontar para a paleta nova; Baloo sai)
- Modify: `next.config.ts` só se `@use` precisar de `sassOptions.loadPaths`

**Interfaces:**
- Produces:
  - `src/styles/_tokens.scss` com: `$cor-fundo`, `$cor-superficie`, `$cor-superficie-2`, `$cor-texto`, `$cor-texto-suave`, `$cor-roxo`, `$cor-ciano`, `$cor-rosa`, `$cor-claro`, `$cor-borda`, `$cor-borda-campo`, `$cor-erro`, `$cor-sucesso`, `$cor-ouro`, `$cor-prata`, `$cor-bronze`, `$fonte-display`, `$fonte-texto`, espaçamentos `$esp-1..$esp-8`, `$largura-max`, `$altura-cabecalho`, `$bp-tablet: 768px`; e um mapa `$pares-contraste` (lista de `(texto, fundo, minimo)` usada pelo teste).
  - `src/styles/_mixins.scss` com: `@mixin botao-carimbo($fundo, $texto, $sombra)`, `@mixin titulo-com-linhas($cor)`, `@mixin foco-visivel($offset: 2px)`, `@mixin so-leitor-de-tela`, `@mixin alvo-ancora`, `@mixin tablet { @media (min-width: $bp-tablet) { @content } }`.
  - Em `src/styles/globals.scss`: as variáveis CSS `--cor-*` em `:root` espelhando os tokens; `html { color-scheme: dark }`; corpo com fundo/texto/fonte de texto; links ciano; `:focus-visible` com o mixin; `h1–h3` em `$fonte-display` caixa alta.
  - `contrastRatio(hexA: string, hexB: string): number` em `src/lib/contrast.ts` (WCAG 2.x relative luminance).
  - Variáveis de fonte do `next/font`: `--font-russo` e `--font-nunito`, usadas por `$fonte-display: var(--font-russo), …` e `$fonte-texto: var(--font-nunito), …`.

- [ ] **Step 1: testes que falham.** `src/lib/contrast.test.ts`:
```ts
expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 0)
expect(contrastRatio('#F5F5FA', '#10101C')).toBeGreaterThan(15)
expect(contrastRatio('#7027F5', '#10101C')).toBeLessThan(4.5) // roxo não serve como texto
```
  `src/styles/contrast.test.ts`: lê `src/styles/_tokens.scss` com `fs`, extrai `$nome: #hex;` e a lista `$pares-contraste: (texto fundo minimo, …)`, e para cada par espera `contrastRatio >= minimo`. Também falha se algum par tiver `$cor-roxo` como texto. Inclui no mínimo: texto/fundo 4.5, texto/superficie 4.5, texto-suave/fundo 4.5, texto-suave/superficie 4.5, ciano/fundo 4.5, ciano/superficie 4.5, rosa/fundo 4.5, claro/roxo 4.5, fundo/rosa 4.5, fundo/ciano 4.5, erro/superficie 4.5, sucesso/superficie 4.5, borda-campo/superficie 3.
  Ainda neste step, `src/styles/no-hex.test.ts`: varre `src/**/*.scss` e `src/**/*.tsx` e falha se achar `#[0-9a-fA-F]{3,8}\b` fora de `src/styles/_tokens.scss` (ignore `src/app/globals.css`, que sai na Task 7, e comentários `//` de SCSS). Exceção conhecida: o canvas `#ffffff` em `EventForm.tsx` (preenchimento JPEG) — troque para `'white'` nesta task.
- [ ] **Step 2:** `npx vitest run src/lib/contrast.test.ts src/styles` → FAIL (módulos/arquivos ausentes).
- [ ] **Step 3:** `npm install -D sass`; escreva `contrast.ts`, `_tokens.scss` (escolha `$cor-texto-suave`, `$cor-borda-campo`, `$cor-erro`, `$cor-sucesso`, medalhas de modo que os pares passem), `_mixins.scss`, `globals.scss`. Confirme como o `@use` resolve no Turbopack: preferir `@use '../styles/tokens' as *` relativo ou `sassOptions.loadPaths: ['src/styles']` com `@use 'tokens' as *` — escolha o que funcionar em `next dev` e `next build` e documente no topo de `_tokens.scss`. Em `layout.tsx`, troque `Baloo_2` por `Russo_One` (`weight: '400'`, `variable: '--font-russo'`). Em `globals.css`, aponte as cores do `@theme` para a paleta nova (fundo, superfície, texto, muted, line, accent=roxo como fundo, detail=ciano, botton=rosa, etc.) e `--font-display` para `--font-russo`, para o site ainda em Tailwind já ficar Neon.
- [ ] **Step 4:** `npx vitest run` → PASS; `npx tsc --noEmit`, `npx eslint`, `npm run build` OK; `next start -p 3100` e veja `/` em 375 px (fundo `#10101C`, títulos em Russo One).
- [ ] **Step 5: Commit** `feat(styles): scss tokens, mixins, neon palette and fonts`.

---

### Task 2: Moldura do site — faixa do topo, cabeçalho com menu ☰, rodapé

**Files:**
- Create: `src/components/site/TopStrip.tsx` (+ `.module.scss`), `src/components/site/SiteHeader.tsx` (+ `.module.scss`), `src/components/site/MainNav.tsx` (client, + `.module.scss`), `src/components/site/SiteFooter.tsx` (+ `.module.scss`)
- Create: `src/lib/nextEvent.ts`, `src/lib/nextEvent.test.ts`
- Modify: `src/app/layout.tsx` (usar os componentes; remover o header/footer em Tailwind)

**Interfaces:**
- Consumes: tokens/mixins (Task 1); `getAllEventsCached`; `todayInCuiaba`, `isUpcoming`, `formatEventDate`.
- Produces:
  - `nextUpcomingEvent(events: EventRow[], today: string): EventRow | null` — o primeiro evento com `isUpcoming` em ordem de data asc (eventos chegam já em asc; não reordenar se já ordenado, mas o teste cobre lista fora de ordem).
  - `TopStrip()` (server, async): dentro de `<Suspense fallback={<StripText>Desfiles Cosplay Cuiabá</StripText>}>`, faz `await connection()`, lê eventos cacheados; mostra `Próximo desfile • {nome} • {formatEventDate}` com link para `/eventos/{slug}`; sem evento ou com erro de leitura (try/catch) mostra "Desfiles Cosplay Cuiabá". Em rotas `/admin*` mostra "Área das organizadoras" (decidido por um pequeno client `AdminAware` com `usePathname`, ou passando ambos os textos e escolhendo no client).
  - `SiteHeader()`: logo em texto (`Desfiles` rosa, `Cosplay` ciano, `Cuiabá` claro, `$fonte-display`), `MainNav`; `position: sticky; top: 0`; linha ciano de 2 px embaixo; altura = `$altura-cabecalho`.
  - `MainNav()` (client): links Início / Eventos / Placar com `aria-current="page"` no ativo; abaixo de 768 px vira botão ☰ (`aria-expanded`, `aria-controls`, rótulo "Abrir menu"/"Fechar menu") que abre lista; fecha com Esc, ao clicar num link e quando `usePathname()` muda; a partir de 768 px os links ficam em linha e o botão some.
  - `SiteFooter()`: fundo rosa, texto `$cor-fundo` display "Desfiles Cosplay Cuiabá ✨"; abaixo, linha pequena com link "Área das organizadoras" → `/admin` (≥ 44 px de alvo).

- [ ] **Step 1: teste que falha** `nextEvent.test.ts`:
```ts
const ev = (id: string, d: string) => ({ id, starts_at: d } as EventRow)
expect(nextUpcomingEvent([ev('a','2026-12-01'), ev('b','2026-12-05'), ev('c','2026-12-09')], '2026-12-04')?.id).toBe('b')
expect(nextUpcomingEvent([ev('c','2026-12-09'), ev('b','2026-12-05')], '2026-12-04')?.id).toBe('b')
expect(nextUpcomingEvent([ev('a','2026-12-04')], '2026-12-04')?.id).toBe('a') // hoje conta como próximo
expect(nextUpcomingEvent([ev('a','2026-12-01')], '2026-12-04')).toBeNull()
expect(nextUpcomingEvent([], '2026-12-04')).toBeNull()
```
- [ ] **Step 2:** `npx vitest run src/lib/nextEvent.test.ts` → FAIL.
- [ ] **Step 3:** implemente `nextEvent.ts` e os componentes; em `layout.tsx`, `<body>` = `TopStrip` + `SiteHeader` + `<main>` + `SiteFooter`, tudo via módulos SCSS. Inclua o link "Pular para o conteúdo" (mixin `so-leitor-de-tela` visível no foco) apontando para `#conteudo` no `<main>`. O mixin `alvo-ancora` (`scroll-margin-top: $altura-cabecalho + $esp-2`) fica disponível para as tasks 4–5.
- [ ] **Step 4:** testes, tsc, eslint, build; em :3100 a 375 px: menu ☰ abre/fecha (clique, Esc, troca de página), foco visível em todos os itens, sem rolagem horizontal; a 1024 px links em linha; `/rota-que-nao-existe` ainda é 404 com a moldura; `/admin/login` mostra "Área das organizadoras" na faixa.
- [ ] **Step 5: Commit** `feat(layout): neon top strip, sticky header with mobile menu, pink footer`.

---

### Task 3: Componentes compartilhados em SCSS

**Files:**
- Modify + create `.module.scss` para: `src/components/EventCard.tsx`, `BadgeImage.tsx`, `BadgeGrid.tsx`, `RankingTable.tsx`, `MonthCalendar.tsx`, `ConfirmButton.tsx`, `PhotoGallery.tsx`
- Create: `src/components/ui/Button.tsx` (+ `.module.scss`) e `src/components/ui/SectionTitle.tsx` (+ `.module.scss`)

**Interfaces:**
- Consumes: mixins `botao-carimbo`, `titulo-com-linhas`, `foco-visivel`.
- Produces:
  - `Button` — `({ variant?: 'roxo' | 'rosa' | 'contorno'; href?: string; external?: boolean; ...buttonOrAnchorProps })`: renderiza `<Link>`/`<a>` quando há `href`, senão `<button>`; estilo botão-carimbo; `roxo` = fundo roxo, texto claro, sombra ciano; `rosa` = fundo rosa, texto `$cor-fundo`, sombra clara; `contorno` = fundo transparente, borda ciano, texto ciano.
  - `SectionTitle` — `({ as?: 'h1' | 'h2' | 'h3'; icon?: string; children; id?: string })`: título display rosa centralizado entre linhas laterais rosa; `icon` (emoji) acima, `aria-hidden`.
  - Componentes reestilizados mantêm **exatamente as props atuais** (EventCard: `cover`, `showMapLink`, `showBadge`, etc.; PhotoGallery: `{ photos, eventName }`).
- Visual:
  - EventCard: bordas retas (raio ≤ 4 px), borda sólida `$cor-borda`, superfície `$cor-superficie`; capa 4:3 com `object-fit: cover`; sem capa → degradê roxo→ciano com 🌸; botton como broche redondo ~44 px no canto inferior direito da capa com borda clara; nome em display; data em ciano; local em texto suave com `overflow-wrap: anywhere`; "Ver no mapa" = `Button variant="contorno"` fora do `<Link>`. O `overflow: hidden` fica **só** no contêiner da capa (não no cartão) para não cortar o foco do link.
  - RankingTable: linhas com borda inferior; posição em display ciano; medalhas com `$cor-ouro/prata/bronze` como detalhe (não fundo de texto ilegível).
  - MonthCalendar: botões de mês como `Button variant="contorno"`; dia com evento em fundo roxo + texto claro; hoje com borda ciano; dias ≥ 44 px.
  - PhotoGallery: grade de miniaturas com borda roxa 2 px; lightbox com fundo `$cor-fundo` 95%, botões fechar/anterior/próximo como botão-carimbo ≥ 44 px; foco com offset negativo dentro da grade.
  - ConfirmButton: usa `Button` (`rosa` para destrutivo é proibido — destrutivo usa `contorno` com texto `$cor-erro`).

- [ ] **Step 1:** crie `Button` e `SectionTitle`; migre um componente por vez removendo todas as classes Tailwind dele.
- [ ] **Step 2:** `npm test` (os testes existentes que renderizam ou importam esses componentes continuam verdes; `no-hex.test.ts` verde).
- [ ] **Step 3:** tsc, eslint, build; em :3100 a 375 px confira `/` (cartões), `/eventos` (calendário), `/placar` (tabela) e Tab por cartões/calendário: foco nunca cortado.
- [ ] **Step 4: Commit** `feat(ui): stamp buttons, section titles and shared components in scss`.

---

### Task 4: Página inicial — banner carrossel, atalhos, O QUE / QUANDO / ONDE

**Files:**
- Create: `src/components/home/HeroCarousel.tsx` (client, + `.module.scss`), `src/components/home/Shortcuts.tsx` (+ `.module.scss`), `src/components/event/EventInfoTriple.tsx` (+ `.module.scss`)
- Delete: `src/components/HomeHero.tsx` (substituído)
- Modify: `src/lib/photos.ts`, `src/lib/photos.test.ts` (`carouselPhotos`)
- Modify: `src/app/page.tsx` (+ `src/app/page.module.scss`)

**Interfaces:**
- Consumes: `latestEventWithPhotos`, `photosByEvent`, `effectiveCover`, `sortRecentPhotos`, `nextIndex`, `nextUpcomingEvent`, `photoUrl`, `mapLink`, `formatEventDate`, `Button`, `SectionTitle`, `EventList`/`EventCard`, `RankingTable`, mixin `alvo-ancora`.
- Produces:
  - `carouselPhotos(eventPhotos: EventPhoto[], coverId: string | null, limit = 5): EventPhoto[]` — capa primeiro (se existir entre as fotos), depois as demais por `created_at` asc, sem repetir, no máximo `limit`.
  - `HeroCarousel({ event: EventRow | null; slides: EventPhoto[] })` (client): sem slides → banner estático com degradê roxo→ciano e o `h1` "Desfiles Cosplay Cuiabá" + subtítulo atual; com slides → imagens `photoUrl(path)` em largura total, altura `min(60vh, 520px)` (mín. 320 px), degradê escuro embaixo, `h1` visualmente "Desfiles Cosplay Cuiabá" (pode ser `so-leitor-de-tela` + título visível do evento em `h2`), título do evento linkando para `/eventos/{slug}#fotos`; setas anterior/próximo (≥ 44 px, `aria-label` "Foto anterior"/"Próxima foto") e bolinhas (`aria-label` "Ir para a foto N", `aria-current` na ativa) só se houver > 1 slide; troca automática a cada 5000 ms usando `nextIndex`, pausada em `mouseenter`/`focusin` e desligada se `matchMedia('(prefers-reduced-motion: reduce)')`; região com `aria-roledescription="carrossel"` e `aria-live="off"` enquanto roda sozinho. Primeira imagem com `fetchPriority="high"`, demais `loading="lazy"`. Fallback do Suspense da página = `HeroCarousel` sem slides (mantém o `h1` no shell estático).
  - `Shortcuts({ hasPhotos: boolean })`: fileira de atalhos ícone+rótulo em caixa alta: 📅 Eventos → `/eventos`, 🏆 Placar → `/placar`, 📸 Fotos → `#fotos-recentes` (omitido se `!hasPhotos`); cada um ≥ 44 px.
  - `EventInfoTriple({ event: EventRow; headingLevel?: 'h2' | 'h3'; showEventLink?: boolean })`: três blocos com `SectionTitle` — ⭐ **O QUE** (nome + descrição, se houver), 📅 **QUANDO** (`formatEventDate` + hora em display ciano), 📍 **ONDE** (local em negrito, endereço, `Button variant="rosa"` "Ver no mapa" → `mapLink(event)`, `target="_blank" rel="noopener"`); se `showEventLink`, `Button variant="roxo"` "Ver evento" → `/eventos/{slug}`. Empilha no celular; 3 colunas a partir de 768 px.
- Página inicial (ordem): `HeroCarousel` → `Shortcuts` → seção "Próximo desfile" com `EventInfoTriple` do `nextUpcomingEvent` (sem evento: "Nenhum desfile marcado ainda — fique de olho!") → "Mais eventos" com os demais próximos (até 2, `EventList showMapLink`) se houver → "Fotos recentes" (`id="fotos-recentes"`, `alvo-ancora`, faixa com rolagem horizontal **com padding** para o foco, miniaturas 2 px roxo) → "Placar {ano}" (top 10 + `Button variant="roxo"` "Ver placar completo") → "Últimos desfiles" (`EventList showBadge`). Títulos de seção via `SectionTitle as="h2"`. Mesmas leituras cacheadas e `connection()` de hoje.

- [ ] **Step 1: testes que falham** em `photos.test.ts`:
```ts
const p = (id: string, c: string) => ({ id, event_id: 'e', path: `e/${id}.webp`, thumb_path: `e/${id}-thumb.webp`, width: 1, height: 1, created_at: c }) as EventPhoto
const ps = [p('a','2026-01-01T00:00:00Z'), p('b','2026-01-02T00:00:00Z'), p('c','2026-01-03T00:00:00Z')]
expect(carouselPhotos(ps, 'c').map(x => x.id)).toEqual(['c','a','b'])
expect(carouselPhotos(ps, null).map(x => x.id)).toEqual(['a','b','c'])
expect(carouselPhotos(ps, 'zzz').map(x => x.id)).toEqual(['a','b','c']) // capa que não está na lista é ignorada
expect(carouselPhotos(ps, 'a', 2).map(x => x.id)).toEqual(['a','b'])
expect(carouselPhotos([], null)).toEqual([])
```
- [ ] **Step 2:** `npx vitest run src/lib/photos.test.ts` → FAIL.
- [ ] **Step 3:** implemente `carouselPhotos` e os componentes; reescreva `page.tsx` em SCSS; apague `HomeHero.tsx`.
- [ ] **Step 4:** testes, tsc, eslint, build; em :3100 a 375 px e 1024 px: banner estático (o banco pode estar sem fotos), atalhos, O QUE / QUANDO / ONDE do próximo evento com "Ver no mapa", placar, últimos desfiles; Tab percorre tudo sem foco cortado; sem rolagem horizontal; `document.querySelectorAll('h1').length === 1`.
- [ ] **Step 5: Commit** `feat(home): anime-con layout with hero carousel, shortcuts and what/when/where`.

---

### Task 5: Demais páginas públicas

**Files:**
- Modify + `page.module.scss`: `src/app/eventos/page.tsx`, `src/app/eventos/[slug]/page.tsx`, `src/app/placar/page.tsx`, `src/app/pessoas/[slug]/page.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`

**Interfaces:**
- Consumes: `SectionTitle`, `Button`, `EventInfoTriple`, `EventList`, `MonthCalendar`, `RankingTable`, `BadgeGrid`, `PhotoGallery`, mixin `alvo-ancora`.
- Produces (visual):
  - `/eventos`: `h1` "Eventos" em display; calendário; seções "Próximos" e "Já aconteceram" com `SectionTitle`.
  - `/eventos/[slug]`: capa grande no topo (mesmo comportamento de hoje); `h1` = nome do evento em display; `EventInfoTriple event={…} headingLevel="h2"` (sem "Ver evento"); seção `id="fotos"` com `alvo-ancora`, título "Fotos (N)", `PhotoGallery` e o aviso "Quer tirar uma foto sua do site? Fale com as organizadoras."; participantes (se passado) como lista com links ciano.
  - `/placar`: `h1` "Placar"; abas de ano/“Todos os tempos” como botões contorno, a ativa em fundo roxo + texto claro com `aria-current`; `RankingTable`.
  - `/pessoas/[slug]`: `h1` nome; total de bottons em display ciano; `BadgeGrid`.
  - `not-found` e `error`: título display, texto pt-BR atual, `Button variant="roxo"` "Voltar ao início".
  - Nenhuma leitura de dados nova; `instant = false` e Suspense mantidos onde existem; nenhum `loading.tsx` novo.

- [ ] **Step 1:** migre uma página por vez, removendo toda classe Tailwind.
- [ ] **Step 2:** testes, tsc, eslint, build.
- [ ] **Step 3:** em :3100 a 375 px: cada página sem rolagem horizontal; um `h1` por página; abrir `/eventos/<slug-com-fotos>#fotos` (se houver fotos) para o título não ficar sob o cabeçalho; `/eventos/nao-existe` responde 404 (status) com o novo visual; Tab sem foco cortado.
- [ ] **Step 4: Commit** `feat(pages): neon events, event, ranking, person and error pages`.

---

### Task 6: Admin em SCSS

**Files:**
- Modify + `.module.scss`: `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/app/admin/login/page.tsx`, `src/app/admin/login/LoginForm.tsx`, `src/app/admin/eventos/page.tsx`, `src/app/admin/eventos/novo/page.tsx`, `src/app/admin/eventos/[id]/**`, `src/app/admin/pessoas/page.tsx`, `src/app/admin/presenca/page.tsx`, `src/app/admin/presenca/[eventId]/page.tsx`
- Modify + `.module.scss`: `src/components/EventForm.tsx`, `AttendanceForm.tsx`, `PeopleManager.tsx`, `PhotoUploader.tsx`, `AdminPhotoGrid.tsx`
- Create: `src/styles/_forms.scss` (mixins de campo: `@mixin campo`, `@mixin rotulo`, `@mixin mensagem-erro`, `@mixin mensagem-sucesso`)

**Interfaces:**
- Consumes: `Button`, `SectionTitle`, `ConfirmButton`, tokens/mixins.
- Produces (visual):
  - Campos: fundo `$cor-superficie`, borda 2 px `$cor-borda-campo`, texto claro, altura ≥ 44 px, rótulo acima em negrito, foco com borda ciano + mixin `foco-visivel`; mensagens de erro/sucesso com as cores de token e `role="alert"`/`role="status"` mantidos.
  - Botões de salvar = `Button variant="roxo"`; ações secundárias = `contorno`; destrutivas = `ConfirmButton` (contorno + texto `$cor-erro`).
  - Barra fixa "Salvar presenças" continua `position: sticky` no rodapé da tela, fundo `$cor-fundo` com borda superior ciano.
  - Admin sem banner/atalhos; largura máx. ~28 rem como hoje.
  - Nenhuma mudança em `action`, `requireAdmin`, validações, textos ou fluxo.

- [ ] **Step 1:** migre layout e login; depois eventos (lista, novo, editar, fotos); depois pessoas e presença.
- [ ] **Step 2:** testes, tsc, eslint, build.
- [ ] **Step 3:** em :3100 a 375 px **deslogado**: `/admin/login` (campos, foco, erro com senha errada usando credenciais falsas — nunca a senha da usuária); demais rotas de admin redirecionam para o login. As telas logadas são verificadas pela usuária.
- [ ] **Step 4: Commit** `feat(admin): neon admin screens in scss`.

---

### Task 7: Remover o Tailwind, guarda contra regressão e README

**Files:**
- Delete: `src/app/globals.css`
- Modify: `src/app/layout.tsx` (importa só `@/styles/globals.scss`), `next.config.ts` (remove a regra `turbopack.rules['*.css']`), `package.json` (remove `tailwindcss`, `@tailwindcss/turbopack`; remove `postcss.config.*` se existir)
- Create: `src/styles/no-tailwind.test.ts`
- Modify: `src/styles/no-hex.test.ts` (sem a exceção de `globals.css`)
- Modify: `README.md` (seção "Como mudar o visual")

**Interfaces:**
- Produces:
  - `no-tailwind.test.ts`: varre `src/**/*.tsx` e falha se houver `className="…"` ou `className={\`…\`}` com texto literal que não venha de um módulo (`styles.` / `s.`), isto é: todo `className` deve ser uma expressão que referencia o objeto do módulo SCSS (permitido juntar classes com template literal desde que cada parte seja `styles.x`). Também falha se `package.json` listar `tailwindcss`.
  - README "Como mudar o visual": onde ficam as cores (`src/styles/_tokens.scss`), como trocar uma cor, onde fica o estilo de cada parte (`Componente.module.scss` ao lado do `.tsx`), a regra "roxo só como fundo" e o comando `npm test` que confere contraste.

- [ ] **Step 1: teste que falha** — escreva `no-tailwind.test.ts`; `npx vitest run src/styles` deve **falhar** se ainda houver qualquer classe Tailwind (se passar de primeira, ótimo: confirme com `grep -rn 'className="' src` vazio).
- [ ] **Step 2:** remova o que sobrar de classes, o `globals.css`, as dependências e a regra do Turbopack; `npm install` para atualizar o lock.
- [ ] **Step 3:** `npm test`, tsc, eslint, build; em :3100 a 375 px percorra `/`, `/eventos`, um evento, `/placar`, uma pessoa, `/admin/login`, uma URL inexistente — nada sem estilo, nada com rolagem horizontal.
- [ ] **Step 4: Commit** `chore: remove tailwind; style guard tests; README on editing the look`.
