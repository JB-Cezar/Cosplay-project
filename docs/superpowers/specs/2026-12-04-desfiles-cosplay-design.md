# Desfiles Cosplay Cuiabá — Design

Data: 2026-12-04
Status: rascunho para aprovação

## 1. Intenção (o porquê)

Três organizadoras de desfiles cosplay em Cuiabá decidiram entregar um botton
como "insígnia" a quem participa de cada desfile que elas organizam. O ciclo de
eventos fecha todo ano com um encontro de Natal. Se tudo correr bem, quem mais
participou recebe uma premiação bônus, como reconhecimento a quem ajuda a manter
o hobby ativo na cidade.

O site serve para:
- divulgar os próximos desfiles (data e local);
- mostrar a história dos desfiles e dos bottons;
- tornar visível o reconhecimento por meio de um placar de quem tem mais bottons.

## 2. Objetivos

- **Vitrine pública** dos eventos: próximos e passados, cada um com seu botton.
- **Calendário** dos próximos eventos, com local e link para o mapa.
- **Placar** público com as pessoas ordenadas pela quantidade de bottons.
- **Página de admin** para as organizadoras cadastrarem eventos e pessoas e
  marcarem quem participou de cada evento.
- Uso confortável no **celular**, que é onde o público e as organizadoras vão
  abrir o site.
- **Custo zero** no volume esperado (dezenas de eventos e centenas de pessoas).

## 3. Fora do escopo (por enquanto)

- Contas de participantes, login de cosplayers e check-in por QR code.
- Instagram ou qualquer outro dado de contato das pessoas.
- Notificações, e-mails e integração com WhatsApp.
- Domínio próprio. Vai usar o subdomínio gratuito `*.vercel.app`, e dá para
  adicionar um domínio depois.

## 4. O que seria um fracasso

- As organizadoras acharem trabalhoso registrar presença e pararem de usar.
  Marcar a presença de um evento precisa levar poucos minutos no celular.
- O placar mostrar a mesma pessoa duplicada ("Ana" e "Ana S.") ou contagens
  erradas.
- Expor dados pessoais além do nome de exibição.
- Gerar custo mensal.

## 5. Restrições

- As organizadoras não são técnicas: tudo precisa ser operável pela interface.
- Interface em português do Brasil.
- Sem servidor próprio para manter.

## 6. Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| **1. Site na Vercel + Supabase (banco, login, imagens)** — **escolhida** | Grátis nesse volume, nada para manter, login pronto e seguro, dados exportáveis | Depende de dois serviços externos (com baixo risco: dá para exportar tudo) |
| 2. Servidor próprio / servidor local em casa | Controle total | Exige um computador ligado 24 h, backup manual, exposição na internet e/ou custo mensal |
| 3. Planilha do Google como "banco" | O mais simples de construir | Editar no celular é desconfortável; não é a página de admin que elas querem |

A usuária escolheu a abordagem 1 depois de considerar o servidor local.

## 7. Decisões tomadas pela usuária

- Site público com vitrine de eventos, calendário com locais e placar de bottons.
- O placar mostra só o nome da pessoa, sem Instagram.
- O placar é por ano, com uma aba extra de "todos os tempos".
- A presença é registrada por uma página de admin.
- Hospedagem: Vercel + Supabase.

## 8. Design

### 8.1 Páginas públicas

1. **Início (`/`)**
   - Próximos eventos: os próximos 3, com data, nome, local e link "ver no mapa".
   - Top 10 do placar, com link "ver placar completo".
   - Os últimos eventos realizados, com a imagem do botton.
2. **Calendário (`/eventos`)**
   - Visão de mês navegável, com dias de evento marcados, e uma lista dos
     próximos eventos logo abaixo, que é a visão principal no celular.
   - Também lista os eventos passados.
3. **Evento (`/eventos/[slug]`)**
   - Nome, data e hora, local (nome e endereço), botão "abrir no Google Maps",
     descrição, imagem do botton.
   - Se o evento já passou: lista de quem participou, com links para a página
     de cada pessoa.
