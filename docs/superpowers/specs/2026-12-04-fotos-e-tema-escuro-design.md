# Fotos dos desfiles + tema escuro — Design

Data: 2026-12-04
Status: rascunho para aprovação
Base: site já construído (ver `2026-12-04-desfiles-cosplay-design.md`), branch `feat/site`.

## 1. Intenção (o porquê)

A usuária olhou sites de eventos de cosplay (Anime NYC, Comicpalooza, Indonesia
Anime Con, Otakuthon). O que mais chamou atenção foi a **quantidade de fotos**:
das pessoas fantasiadas e dos eventos. Ela quer que o site do grupo tenha essa
mesma vida. Também quer que as cores sejam as do grupo: **roxo em tons escuros
e azul**.

## 2. Objetivos

- Trocar o tema claro rosa por um **tema escuro em roxo e azul** no site
  inteiro, incluindo o admin.
- **Fotos de cada desfile**: depois do evento, as organizadoras sobem um álbum
  pelo admin (várias fotos de uma vez, pelo celular).
- A página do evento ganha uma **foto de capa** e uma **galeria**. Tocar numa
  foto abre a foto em tela cheia, com navegação entre elas.
- A **página inicial ganha um banner grande** com foto do desfile mais recente
  que tiver fotos, além de uma faixa "Fotos recentes".
- Os **cards de evento mostram a capa**. Sem fotos, aparece um fundo padrão.
- As organizadoras podem **escolher a capa** e **apagar qualquer foto**, por
  exemplo quando alguém pedir para tirar a sua.
- Continuar com **custo zero**: as fotos ficam no Supabase Storage, plano grátis
  com 1 GB.

## 3. Fora do escopo

- Foto de perfil de cada cosplayer e marcar pessoas nas fotos (fica para
  depois).
- Envio de fotos pelo público. Só as organizadoras enviam.
- Vídeos.
- Categorias de evento (Anime, Games…) e expansão para "todo o Brasil": o site
  continua sendo o ciclo de desfiles das organizadoras em Cuiabá.
- Painel de uso de armazenamento.

## 4. O que seria um fracasso

- Subir as fotos de um desfile ser lento ou travar no celular, fazendo as
  organizadoras desistirem.
- O site ficar pesado no celular por causa de fotos grandes.
- Foto de alguém ficar no ar depois de a pessoa pedir para tirar, por falta de
  um jeito fácil de apagar.
- Fotos publicadas com a localização GPS do celular embutida.
- Perder a legibilidade: o texto sobre foto ou sobre fundo escuro precisa
  manter contraste AA.

## 5. Restrições

- Supabase plano grátis: 1 GB de Storage. Uma foto deve ocupar cerca de 300 KB
  no total, somando versão grande e miniatura. Isso dá cerca de 3.000 fotos.
- O limite de corpo das Server Actions é 3 MB. Por isso as fotos **não passam
  pelo servidor do Next**: vão direto do navegador para o Supabase Storage,
  usando a sessão da organizadora logada.
- As regras atuais de segurança continuam: leitura pública e escrita só para
  quem está logado (RLS + políticas do Storage); toda Server Action começa com
  `requireAdmin()`.
- Interface em pt-BR, mobile-first, contraste WCAG AA.

## 6. Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| **1. Supabase Storage (o mesmo dos bottons)**, escolhida | Sem conta nova, custo zero, mesmas regras de segurança | 1 GB no plano grátis (cerca de 3.000 fotos) |
| 2. Serviço de imagens à parte (Cloudinary) | Mais espaço, otimização automática | Mais uma conta e uma configuração para manter |
| 3. Link para álbum no Google Fotos/Drive | Nenhum trabalho no site | As fotos não aparecem no site e o visual desejado não acontece |

A usuária escolheu a abordagem 1.

## 7. Decisões da usuária

- Fotos **dos desfiles** (opção A). Fotos por pessoa ficam para depois.
- Armazenamento no Supabase Storage.
- Cores do grupo: roxo escuro e azul.

## 8. Design

### 8.1 Tema escuro

Os tokens em `src/app/globals.css` (`@theme`) passam a ser estes. O
construtor pode ajustar tons para atingir contraste AA:

