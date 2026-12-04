# Fotos dos desfiles + tema escuro — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deixar o site com tema escuro roxo e azul e adicionar fotos aos
desfiles: o admin envia as fotos, e o site mostra a capa nos cards, um banner
e uma faixa de fotos recentes na home, e uma galeria com visualizador em tela
cheia na página do evento.

**Architecture:** As fotos ficam no bucket público `photos` do Supabase
Storage. O navegador da organizadora redimensiona cada foto (1600 px e 480 px,
WebP, sem metadados) e envia direto ao Storage com a sessão dela. Depois, uma
Server Action registra as linhas em `event_photos`. As leituras públicas
entram em `cached.ts`, com a tag `public-data`. A regra pura (capa efetiva,
ordenação, validação de caminho) fica em `src/lib/photos.ts`, com testes.

**Tech Stack:** Next.js 16.5 (App Router, `cacheComponents`), React 19,
Tailwind v4, @supabase/supabase-js + @supabase/ssr 0.12.7, Vitest e npm.

**Spec:** `docs/superpowers/specs/2026-12-04-fotos-e-tema-escuro-design.md`

## Global Constraints

- Interface em pt-BR e identificadores em inglês. Mobile-first a partir de
  360 px, contraste WCAG AA e alvos de toque ≥ 44 px.
- Toda Server Action exportada chama `await requireAdmin()` (de
  `@/lib/data/auth`) na **primeira linha**. Toda página admin chama
  `requireAdmin()`. O admin usa `createServerSupabase()`, nunca `cached.ts`.
- Depois de toda escrita que afete o público, chamar `refreshPublic()` em
  `src/lib/data/actions.ts`.
- "Hoje" é sempre `todayInCuiaba()`. Só eventos com
  `starts_at <= hoje` aceitam fotos.
- As fotos não passam pelo servidor do Next: vão do navegador direto para o
  Storage.
- Bucket `photos`: público, `file_size_limit` de 2 MB,
  `allowed_mime_types` `image/webp, image/jpeg`. Caminhos
  `{eventId}/{uuid}.webp` e `{eventId}/{uuid}-thumb.webp` (ou `.jpg`).
  `cacheControl: '3600'`.
- Versão grande: maior lado 1600 px, WebP com qualidade 0,82, ou JPEG com
  0,85 se o navegador não gerar WebP. Miniatura: maior lado 480 px, mesma
  regra. No máximo 30 arquivos por seleção e 3 envios simultâneos.
- Texto alternativo das fotos: `Foto do desfile {nome do evento}`. Nenhum
  nome de pessoa.
- Imagens com `<img>` simples (`width`/`height`, `loading="lazy"`,
  `decoding="async"`), sem `next/image`.
- Next 16.5 é diferente do que você conhece: leia
  `node_modules/next/dist/docs/` antes de usar qualquer API.
- npm (não pnpm). Commits terminam com uma linha em branco seguida de
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Branch `feat/site`.
- Um dev server do usuário pode estar rodando na porta 3000. Não pare esse
  servidor. Para verificações, use `npm run build && npx next start -p 3100`.
  Nunca imprima `.env.local`. Não há senha de organizadora disponível: os
  fluxos logados são testados pela usuária.

## Review Focus

1. **Foto que o navegador não decodifica**, como HEIC em alguns Androids. Ela
   deve aparecer como "formato não suportado" na lista, sem travar o lote
   (Task 4).
2. **Caminho forjado em `addEventPhotos`**: um caminho de outro evento ou com
   `..` deve ser recusado (teste de `isValidPhotoPath`, Task 2).
3. **Evento sem nenhuma foto**: o card mostra o degradê com 🌸, a página do
   evento não mostra galeria vazia quebrada e a home usa o banner padrão
   (Tasks 2, 5 e 6).
4. **Apagar a foto que é capa**: a capa efetiva passa a ser a mais antiga
   (teste de `effectiveCover`, Task 2).
5. **Álbum antigo enviado depois**: a faixa "Fotos recentes" continua
   ordenada pela data do evento (teste de `sortRecentPhotos`, Task 2).

