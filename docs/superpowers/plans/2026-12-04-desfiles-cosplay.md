# Desfiles Cosplay Cuiabá — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** um site público com a vitrine de desfiles cosplay, um calendário
dos próximos eventos com local e um placar anual de bottons, mais uma página de
admin onde as organizadoras registram eventos, pessoas e presenças.

**Arquitetura:** Next.js (App Router) hospedado na Vercel. As páginas públicas
são Server Components que leem do Supabase. O admin usa Server Actions
autenticadas pelo Supabase Auth. Toda a lógica de regra (placar, datas, slugs,
nomes parecidos) fica em funções puras em `src/lib/`, testadas com Vitest.
O Row Level Security garante que só usuários logados escrevem.

**Tecnologias:** Next.js 15, React 19, TypeScript, Tailwind CSS 4,
`@supabase/supabase-js` + `@supabase/ssr`, Vitest, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-04-desfiles-cosplay-design.md`

## Restrições globais

- Toda a interface fica em português do Brasil. Os identificadores de código
  ficam em inglês.
- Fuso de referência: `America/Cuiaba`. "Hoje" é sempre calculado nesse fuso.
- Mobile-first: toda tela precisa funcionar a partir de 360px de largura.
- Nenhum dado pessoal além de `display_name`.
- Sem cadastro público: não existe nenhuma rota de sign-up.
- Custo zero: planos gratuitos da Vercel e do Supabase, sem chave de API do
  Google Maps.
- Nome provisório do site: "Desfiles Cosplay Cuiabá".

## Foco de revisão

1. **Evento hoje às 22h em Cuiabá.** Em UTC já é amanhã, mas o evento ainda
   precisa aparecer como "próximo" (teste em `dates.test.ts`, Task 2).
2. **Nome repetido com outra grafia** ("jooh cosplay", "Jooh  Cosplay",
   "Jóoh Cosplay"). O banco recusa maiúsculas/minúsculas iguais, e a tela de
   presença avisa sobre nomes parecidos, ignorando acentos e espaços
   (testes em `names.test.ts`, Task 4, e índice na Task 5).
3. **Virada de ano.** Um evento de 31/12 conta para o ano antigo e um de 01/01
   para o novo. Um ano sem eventos mostra um placar vazio com mensagem, não um
   erro (testes em `ranking.test.ts`, Task 3).
4. **Slugs que colidem.** Dois eventos com o mesmo nome e a mesma data, ou
   "Ana" e "Aná", recebem slugs distintos (teste em `slug.test.ts`, Task 2).
5. **Excluir um evento que tem presenças.** As presenças somem em cascata e o
   placar recalcula. A exclusão pede confirmação (Task 8, verificação manual).

---

## Estrutura de arquivos

```
supabase/migrations/0001_init.sql     tabelas, índices, RLS, bucket de imagens
src/lib/types.ts                      EventRow, Person, Participation
src/lib/dates.ts                      hoje em Cuiabá, próximo/passado, ano
src/lib/slug.ts                       slugify + slug único
src/lib/maps.ts                       link do Google Maps
src/lib/ranking.ts                    placar com empates e filtro por ano
src/lib/names.ts                      normalização e nomes parecidos
src/lib/supabase/server.ts            cliente Supabase p/ Server Components/Actions
src/lib/supabase/browser.ts           cliente Supabase p/ o navegador (login)
src/lib/data/queries.ts               leituras públicas
src/lib/data/actions.ts               Server Actions do admin
src/middleware.ts                     protege /admin
src/app/layout.tsx, globals.css       layout e tema
src/app/page.tsx                      início
src/app/eventos/page.tsx              calendário + listas
src/app/eventos/[slug]/page.tsx       evento
src/app/placar/page.tsx               placar (?ano=2026 | ?ano=todos)
src/app/pessoas/[slug]/page.tsx       coleção da pessoa
src/app/admin/login/page.tsx          login
src/app/admin/page.tsx                painel (atalhos)
src/app/admin/eventos/...             CRUD de eventos
src/app/admin/pessoas/...             CRUD de pessoas
src/app/admin/presenca/[eventId]/page.tsx  registrar presença
src/components/                       EventCard, MonthCalendar, RankingTable, BadgeGrid, ConfirmButton
```

---

### Task 1: Estrutura do projeto

**Arquivos:**
- Criar: projeto Next.js na raiz, `vitest.config.ts`, `.env.example`, `.gitignore`

- [ ] **Passo 1:** `git init`. Depois `pnpm create next-app@latest . --ts --tailwind --app --src-dir --eslint --use-pnpm --no-turbopack --import-alias "@/*"`. A pasta `docs/` já existe e deve ser mantida.
- [ ] **Passo 2:** `pnpm add @supabase/supabase-js @supabase/ssr` e `pnpm add -D vitest`. Adicionar o script `"test": "vitest run"`. Em `vitest.config.ts`, configurar o alias `@` → `src`.
- [ ] **Passo 3:** criar `.env.example` com `NEXT_PUBLIC_SUPABASE_URL=` e `NEXT_PUBLIC_SUPABASE_ANON_KEY=`. Garantir que `.env.local` está no `.gitignore`.
- [ ] **Passo 4:** em `src/app/layout.tsx`, usar `lang="pt-BR"` e o título "Desfiles Cosplay Cuiabá", com um cabeçalho que tenha os links Início / Eventos / Placar.
- [ ] **Passo 5:** rodar `pnpm build` e `pnpm test`. Esperado: o build passa e o Vitest informa "no test files", sem quebrar.
- [ ] **Passo 6:** commit `chore: scaffold Next.js + Tailwind + Vitest`.

### Task 2: Datas, slugs e mapa

**Arquivos:**
- Criar: `src/lib/types.ts`, `src/lib/dates.ts`, `src/lib/slug.ts`, `src/lib/maps.ts`
- Testes: `src/lib/dates.test.ts`, `src/lib/slug.test.ts`, `src/lib/maps.test.ts`

**Interfaces:**
- Produz:
  - `types.ts`: `EventRow { id: string; slug: string; name: string; starts_at: string /*YYYY-MM-DD*/; start_time: string | null; venue_name: string; address: string; map_url: string | null; description: string | null; badge_image: string | null }`, `Person { id: string; slug: string; display_name: string }`, `Participation { event_id: string; person_id: string }`
  - `todayInCuiaba(now?: Date): string` retorna `YYYY-MM-DD`
  - `isUpcoming(event: Pick<EventRow,'starts_at'>, today: string): boolean`, com `starts_at >= today`
  - `yearOf(date: string): number`
  - `slugify(text: string): string`: minúsculas, sem acento, hífens, só `[a-z0-9-]`
  - `uniqueSlug(base: string, taken: Set<string>): string`: `base`, depois `base-2`, `base-3`…
  - `eventSlugBase(name: string, startsAt: string): string` → `slugify(name) + '-' + startsAt`
  - `mapLink(e: Pick<EventRow,'map_url'|'venue_name'|'address'>): string`

- [ ] **Passo 1: testes que falham**
```ts
// dates.test.ts
expect(todayInCuiaba(new Date('2026-12-15T02:00:00Z'))).toBe('2026-12-14') // 22h em Cuiabá
expect(isUpcoming({ starts_at: '2026-12-14' }, '2026-12-14')).toBe(true)
expect(isUpcoming({ starts_at: '2026-12-13' }, '2026-12-14')).toBe(false)
expect(yearOf('2026-12-31')).toBe(2026)
// slug.test.ts
expect(slugify('Encontro de Natal ✨ Jóoh')).toBe('encontro-de-natal-jooh')
expect(slugify('  Ana   Clara ')).toBe('ana-clara')
expect(uniqueSlug('ana', new Set(['ana', 'ana-2']))).toBe('ana-3')
expect(uniqueSlug(slugify('Aná'), new Set(['ana']))).toBe('ana-2')
expect(eventSlugBase('Desfile de Verão', '2027-01-18')).toBe('desfile-de-verao-2027-01-18')
// maps.test.ts
expect(mapLink({ map_url: 'https://maps.app.goo.gl/x', venue_name: 'A', address: 'B' })).toBe('https://maps.app.goo.gl/x')
expect(mapLink({ map_url: null, venue_name: 'Praça Popular', address: 'Cuiabá - MT' }))
  .toBe('https://www.google.com/maps/search/?api=1&query=Pra%C3%A7a%20Popular%2C%20Cuiab%C3%A1%20-%20MT')