4. **Placar (`/placar`)**
   - **Por ano** (decisão da usuária): o padrão é o ano atual. Cada ano é um
     ciclo de janeiro a dezembro, fechado pelo encontro de Natal, e só contam
     os bottons de eventos daquele ano. Um seletor mostra os anos anteriores.
   - Uma aba "Todos os tempos" soma os bottons de todos os anos.
   - O top 10 da página inicial usa o ano atual.
   - Lista ordenada por número de bottons, do maior para o menor.
   - Empates dividem a mesma posição (1, 2, 2, 4), e dentro do empate a ordem
     é alfabética.
   - Pessoas com 0 bottons não aparecem.
5. **Pessoa (`/pessoas/[slug]`)**
   - Nome, total de bottons e a "coleção": os bottons ganhos (imagem e nome
     do evento), em ordem de data.

### 8.2 Admin (`/admin`)

- Login por e-mail e senha (Supabase Auth). **Não existe cadastro público**:
  as contas das três organizadoras são criadas uma vez, na configuração.
- **Eventos**: criar, editar e excluir. Campos: nome, data, hora (opcional),
  nome do local, endereço, link do mapa (opcional; se vazio, o link é gerado a
  partir do endereço), descrição (opcional), imagem do botton (upload).
- **Pessoas**: criar, editar e excluir. Campo: nome de exibição, que precisa
  ser único (sem diferenciar maiúsculas). Excluir uma pessoa apaga as presenças
  dela.
- **Registrar presença** (a tela mais importante):
  - Escolhe o evento e vê a lista de pessoas com caixas de marcar e uma busca
    por nome.
  - Um botão "+ nova pessoa" cadastra alguém ali mesmo e já marca a presença.
  - Antes de criar, se existir um nome parecido, o sistema avisa para evitar
    duplicatas.
  - Salvar grava as presenças marcadas e desmarcadas.
- Todas as telas de admin são pensadas para o celular primeiro.

### 8.3 Dados

```
events
  id            uuid pk
  slug          text unique        -- gerado do nome + data
  name          text not null
  starts_at     date not null
  start_time    time null
  venue_name    text not null
  address       text not null
  map_url       text null
  description   text null
  badge_image   text null          -- caminho no Supabase Storage
  created_at    timestamptz

people
  id            uuid pk
  slug          text unique
  display_name  text not null      -- único (case-insensitive)
  created_at    timestamptz

participations
  event_id      uuid fk -> events  on delete cascade
  person_id     uuid fk -> people  on delete cascade
  primary key (event_id, person_id)
```

- 1 participação = 1 botton.
- Segurança (Row Level Security): leitura pública de todas as tabelas; escrita
  só para usuários autenticados (as organizadoras).
- Imagens dos bottons ficam num bucket público do Supabase Storage.

### 8.4 Tecnologia

- Next.js (App Router) + TypeScript + Tailwind CSS.
- Supabase: Postgres, Auth e Storage, no plano grátis.
- Hospedagem na Vercel, plano grátis.
- As páginas públicas são revalidadas quando o admin salva algo, então
  aparecem atualizadas sem demora.

### 8.5 Visual

- Tema festivo e cosplay (inspirado nos 🌸✨ das organizadoras), legível,
  mobile-first. A identidade visual fica para o construtor propor, e a usuária
  aprova.

## 9. Decisões do construtor (podem ser revisadas)

- Uma pessoa é cadastrada uma única vez e escolhida de uma lista, para evitar
  duplicatas no placar.
- O nome no placar é o nome de exibição que a pessoa prefere (pode ser um nome
  artístico), não necessariamente o nome completo.
- Critério de empate e regra de ocultar quem tem 0 bottons, conforme 8.1.
- O encontro de Natal é um evento como os outros e também dá botton.
- "Próximo" ou "passado" é decidido pela data do evento no fuso
  `America/Cuiaba`: um evento de hoje ainda conta como próximo.
- As contas de admin são criadas pelo construtor junto com a usuária, no
  painel do Supabase, durante a configuração inicial.
- O link do mapa é gerado pelo Google Maps a partir do endereço; não há mapa
  embutido nem chave de API.

## 10. Em aberto

- Nome e logo do site. Não bloqueiam o início: dá para começar com
  "Desfiles Cosplay Cuiabá" e trocar depois.