---

## Estrutura de arquivos

```
supabase/migrations/0003_event_photos.sql   tabela, coluna cover_photo_id, RLS, grants, bucket, policies
src/lib/types.ts                            + EventPhoto; EventRow + cover_photo_id
src/lib/photos.ts (+ .test.ts)              regras puras de capa, ordenação, caminho, URL
src/lib/data/queries.ts                     + getAllEventPhotos()
src/lib/data/cached.ts                      + getAllEventPhotosCached()
src/lib/imageResize.ts                      redimensionar no navegador (usa fitWithin de image.ts)
src/lib/data/actions.ts                     + addEventPhotos, setEventCover, deleteEventPhoto; deleteEvent apaga fotos
src/app/admin/eventos/[id]/fotos/page.tsx   tela de fotos do evento
src/components/PhotoUploader.tsx            client: escolher, redimensionar, enviar, registrar
src/components/AdminPhotoGrid.tsx           client: capa / apagar
src/components/EventCard.tsx                card vertical com capa + broche do botton
src/components/PhotoGallery.tsx             client: grade + lightbox
src/components/HomeHero.tsx                 banner da home
src/app/globals.css                         tokens do tema escuro
```

---

### Task 1: Tema escuro

**Files:**
- Modify: `src/app/globals.css`, `src/app/layout.tsx` e os componentes/páginas
  que usem cores fixas fora dos tokens (procure por `bg-white`, `text-black`,
  hex literais).

**Interfaces:**
- Produces: os mesmos nomes de tokens Tailwind de hoje, com valores
  escuros. Se faltar algum, adicione `--color-detail` (azul) e
  `--color-surface`. Componentes novos das tasks seguintes usam esses tokens.

- [ ] **Step 1:** leia `globals.css` e liste os tokens atuais. Troque os
  valores para a tabela da spec 8.1 (fundo `#140F24`, superfície `#221A3D`,
  borda `#3A2F63`, texto `#F5F3FF`, texto suave `#B8B0D9`, destaque
  `#7C3AED`, detalhe `#38BDF8`) e use `color-scheme: dark`. O cabeçalho fica
  com um degradê do roxo destaque para o azul detalhe.
- [ ] **Step 2:** ajuste as medalhas e as linhas de pódio do placar, o
  calendário (dias com evento em destaque, hoje com contorno no azul
  detalhe), os inputs do admin e a barra fixa "Salvar presenças" para o fundo
  escuro.
- [ ] **Step 3:** calcule o contraste de cada par texto/fundo usado e
  registre os pares no relatório. Todos devem ser ≥ 4,5:1 para texto normal
  e ≥ 3:1 para bordas de campo e texto grande.
- [ ] **Step 4:** `npx tsc --noEmit`, eslint, `npm test` e `npm run build`.
  Depois, `next start -p 3100` e screenshots a 375 px de `/`, `/eventos`,
  `/placar` e `/admin/login` em
  `.superpowers/sdd/2026-12-04-fotos-e-tema-escuro/shots/`.
- [ ] **Step 5:** commit `feat: dark purple and blue theme`.

### Task 2: Banco e regras puras das fotos

**Files:**
- Create: `supabase/migrations/0003_event_photos.sql`, `src/lib/photos.ts`,
  `src/lib/photos.test.ts`
- Modify: `src/lib/types.ts`, `src/lib/data/queries.ts`,
  `src/lib/data/cached.ts`, `supabase/migrations/0001_init.sql` (acrescente o
  conteúdo da 0003 no fim, para um projeto novo rodar um arquivo só)