```
- [ ] **Passo 2:** `pnpm test`. Esperado: FAIL (módulos inexistentes).
- [ ] **Passo 3:** implementar. Para o fuso, usar `Intl.DateTimeFormat('en-CA', { timeZone: 'America/Cuiaba' })`. Para tirar os acentos, `normalize('NFD').replace(/\p{Diacritic}/gu, '')`. A busca do mapa usa `encodeURIComponent(`${venue_name}, ${address}`)`.
- [ ] **Passo 4:** `pnpm test`. Esperado: PASS.
- [ ] **Passo 5:** commit `feat: date, slug and map helpers`.

### Task 3: Placar

**Arquivos:**
- Criar: `src/lib/ranking.ts`
- Teste: `src/lib/ranking.test.ts`

**Interfaces:**
- Consome: `EventRow`, `Person`, `Participation`, `yearOf`
- Produz:
  - `type RankRow = { position: number; person: Person; count: number }`
  - `rank(people: Person[], events: Pick<EventRow,'id'|'starts_at'>[], participations: Participation[], year: number | 'all'): RankRow[]`
  - `rankingYears(events: Pick<EventRow,'starts_at'>[], currentYear: number): number[]`: anos com eventos mais o ano atual, em ordem decrescente

- [ ] **Passo 1: testes que falham.** Use a fixture: pessoas Bia, Ana, Caio, Duda; eventos e1=2025-12-31, e2=2026-01-01, e3=2026-06-10; presenças: Ana{e2,e3}, Bia{e2,e3}, Caio{e1,e2}, Duda{}.
```ts
const r2026 = rank(people, events, parts, 2026)
expect(r2026.map(r => [r.position, r.person.display_name, r.count]))
  .toEqual([[1,'Ana',2],[1,'Bia',2],[3,'Caio',1]])          // empate dividido + alfabético, Duda (0) fora
