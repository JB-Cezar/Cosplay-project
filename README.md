# 🌸 Desfiles Cosplay Cuiabá

Site da comunidade de desfiles cosplay de Cuiabá. Mostra o calendário dos
desfiles, o placar anual de **bottons** (cada participante ganha um botton por
desfile) e a coleção de bottons de cada pessoa. As organizadoras têm uma área
restrita para cadastrar eventos, pessoas e registrar presenças.

## Páginas

| Rota | O que mostra |
| --- | --- |
| `/` | Próximos eventos, placar do ano e últimos desfiles |
| `/eventos` | Calendário do mês + lista de próximos e anteriores |
| `/eventos/[slug]` | Detalhes do evento, link do mapa e quem participou |
| `/placar` | Placar de bottons por ano (ou de todos os tempos) |
| `/pessoas/[slug]` | Coleção de bottons de uma pessoa |
| `/admin` | Área das organizadoras (login obrigatório) |

## Stack

- [Next.js](https://nextjs.org) 16 (App Router) + React 19 + TypeScript
- [Sass (SCSS)](https://sass-lang.com) com CSS Modules — cores em `src/styles/_tokens.scss` (veja "Como mudar o visual")
- [Supabase](https://supabase.com): Postgres com RLS, Auth (login das organizadoras) e Storage (imagens dos bottons)
- [Vitest](https://vitest.dev) para os testes da lógica (`src/lib/**/*.test.ts`)
- Hospedagem na [Vercel](https://vercel.com)

## Rodando localmente

Pré-requisitos: Node.js 20+ e npm.

```bash
npm install
cp .env.example .env.local   # depois preencha as duas variáveis (veja abaixo)
npm run dev                  # http://localhost:3000
npm test                     # roda os testes
```

Outros comandos úteis: `npm run lint`, `npm run build`.

### Variáveis de ambiente

| Variável | Onde encontrar no Supabase |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL (`https://<projeto>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API Keys → **publishable key** (`sb_publishable_...`) |

> ⚠️ Use **somente a chave publishable**. Nunca coloque a chave secreta
> (`sb_secret_...` / service role) no projeto nem na Vercel: as duas variáveis
> começam com `NEXT_PUBLIC_` e ficam visíveis no navegador. A segurança dos dados
> vem das políticas RLS do banco.

O arquivo `.env.local` não vai para o Git.

## Configurando o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. **Banco de dados:** abra o **SQL Editor**, cole o conteúdo de
   `supabase/migrations/0001_init.sql` e execute. Ele cria as tabelas
   (`events`, `people`, `participations`), as políticas RLS, os privilégios e o
   bucket público `badges` para as imagens dos bottons.
   O conteúdo de `0002_grants.sql` já está incluído no `0001` — não é preciso
   rodá-lo em projetos novos (ele só existe para bancos criados antes dessa
   correção; rodar de novo não faz mal).
   Depois rode também `supabase/migrations/0003_event_photos.sql`: ele cria a
   tabela `event_photos`, a coluna de capa e o bucket público `photos` das
   fotos dos eventos (pode ser executado mais de uma vez).
   Por fim rode `supabase/migrations/0004_photos_hardening.sql`: ele impede que
   a mesma foto seja registrada duas vezes e deixa só quem está logado listar
   os arquivos do bucket `photos` (as fotos continuam públicas pela URL). Projetos novos não precisam de
   nenhum dos dois, porque o `0001` já inclui o `0003` e o `0004`; em bancos
   antigos, rodar de novo não faz mal.
3. **Autenticação** (Authentication → Sign In / Providers):
   - desative **Allow new users to sign up** — ninguém cria conta pelo site;
   - desative **Allow anonymous sign-ins**.
4. **Contas das organizadoras:** em Authentication → Users → **Add user →
   Create new user**, crie as 3 contas com e-mail e senha, marcando
   **Auto Confirm User**. Cada organizadora entra em `/admin/login`.
5. Copie a URL do projeto e a chave publishable para o `.env.local`.

### Dados de demonstração (opcional)

Para ver as páginas com conteúdo, rode `supabase/seed-demo.sql` no SQL Editor.
Ele cria eventos e pessoas com o prefixo `[DEMO]` (slugs `demo-...`), com datas
relativas ao dia em que foi executado.

Para apagar tudo isso depois, rode `supabase/seed-demo-cleanup.sql` — ele remove
somente os registros de demonstração (as presenças são apagadas em cascata).

## Deploy na Vercel

1. Suba o repositório para o GitHub (ou GitLab/Bitbucket).
2. Na Vercel: **Add New… → Project**, importe o repositório (framework
   detectado: Next.js; não precisa mudar os comandos de build).
3. Em **Environment Variables**, cadastre `NEXT_PUBLIC_SUPABASE_URL` e
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` (a chave publishable) e clique em **Deploy**.
4. A cada `git push` na branch principal a Vercel publica uma nova versão.

Depois do deploy, confira pelo celular: as páginas públicas abrem, o login em
`/admin/login` funciona e uma presença registrada aparece no placar.

## Estrutura

```
src/app/          páginas (App Router), cada uma com seu .module.scss
src/styles/       cores, medidas e estilos globais (_tokens.scss, _mixins.scss, globals.scss)
src/components/   componentes visuais (calendário, placar, formulários…)
src/lib/          lógica pura testada (datas, placar, slugs, nomes) e acesso a dados
supabase/         migração SQL e scripts de dados de demonstração
```

## Como mudar o visual

O visual é escrito em **SCSS**. Cada parte do site tem seu próprio arquivo de estilo, ao lado do componente:
`EventCard.tsx` → `EventCard.module.scss`, `SiteFooter.tsx` → `SiteFooter.module.scss`, e assim por diante.

**Cores, fontes e medidas ficam num lugar só:** `src/styles/_tokens.scss`.

| O quê | Onde |
|---|---|
| Paleta (fundo, roxo, ciano, rosa, claro) | `src/styles/_tokens.scss` (`$cor-…`) |
| Espaçamentos, larguras, altura do cabeçalho | `src/styles/_tokens.scss` (`$esp-…`, `$largura-…`) |
| Botão "carimbo", foco, títulos com linhas | `src/styles/_mixins.scss` |
| Campos de formulário do admin | `src/styles/_forms.scss` |
| Estilos gerais (corpo da página, links) | `src/styles/globals.scss` |
| Telas de admin | `src/components/admin/admin.module.scss` |

**Para trocar uma cor:** mude o valor em `_tokens.scss` (por exemplo `$cor-rosa: #FF3DAE;`) e salve.
O site inteiro muda junto. Não escreva cores (`#…`) em outros arquivos: um teste reclama se alguém fizer isso.

**Regras do visual**

- O **roxo** é só para **fundo** (botões, faixa do topo, dias com evento). Ele não tem contraste para ser texto no fundo escuro.
- Texto vai em claro, ciano, rosa ou no cinza suave. Os pares de cor permitidos ficam em `$pares-contraste`, em `_tokens.scss`.
- Todo alvo de toque tem pelo menos 44 px.

**Depois de mexer, rode:**

```bash
npm test
```

Os testes conferem o contraste das cores (`src/styles/contrast.test.ts`), que não há cor fora de `_tokens.scss`
(`no-hex.test.ts`) e que nenhuma classe do Tailwind voltou (`no-tailwind.test.ts`).