**Interfaces:**
- Produces:
  - `types.ts`:
    - `EventPhoto { id: string; event_id: string; path: string; thumb_path: string; width: number; height: number; created_at: string }`;
    - `EventRow` ganha `cover_photo_id: string | null`.
  - `photos.ts`:
    - `photoUrl(path: string): string`, que monta
      `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/${path}`
      sem rede;
    - `photosByEvent(photos: EventPhoto[]): Map<string, EventPhoto[]>`, com
      cada lista ordenada por `created_at` asc e depois `id`;
    - `effectiveCover(event: Pick<EventRow,'id'|'cover_photo_id'>, byEvent: Map<string, EventPhoto[]>): EventPhoto | null`;
    - `sortRecentPhotos(photos: EventPhoto[], events: Pick<EventRow,'id'|'starts_at'>[], today: string, limit: number): EventPhoto[]`,
      que considera só eventos com `starts_at <= today` e ordena por
      `starts_at` desc, depois `created_at` desc;
    - `latestEventWithPhotos(events: EventRow[], byEvent: Map<string, EventPhoto[]>, today: string): EventRow | null`;
    - `isValidPhotoPath(path: string, eventId: string): boolean`, verdadeiro
      só para `^{eventId}/[0-9a-f-]{36}(-thumb)?\.(webp|jpg)$`.
  - `queries.ts`: `getAllEventPhotos(): Promise<EventPhoto[]>`, usando
    `fetchAllPages` com ordem `event_id`, `created_at`, `id`.
    `getAllEvents()` passa a selecionar `cover_photo_id`.
  - `cached.ts`: `getAllEventPhotosCached()`, com a tag `public-data` e
    `cacheLife('minutes')`, como as outras.

- [ ] **Step 1: testes que falham** em `photos.test.ts`:
```ts
const E = (id: string, starts_at: string, cover: string | null = null) =>
  ({ id, slug: id, name: id, starts_at, start_time: null, venue_name: 'v', address: 'a',
     map_url: null, description: null, badge_image: null, cover_photo_id: cover })
const P = (id: string, event_id: string, created_at: string) =>
  ({ id, event_id, path: `${event_id}/${id}.webp`, thumb_path: `${event_id}/${id}-thumb.webp`,
     width: 1600, height: 1200, created_at })
const photos = [P('p2','e1','2026-11-02T00:00:00Z'), P('p1','e1','2026-11-01T00:00:00Z'), P('p3','e2','2026-12-01T00:00:00Z')]
const by = photosByEvent(photos)
expect(by.get('e1')!.map(p => p.id)).toEqual(['p1','p2'])
expect(effectiveCover(E('e1','2026-10-01'), by)!.id).toBe('p1')            // sem capa → mais antiga
expect(effectiveCover(E('e1','2026-10-01','p2'), by)!.id).toBe('p2')       // capa escolhida
expect(effectiveCover(E('e1','2026-10-01','gone'), by)!.id).toBe('p1')     // capa apagada → mais antiga
expect(effectiveCover(E('e9','2026-10-01'), by)).toBeNull()                // evento sem fotos
const events = [E('e1','2026-10-01'), E('e2','2026-09-01'), E('e3','2027-01-01')]
const late = P('p4','e2','2026-12-10T00:00:00Z')                            // álbum antigo enviado depois
expect(sortRecentPhotos([...photos, late, P('p5','e3','2026-12-11T00:00:00Z')], events, '2026-12-04', 10).map(p => p.id))
  .toEqual(['p2','p1','p4','p3'])                                           // por data do evento; e3 futuro fora
expect(latestEventWithPhotos(events, by, '2026-12-04')!.id).toBe('e1')
expect(latestEventWithPhotos([E('e9','2026-10-01')], by, '2026-12-04')).toBeNull()
const id = '0f8fad5b-d9cb-469f-a165-70867728950e'
expect(isValidPhotoPath(`e1/${id}.webp`, 'e1')).toBe(true)
expect(isValidPhotoPath(`e1/${id}-thumb.jpg`, 'e1')).toBe(true)
expect(isValidPhotoPath(`e2/${id}.webp`, 'e1')).toBe(false)
expect(isValidPhotoPath(`e1/../e2/${id}.webp`, 'e1')).toBe(false)
expect(isValidPhotoPath(`e1/${id}.png`, 'e1')).toBe(false)
```
  Adicione também um teste de `photoUrl`, com a env definida no teste, como
  em `queries.test.ts`.
- [ ] **Step 2:** `npx vitest run src/lib/photos.test.ts` deve **falhar**
  porque o módulo ainda não existe.