| Token | Uso | Valor inicial |
|---|---|---|
| fundo | página | `#140F24` (roxo quase preto) |
| superfície | cards, tabelas, formulários | `#221A3D` |
| borda | linhas e contornos | `#3A2F63` |
| texto | texto principal | `#F5F3FF` |
| texto suave | datas, legendas | `#B8B0D9` |
| destaque | botões e links principais | `#7C3AED` (roxo vivo) |
| detalhe | links secundários, foco, dias no calendário | `#38BDF8` (azul) |
| botton | contagem de bottons | violeta claro |
| medalhas | ouro, prata e bronze no placar | mantidas, ajustadas ao fundo escuro |

- `color-scheme: dark`.
- As fontes continuam as mesmas (Baloo 2 nos títulos, Nunito no texto).
- O cabeçalho usa um degradê de roxo para azul.

### 8.2 Dados

Migração nova `supabase/migrations/0003_event_photos.sql`. Ela é idempotente e
não tem nenhum `drop` de tabela.

```
event_photos
  id          uuid pk default gen_random_uuid()
  event_id    uuid not null references events(id) on delete cascade
  path        text not null      -- objeto grande no bucket "photos"
  thumb_path  text not null      -- miniatura no bucket "photos"
  width       int  not null      -- da versão grande (para layout sem "pulo")
  height      int  not null
  created_at  timestamptz default now()

events
  + cover_photo_id uuid null references event_photos(id) on delete set null
```

- Índice em `event_photos(event_id, created_at)`.
- RLS ligado: `select` para `anon, authenticated`, escrita só `authenticated`.
  GRANTs explícitos, como na 0002.
- Bucket público `photos`, com `file_size_limit` de 2 MB e
  `allowed_mime_types` `image/webp, image/jpeg`. Políticas de escrita no
  Storage só para `authenticated` com `bucket_id = 'photos'`.
- Caminhos dos objetos: `{eventId}/{uuid}.webp` e `{eventId}/{uuid}-thumb.webp`.
  O uuid é gerado no navegador.
- **Capa efetiva** = `cover_photo_id` se definido, senão a foto mais antiga
  do evento, senão nenhuma.

### 8.3 Envio de fotos (admin)

Tela nova: `/admin/eventos/[id]/fotos`. Ela é acessada por um link "Fotos" na
lista de eventos e na edição do evento.

1. A organizadora toca em "Adicionar fotos" e escolhe várias (até 30 por vez)
   com `<input type="file" accept="image/*" multiple>`.
2. Para cada foto, o navegador:
   - decodifica a imagem respeitando a orientação EXIF;
   - gera a **versão grande** (maior lado 1600 px, WebP com qualidade 0,82;
     se o navegador não gerar WebP, usa JPEG com qualidade 0,85);
   - gera a **miniatura** (maior lado 480 px, mesma regra);
   - ao redesenhar no canvas, **remove os metadados**, incluindo o GPS.
3. O envio vai direto do navegador para o bucket `photos`, com o cliente
   Supabase do navegador (sessão da organizadora). São no máximo 3 envios ao
   mesmo tempo, com uma barra de progresso "12 de 30".
4. A cada lote concluído, uma Server Action
   `addEventPhotos(eventId, photos: {path, thumbPath, width, height}[])`:
   - chama `requireAdmin()` primeiro;
   - confere que o evento existe;
   - confere que todo `path` começa com `{eventId}/` e termina em
     `.webp`/`.jpg`;
   - insere as linhas;
   - chama `refreshPublic()`.