expect(rank(people, events, parts, 2025).map(r => r.person.display_name)).toEqual(['Caio'])
expect(rank(people, events, parts, 'all').map(r => [r.position, r.person.display_name, r.count]))
  .toEqual([[1,'Ana',2],[1,'Bia',2],[1,'Caio',2]])          // Caio soma 2025 + 2026
expect(rank(people, events, parts, 2030)).toEqual([])
expect(rankingYears(events, 2027)).toEqual([2027, 2026, 2025])
```
- [ ] **Passo 2:** `pnpm test`. Esperado: FAIL.
- [ ] **Passo 3:** implementar. A posição segue a regra de competição (1, 1, 3). A ordem é `count` desc e, no empate, `display_name` com `localeCompare(…, 'pt-BR')`.
- [ ] **Passo 4:** `pnpm test`. Esperado: PASS.
- [ ] **Passo 5:** commit `feat: yearly ranking with shared positions`.

### Task 4: Nomes parecidos

**Arquivos:**
- Criar: `src/lib/names.ts`
- Teste: `src/lib/names.test.ts`

**Interfaces:**
- Produz:
  - `normalizeName(s: string): string`: tira acentos, passa para minúsculas, reduz os espaços a um e faz trim
  - `cleanDisplayName(s: string): string`: trim e reduz os espaços (é o valor que é salvo)
  - `findSimilar(name: string, people: Person[]): Person[]`: pessoas cujo nome normalizado é igual, contém ou está contido no nome normalizado, ou fica a até 2 de distância de Levenshtein quando os dois têm 4 caracteres ou mais

- [ ] **Passo 1: testes que falham**
```ts
expect(normalizeName('  Jóoh   Cosplay ')).toBe('jooh cosplay')
expect(cleanDisplayName('  Jooh   Cosplay ')).toBe('Jooh Cosplay')
const ppl = [{ id:'1', slug:'jooh-cosplay', display_name:'Jooh Cosplay' }, { id:'2', slug:'victoria-bettiol', display_name:'Victória Bettiol' }]
expect(findSimilar('jooh cosplay', ppl).map(p => p.id)).toEqual(['1'])
expect(findSimilar('Victoria Betiol', ppl).map(p => p.id)).toEqual(['2'])
expect(findSimilar('Jooh', ppl).map(p => p.id)).toEqual(['1'])
expect(findSimilar('Caio', ppl)).toEqual([])
expect(findSimilar('Ana', [{ id:'3', slug:'ama', display_name:'Ama' }])).toEqual([]) // nomes curtos: sem fuzzy
```
- [ ] **Passo 2:** `pnpm test`. Esperado: FAIL.
- [ ] **Passo 3:** implementar. O Levenshtein é uma função local de ~15 linhas, sem dependência.
- [ ] **Passo 4:** `pnpm test`. Esperado: PASS.
- [ ] **Passo 5:** commit `feat: name normalization and similarity`.

### Task 5: Banco de dados e acesso ao Supabase

**Arquivos:**
- Criar: `supabase/migrations/0001_init.sql`, `src/lib/supabase/server.ts`, `src/lib/supabase/browser.ts`, `src/lib/data/queries.ts`

**Interfaces:**
- Produz:
  - `createServerSupabase(): Promise<SupabaseClient>` (cookies via `next/headers`)
  - `createBrowserSupabase(): SupabaseClient`
  - `getAllEvents(): Promise<EventRow[]>` (ordenado por `starts_at` asc)
  - `getEventBySlug(slug: string): Promise<EventRow | null>`
  - `getAllPeople(): Promise<Person[]>`
  - `getPersonBySlug(slug: string): Promise<Person | null>`
  - `getAllParticipations(): Promise<Participation[]>`
  - `badgeUrl(path: string | null): string | null`: URL pública do bucket `badges`

- [ ] **Passo 1:** escrever `0001_init.sql` com as tabelas `events`, `people` e `participations` exatamente como na seção 8.3 da spec (`id uuid default gen_random_uuid()`, `created_at timestamptz default now()`). Incluir:
  - `create unique index people_display_name_ci on people (lower(display_name));`
  - RLS ativado nas 3 tabelas. Policy `select` para `anon, authenticated` com `using (true)`. Policies `insert/update/delete` só para `authenticated`.
  - Bucket `badges` público (`insert into storage.buckets (id, name, public) values ('badges','badges',true)`). Policies de `storage.objects`: leitura pública e escrita só para `authenticated` com `bucket_id = 'badges'`.
- [ ] **Passo 2 (precisa da usuária):** ela cria a conta e o projeto no Supabase (região `sa-east-1`). Depois o SQL é colado no SQL Editor. Copiar URL e anon key para `.env.local`. Criar as 3 contas de admin em Authentication → Users, com "Allow new users to sign up" **desligado**.
- [ ] **Passo 3:** implementar os clientes seguindo o guia oficial do `@supabase/ssr` para Next.js App Router, e as funções de `queries.ts`. Com 50 eventos e 500 pessoas, ler tudo é aceitável, então não precisa de paginação.
- [ ] **Passo 4: verificação.** Rodar um script temporário (ou `pnpm dev` com uma página de teste) que chame `getAllEvents()` e retorne `[]` sem erro. Com a anon key, tentar `insert` em `people` e confirmar que o RLS recusa.
- [ ] **Passo 5:** commit `feat: database schema, RLS and data access`.

### Task 6: Páginas públicas

**Arquivos:**
- Criar: `src/app/page.tsx`, `src/app/eventos/page.tsx`, `src/app/eventos/[slug]/page.tsx`, `src/app/placar/page.tsx`, `src/app/pessoas/[slug]/page.tsx`
- Criar: `src/components/EventCard.tsx`, `MonthCalendar.tsx` (client), `RankingTable.tsx`, `BadgeGrid.tsx`

**Interfaces:**
- Consome: tudo de `queries.ts`, `rank`, `rankingYears`, `todayInCuiaba`, `isUpcoming`, `yearOf`, `mapLink`, `badgeUrl`

Requisitos (spec 8.1):
- **Início:** os próximos 3 eventos; o top 10 de `rank(..., yearOf(today))` com o link "ver placar completo"; os últimos 4 eventos passados com a imagem do botton. Mostrar mensagens de vazio ("Nenhum evento marcado ainda").
- **/eventos:** `MonthCalendar` com navegação ‹ › entre meses, abrindo no mês atual, e os dias com evento marcados e clicáveis. Abaixo, as listas "Próximos" (asc) e "Anteriores" (desc).
- **/eventos/[slug]:** os campos do evento, o botão "Abrir no Google Maps" (`mapLink`, `target="_blank"`) e a imagem do botton. Se o evento já passou, "Quem participou", com links para `/pessoas/[slug]`. Slug inexistente dá `notFound()`.
- **/placar:** abas por ano a partir de `rankingYears`, com o ano atual como padrão, mais a aba "Todos os tempos". Usar o query param `?ano=2026` ou `?ano=todos`; um valor inválido cai no ano atual. A tabela mostra posição, nome (com link) e quantidade de 🔘. Um ano sem dados mostra "Ainda ninguém tem bottons neste ano".
- **/pessoas/[slug]:** nome, total de bottons e `BadgeGrid` com os bottons em ordem de data (imagem + nome do evento + data). Slug inexistente dá `notFound()`.
- Datas exibidas como `14 de dez. de 2026` (`toLocaleDateString('pt-BR', { timeZone: 'UTC' })`, porque `starts_at` é uma data pura).
- Usar `export const revalidate = 3600`. As Server Actions do admin chamam `revalidatePath('/', 'layout')`.

- [ ] **Passo 1:** implementar as páginas e os componentes.
- [ ] **Passo 2: verificação.** Inserir pelo SQL Editor 3 eventos (um passado, um hoje, um futuro), 3 pessoas e presenças. Rodar `pnpm dev`, abrir as 5 páginas com largura de 375px e conferir: o evento de hoje aparece em "Próximos", o placar bate com as presenças e o link do mapa abre o Google Maps.
- [ ] **Passo 3:** `pnpm build` passa. Commit `feat: public pages`.

### Task 7: Login e proteção do admin

**Arquivos:**
- Criar: `src/middleware.ts`, `src/app/admin/login/page.tsx`, `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`

**Interfaces:**
- Produz: `requireAdmin(): Promise<User>` em `src/lib/data/actions.ts`, que redireciona para `/admin/login` se não houver sessão. Todas as Server Actions chamam isso primeiro.

- [ ] **Passo 1:** o middleware atualiza a sessão do Supabase. Para `/admin/*`, exceto `/admin/login`, sem usuário redireciona para `/admin/login`.
- [ ] **Passo 2:** a página de login tem e-mail + senha e usa `signInWithPassword`. Em caso de erro mostra "E-mail ou senha incorretos". Em caso de sucesso vai para `/admin`. Sem link de cadastro.
- [ ] **Passo 3:** `/admin` tem três atalhos grandes (Registrar presença, Eventos, Pessoas) e o botão Sair.
- [ ] **Passo 4: verificação.** Numa aba anônima, `/admin/eventos` redireciona para o login. Uma senha errada mostra a mensagem. Com login válido, o painel abre. Depois de Sair, `/admin` volta ao login.
- [ ] **Passo 5:** commit `feat: admin authentication`.

### Task 8: Admin de eventos

**Arquivos:**
- Criar: `src/app/admin/eventos/page.tsx` (lista), `src/app/admin/eventos/novo/page.tsx`, `src/app/admin/eventos/[id]/page.tsx` (editar), `src/components/EventForm.tsx`, `src/components/ConfirmButton.tsx`
- Modificar: `src/lib/data/actions.ts`

**Interfaces:**
- Produz: `saveEvent(formData: FormData): Promise<{ error?: string }>` (cria se não houver `id`, edita se houver), `deleteEvent(id: string): Promise<void>`

- [ ] **Passo 1:** o formulário tem os campos da spec 8.2. Obrigatórios: nome, data, local e endereço. A imagem é um `<input type="file" accept="image/*">` limitado a 2 MB e enviada para `badges/{eventId}-{timestamp}.{ext}`. Na edição, uma nova imagem substitui a antiga e a antiga é removida.
- [ ] **Passo 2:** o slug sai de `uniqueSlug(eventSlugBase(name, starts_at), slugsExistentes)` só na criação, para não quebrar links já divulgados.
- [ ] **Passo 3:** o botão excluir usa `ConfirmButton` com o texto "Excluir este evento? As presenças dele também serão apagadas." Depois de salvar ou excluir, chamar `revalidatePath('/', 'layout')`.
- [ ] **Passo 4: verificação.** No celular (375px), criar um evento com imagem, que aparece em `/eventos` e na página do evento. Editar a data para o passado: ele passa para "Anteriores". Excluir um evento com presenças: o placar recalcula.
- [ ] **Passo 5:** commit `feat: admin event management`.

### Task 9: Admin de pessoas e registro de presença

**Arquivos:**
- Criar: `src/app/admin/pessoas/page.tsx`, `src/app/admin/presenca/page.tsx` (escolher o evento), `src/app/admin/presenca/[eventId]/page.tsx`, `src/components/AttendanceForm.tsx` (client)
- Modificar: `src/lib/data/actions.ts`

**Interfaces:**
- Consome: `findSimilar`, `cleanDisplayName`, `slugify`, `uniqueSlug`
- Produz:
  - `createPerson(displayName: string, force?: boolean): Promise<{ person?: Person; similar?: Person[]; error?: string }>`. Se `!force` e houver `findSimilar`, retorna `similar` sem criar. Um conflito no índice único retorna `error: 'Já existe uma pessoa com esse nome.'`
  - `renamePerson(id: string, displayName: string): Promise<{ error?: string }>`, que mantém o slug
  - `deletePerson(id: string): Promise<void>`
  - `saveAttendance(eventId: string, personIds: string[]): Promise<void>`: deixa as presenças do evento exatamente iguais a `personIds` (apaga as que saíram e insere as novas)

- [ ] **Passo 1:** `/admin/pessoas` lista as pessoas com a busca, renomear em linha e excluir (`ConfirmButton`: "Excluir {nome}? Os bottons dessa pessoa serão apagados.").
- [ ] **Passo 2:** `/admin/presenca` lista os eventos, começando pelos mais recentes que já passaram ou são de hoje.
- [ ] **Passo 3:** `AttendanceForm` mostra a busca no topo, a lista de checkboxes grandes (alvo de 44px ou mais) com as presenças atuais já marcadas e um contador "12 marcados". O botão "+ nova pessoa" usa o texto da busca e chama `createPerson`. Se vier `similar`, mostrar "Você quis dizer: Jooh Cosplay?" com as opções [Marcar essa] e [Criar nova mesmo assim] (que chama `force=true`). A pessoa criada já entra marcada. O botão "Salvar presenças" fica fixo no rodapé e mostra "Presenças salvas ✓" ao concluir.
- [ ] **Passo 4: verificação.** No celular: marcar 3 pessoas e salvar. O placar e a página do evento mostram as 3. Desmarcar 1 e salvar: o placar cai. Tentar criar "jooh cosplay" com "Jooh Cosplay" já existente aparece a sugestão. "Criar nova mesmo assim" com o mesmo nome exato mostra o erro de nome repetido.
- [ ] **Passo 5:** commit `feat: people management and attendance`.

### Task 10: Visual e publicação

**Arquivos:**
- Modificar: `src/app/globals.css`, `src/app/layout.tsx`, componentes
- Criar: `README.md` (como rodar localmente, como criar as contas de admin, como fazer deploy)

- [ ] **Passo 1:** aplicar o tema festivo/cosplay (spec 8.5): paleta própria, tipografia legível, contraste AA. Mostrar à usuária para aprovar.
- [ ] **Passo 2 (precisa da usuária):** ela cria a conta na Vercel e importa o repositório (ou roda `vercel deploy`), configurando as duas variáveis de ambiente.
- [ ] **Passo 3: verificação em produção.** As 5 páginas públicas abrem pelo celular, o login do admin funciona, uma presença registrada aparece no placar e `pnpm test` continua passando.
- [ ] **Passo 4:** commit `docs: README and visual polish`.