- [ ] **Step 3:** implemente `photos.ts`, os tipos, a leitura e a leitura
  cacheada.
- [ ] **Step 4:** escreva `0003_event_photos.sql` conforme a spec 8.2:
  - `create table if not exists`, índice `if not exists`, e
    `alter table events add column if not exists cover_photo_id uuid references event_photos(id) on delete set null`;
  - RLS e policies no mesmo padrão da 0001 (`drop policy if exists` antes
    de cada `create policy`, que é idempotente);
  - grants explícitos;
  - bucket `photos` com
    `insert ... on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/webp','image/jpeg']`;
  - policies de `storage.objects` limitadas a `bucket_id = 'photos'`
    (leitura pública; insert, update e delete só `authenticated`).
  - Não use `drop table`.
- [ ] **Step 5:** `npm test`, `npx tsc --noEmit` e `npm run build` devem
  passar. **Pare aqui para a usuária rodar a 0003 no SQL Editor**: o
  controlador cuida disso. Depois, o controlador verifica ao vivo, com a
  chave anon, que `select` em `event_photos` funciona e `insert` é recusado.
- [ ] **Step 6:** commit `feat: event photos schema and pure helpers`.

### Task 3: Server Actions das fotos

**Files:**
- Modify: `src/lib/data/actions.ts`

**Interfaces:**
- Consumes: `isValidPhotoPath`, `canRecordAttendance(event: Pick<EventRow, 'starts_at'>, today: string)`
  e `todayInCuiaba()` (já existem em `dates.ts`), `refreshPublic`.
- Produces:
  - `addEventPhotos(eventId: string, photos: { path: string; thumbPath: string; width: number; height: number }[]): Promise<{ error?: string; added?: number }>`
  - `setEventCover(eventId: string, photoId: string): Promise<{ error?: string }>`
  - `deleteEventPhoto(photoId: string): Promise<{ error?: string }>`
  - `deleteEvent` passa a remover também todos os objetos de
    `event_photos` daquele evento no bucket `photos`, antes de apagar o
    evento. Falhas são registradas no log.

- [ ] **Step 1:** implemente `addEventPhotos`:
  - `requireAdmin()` primeiro;
  - `eventId` deve ser um UUID e o evento deve existir;
  - recuse eventos futuros com "Só dá para enviar fotos de eventos de hoje
    ou que já aconteceram.";
  - aceite de 1 a 30 itens; `width` e `height` devem ser inteiros entre 1 e
    4000;
  - todo `path` e todo `thumbPath` precisam passar em `isValidPhotoPath`;
  - insert em lote e depois `refreshPublic()`.
- [ ] **Step 2:** implemente `setEventCover`. A foto precisa pertencer ao
  evento; depois atualize `events.cover_photo_id`.
- [ ] **Step 3:** implemente `deleteEventPhoto`. Leia a linha, apague a linha
  e depois remova `path` e `thumb_path` do Storage (falha só vai para o log).
  Por fim, `refreshPublic()`.
- [ ] **Step 4:** altere `deleteEvent` conforme a interface.
- [ ] **Step 5:** `npx tsc --noEmit`, eslint e `npm test`. Extraia para
  `photos.ts` qualquer validação pura nova (por exemplo
  `validatePhotoBatch(items): string | null`) e teste: lote vazio, 31 itens,
  dimensão 0 e caminho inválido.
- [ ] **Step 6:** commit `feat: photo server actions`.

### Task 4: Tela de fotos no admin (envio, capa, apagar)

**Files:**
- Create: `src/lib/imageResize.ts`, `src/components/PhotoUploader.tsx`,
  `src/components/AdminPhotoGrid.tsx`,
  `src/app/admin/eventos/[id]/fotos/page.tsx`
- Modify: `src/app/admin/eventos/page.tsx` e
  `src/app/admin/eventos/[id]/page.tsx` (link "Fotos" em cada evento),
  `README.md` (rodar a 0003)