5. Falhas por foto aparecem na lista ("3 fotos não foram enviadas — tentar de
   novo") sem perder as que deram certo. Fotos que o navegador não consegue
   abrir (por exemplo HEIC em alguns Androids) são listadas como "formato não
   suportado".
6. A grade de fotos do evento no admin oferece, em cada foto:
   - **"Usar como capa"**: Server Action `setEventCover(eventId, photoId)`;
   - **"Apagar"**: Server Action `deleteEventPhoto(photoId)`, que apaga a linha
     e os dois objetos e pede confirmação "Apagar esta foto do site?".
   - Ambas chamam `requireAdmin()` primeiro e depois `refreshPublic()`.
7. Excluir um evento também apaga todas as fotos dele no Storage, além da
   linha, que já sai em cascata.

### 8.4 Páginas públicas

- **Início**
  - **Banner**: a capa efetiva do evento passado mais recente que tiver
    fotos, em largura total. Tem um degradê escuro por baixo do texto, com o
    nome do evento, a data e o botão "Ver fotos".
    - Sem nenhuma foto no site, o banner mostra o degradê roxo e azul com o
      título do site.
  - **Faixa "Fotos recentes"**: as 8 miniaturas mais recentes do site. Cada
    uma leva para o evento dela.
  - Em seguida, como hoje: os próximos eventos, o top 10 e os últimos
    desfiles.
- **Cards de evento**, no início e em `/eventos`: mostram a capa efetiva
  (miniatura) no topo. Sem foto, mostram um fundo degradê com 🌸.
- **Página do evento**
  - A capa no topo.
  - A galeria em grade: 2 colunas no celular e 3 ou 4 no computador. As
    miniaturas carregam sob demanda (`loading="lazy"`), com proporção fixa
    usando `width`/`height`.
  - **Visualizador em tela cheia** (lightbox): abre ao tocar numa foto e mostra
    a versão grande, com anterior/próxima, arrastar para os lados no celular,
    Esc para fechar, setas do teclado e um contador "5 / 23".
  - Texto alternativo: "Foto do desfile {nome do evento}". Nenhum nome de
    pessoa.
  - Fica abaixo da galeria: "Quer tirar uma foto sua do site? Fale com as
    organizadoras."
- O **placar** e a página da pessoa não mudam, só o tema.

### 8.5 Leitura e cache

- Novas leituras em `src/lib/data/cached.ts`, com a mesma tag `public-data`
  e `cacheLife('minutes')`:
  - `getEventPhotos(eventId)`;
  - `getRecentPhotos(limit)`;
  - capas efetivas por evento, que podem vir junto em `getAllEvents()` ou numa
    leitura `getCovers()`.
- A URL pública de cada objeto é montada sem rede, como `badgeUrl`:
  `photoUrl(path)`.
- As imagens usam `<img>` simples, com `width`/`height`, `loading="lazy"` e
  `decoding="async"`. Não usar o otimizador de imagens da Vercel, que tem cota
  no plano grátis.

## 9. Decisões do construtor (podem ser revisadas)

- Duas versões por foto: 1600 px para o visualizador e 480 px para as grades.
  Total de cerca de 300 KB, o que dá cerca de 3.000 fotos no 1 GB grátis.
- Envio direto do navegador ao Storage, para não esbarrar no limite de 3 MB
  das Server Actions.
- No máximo 30 fotos por vez e 3 envios simultâneos, para não travar celulares
  modestos.
- A capa padrão é a foto mais antiga. A organizadora pode trocar.
- O banner da home usa o evento passado mais recente que tiver fotos. Não é um
  carrossel.
- Remoção de metadados (GPS) no redesenho do canvas.
- O pedido para tirar foto é resolvido pelas organizadoras, que apagam a foto
  pelo admin. Não há formulário público.

### 9.1 Decisões tomadas após a revisão do construtor

- **Cards de evento:** passam a ser verticais, com a capa no topo e o nome, a
  data, o local e "Ver no mapa" embaixo. Se o evento tiver imagem de botton,
  ela aparece como um pequeno broche redondo sobreposto ao canto da capa. A
  coleção de bottons na página da pessoa (`BadgeGrid`) não muda: continua
  mostrando os bottons.
- **Fotos só em eventos de hoje ou passados** (fuso Cuiabá), a mesma regra da
  presença. Isso vale na tela e na Server Action. Assim, banner e faixa nunca
  mostram evento futuro.
- **Ordem da faixa "Fotos recentes":** pela data do evento (mais recente
  primeiro) e depois pela data de envio. Assim ela concorda com o banner,
  mesmo quando o álbum de um evento antigo é enviado atrasado.
- **Apagar foto:** a linha e os objetos são apagados na hora, e o site para de
  listar a foto assim que o cache é invalidado. As fotos são enviadas com
  `cacheControl` de 1 hora. Uma cópia já aberta no navegador de alguém ou no
  CDN pode durar alguns minutos, e isso é aceitável. O texto de confirmação
  avisa: "A foto sai do site em alguns minutos."
- **Apagar a foto que é capa:** a capa volta automaticamente para a foto mais
  antiga. A tela de fotos mostra um selo "Capa" na foto atual, então a mudança
  fica visível.
- **Migração 0003:** aplicada à mão no SQL Editor do Supabase, como as
  anteriores. O README é atualizado.

## 10. Em aberto

- Nenhum que bloqueie. Se o grupo tiver um Instagram ou outro contato
  público, ele pode entrar no texto "Fale com as organizadoras".