**Interfaces:**
- Consumes: Task 3 actions, `createBrowserSupabase()`, `fitWithin` de
  `src/lib/image.ts`, `photoUrl`.
- Produces:
  - `resizeForUpload(file: File): Promise<{ full: Blob; thumb: Blob; width: number; height: number; ext: 'webp' | 'jpg' }>`.
    Ela rejeita (throw) se o navegador não conseguir decodificar.

- [ ] **Step 1:** implemente `resizeForUpload` com
  `createImageBitmap(file, { imageOrientation: 'from-image' })`, depois
  canvas/OffscreenCanvas e `toBlob`/`convertToBlob` com as qualidades das
  Global Constraints. Teste se o blob saiu WebP; se não, use JPEG. Redesenhar
  no canvas remove EXIF e GPS. Use `fitWithin` para o cálculo das dimensões,
  que já tem testes.
- [ ] **Step 2:** `PhotoUploader` (client):
  - botão grande "Adicionar fotos" com
    `<input type="file" accept="image/*" multiple>`;
  - mais de 30 arquivos dá o erro "Escolha até 30 fotos por vez.";
  - fila com no máximo 3 em paralelo; para cada foto, redimensiona e sobe
    `full` e `thumb` com `supabase.storage.from('photos').upload(path, blob, { contentType, cacheControl: '3600', upsert: false })`,
    com o uuid de `crypto.randomUUID()`;
  - progresso "12 de 30";
  - ao fim, chama `addEventPhotos` com as que deram certo e depois
    `router.refresh()`;
  - lista falhas por arquivo ("formato não suportado" ou "falha no envio")
    com o botão "Tentar de novo" para as falhas;
  - se o upload de `full` der certo e o de `thumb` falhar, remove `full`;
  - aviso `beforeunload` enquanto houver envio em andamento.
- [ ] **Step 3:** `AdminPhotoGrid` (client):
  - grade de miniaturas com o selo "Capa" na capa efetiva;
  - em cada foto, os botões "Usar como capa" e "Apagar", este com
    `ConfirmButton` e o texto "Apagar esta foto do site? Ela sai do site em
    alguns minutos.";
  - erros aparecem sem perder o estado.
- [ ] **Step 4:** página `/admin/eventos/[id]/fotos`:
  - `requireAdmin()` e leitura via `createServerSupabase()`;
  - evento inexistente dá `notFound()`;
  - para evento futuro, mostra "Fotos só podem ser enviadas a partir do dia
    do evento." sem o uploader;
  - mostra o título do evento e a contagem de fotos.
- [ ] **Step 5:** verificação:
  - `npx tsc --noEmit`, eslint, `npm test` e `npm run build`;
  - com `next start -p 3100`, `/admin/eventos/<uuid>/fotos` deve dar 307
    para `/admin/login`;
  - escreva no relatório um roteiro manual para a usuária: enviar 5 fotos do
    celular, uma delas HEIC se tiver; trocar a capa; apagar a capa.
- [ ] **Step 6:** commit `feat: admin photo upload, cover and delete`.

### Task 5: Cards com capa e banner da home

**Files:**
- Create: `src/components/HomeHero.tsx`
- Modify: `src/components/EventCard.tsx`, `src/app/page.tsx`,
  `src/app/eventos/page.tsx`

**Interfaces:**
- Consumes: `getAllEventPhotosCached`, `photosByEvent`, `effectiveCover`,
  `sortRecentPhotos`, `latestEventWithPhotos`, `photoUrl`, `badgeUrl`.
- Produces: `EventCard` aceita a nova prop opcional
  `cover?: EventPhoto | null`. As props atuais continuam iguais.

- [ ] **Step 1:** `EventCard` vira um card vertical:
  - capa (`thumb_path`) no topo, com proporção 4:3 e `object-cover`;
  - sem capa, um degradê do destaque para o detalhe com 🌸 no centro;
  - se o evento tiver `badge_image`, ele aparece como broche redondo de
    ~44 px sobreposto ao canto inferior direito da capa;
  - abaixo: nome, data, local e "Ver no mapa", que continua fora do
    `<Link>`;
  - grade de 1 coluna no celular, 2 a partir de `sm` e 3 a partir de `lg`
    onde houver lista.
- [ ] **Step 2:** `HomeHero`:
  - usa a capa efetiva (`path`, versão grande) de
    `latestEventWithPhotos(..., today)`, em largura total, ~60vh no celular
    e no máximo 520 px;
  - degradê escuro por baixo do texto, com o nome, a data e o botão "Ver
    fotos" levando a `/eventos/{slug}#fotos`;
  - sem foto: degradê roxo e azul, com "Desfiles Cosplay Cuiabá ✨" e o
    subtítulo atual;
  - o texto sobre a foto precisa de contraste AA garantido pelo degradê.
- [ ] **Step 3:** home:
  - `HomeHero` no topo;
  - depois, a faixa "Fotos recentes" com `sortRecentPhotos(..., today, 8)`:
    miniaturas quadradas 1:1, rolagem horizontal no celular, e cada uma leva
    ao evento dela;
  - a faixa não aparece se estiver vazia;
  - em seguida, as seções atuais, passando `cover` aos cards.
  - `today` é lido dentro do Suspense, depois de `connection()`, como já é
    feito.
- [ ] **Step 4:** em `/eventos`, as listas também passam `cover` aos cards.
- [ ] **Step 5:** verificação:
  - tsc, eslint, `npm test` e build;
  - `next start -p 3100`: `/` e `/eventos` dão 200 (o banco ainda pode não
    ter fotos, então confira o banner padrão e o degradê nos cards);
  - screenshots a 375 px e a 1280 px.
- [ ] **Step 6:** commit `feat: event cover cards and home hero`.

### Task 6: Galeria e visualizador na página do evento

**Files:**
- Create: `src/components/PhotoGallery.tsx`
- Modify: `src/app/eventos/[slug]/page.tsx`

**Interfaces:**
- Consumes: `getAllEventPhotosCached`, `photosByEvent`, `effectiveCover`,
  `photoUrl`.
- Produces:
  `PhotoGallery({ photos: EventPhoto[]; eventName: string })` (client).

- [ ] **Step 1:** página do evento:
  - capa efetiva (versão grande) no topo, acima do título;
  - seção `id="fotos"` com o título "Fotos (N)" e o `PhotoGallery`;
  - texto "Quer tirar uma foto sua do site? Fale com as organizadoras."
    abaixo da galeria;
  - sem fotos: nenhuma seção de galeria e nenhum texto de remoção.
- [ ] **Step 2:** `PhotoGallery`:
  - grade de miniaturas com 2 colunas no celular, 3 a partir de `sm` e 4 a
    partir de `lg`;
  - cada miniatura tem `aspect-square object-cover`, `loading="lazy"`,
    `width`/`height` e alt `Foto do desfile {eventName}`;
  - tocar abre o visualizador. Os botões das miniaturas têm
    `aria-label="Abrir foto N de M"`.
- [ ] **Step 3:** visualizador (no mesmo arquivo ou em
  `src/components/Lightbox.tsx`):
  - `<dialog>` nativo ou overlay fixo com `role="dialog"` e
    `aria-modal="true"`;
  - mostra a versão grande com `object-contain`, os botões anterior/próxima
    (≥ 44 px), o contador "5 / 23" e o botão fechar;
  - teclado: ←, → e Esc;
  - toque: arrastar para os lados com limite de ~50 px, usando pointer
    events;
  - foco preso dentro, volta para a miniatura ao fechar, e o scroll do
    `body` fica travado enquanto aberto;
  - pré-carrega a próxima foto;
  - extraia a lógica de índice para uma função pura
    `nextIndex(i, delta, total)` (circular) em `photos.ts`, com teste.
- [ ] **Step 4:** verificação:
  - tsc, eslint, `npm test` e build;
  - `next start -p 3100`: um evento [DEMO] dá 200 sem galeria (sem fotos);
  - registre no relatório o roteiro manual para quando houver fotos.
- [ ] **Step 5:** commit `feat: event photo gallery and lightbox`.
