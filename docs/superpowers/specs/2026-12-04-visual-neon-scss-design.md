# Visual Neon no estilo Anime NYC, em SCSS — Design

Data: 2026-12-04
Status: aguardando aprovação

## 1. Intenção (o porquê)

O site já funciona: eventos, placar, admin, fotos dos desfiles e tema escuro.
A usuária quer que ele **pareça um site de evento de anime de verdade**. A
referência é o Anime NYC (animenyc.com), com a paleta **Neon / Cyberpunk** que
ela escolheu. Ela também quer que o visual fique em **SCSS**, para ser fácil
de editar no futuro: trocar uma cor, mexer num cartão, sem caçar classes
espalhadas pelo código.

## 2. Objetivos

- Reproduzir a **estrutura** do Anime NYC, adaptada ao grupo:
  - uma faixa no topo;
  - um cabeçalho com logo e menu em letras grossas;
  - um banner largo;
  - uma fileira de atalhos;
  - blocos O QUE / QUANDO / ONDE;
  - botões grandes e retos;
  - um rodapé de cor forte.
- Aplicar a paleta Neon da usuária em **todo o site**: páginas públicas e
  admin.
- Trocar o Tailwind por **SCSS**, com as cores e as fontes num só arquivo e um
  arquivo de estilo por componente.
- Manter o uso confortável no celular e o contraste legível.

## 3. Fora do escopo

- Mudar funcionalidades, dados, regras ou textos do site, exceto os rótulos
  novos da estrutura (ex.: "O QUE / QUANDO / ONDE", atalhos).
- Logo desenhado. O logo continua sendo texto estilizado até a usuária ter um.
- Copiar a marca, as imagens ou os textos do Anime NYC. Usamos só a ideia de
  estrutura.

## 4. O que seria um fracasso

- Texto difícil de ler no fundo escuro, como o roxo como cor de texto, que
  já falhou antes.
- Algum estilo que "vaza" e quebra outra página quando é editado.
- Perder algo que já funciona, como "Ver no mapa", a galeria, o envio de
  fotos, o placar com empates ou os 404 reais.
- A organizadora não conseguir mais usar o admin no celular com conforto.

## 5. Decisões da usuária

- Layout no estilo do Anime NYC, **opção A, "fiel ao Anime NYC"**:
  - blocos retos e linhas sólidas;
  - botões "carimbados" com sombra deslocada;
  - sem brilho neon.
- Paleta **Neon / Cyberpunk**:

  | Papel | Cor |
  |---|---|
  | fundo | `#10101C` |
  | roxo | `#7027F5` |
  | ciano | `#00D9FF` |
  | rosa | `#FF3DAE` |
  | claro | `#F5F5FA` |

- Vale para **o site todo**, incluindo o admin.
- SCSS organizado com **um arquivo de estilo ao lado de cada componente**
  (CSS Modules, `*.module.scss`) e um arquivo central de cores e fontes. O
  Tailwind sai do projeto.

## 6. Abordagens consideradas (organização do SCSS)

| Abordagem | Prós | Contras |
|---|---|---|
| **1. CSS Modules por componente + tokens centrais** (escolhida) | Cada estilo fica ao lado do seu componente; uma cor muda num lugar só; um estilo não vaza para outro | Mais arquivos pequenos |
| 2. SCSS global numa pasta, com BEM | Tudo numa pasta | Nomes globais podem colidir; mexer num afeta outro sem aviso |
| 3. SCSS + Tailwind juntos | Menos reescrita | Dois sistemas para aprender e manter, o contrário do objetivo |

## 7. Design

### 7.1 Organização dos arquivos

```
src/styles/
  _tokens.scss     # as 5 cores, papéis (fundo, texto, destaque…), fontes, espaçamentos, raios
  _mixins.scss     # botão-carimbo, título com linhas laterais, foco visível, "só para leitor de tela"
  globals.scss     # reset leve, corpo, links, foco global; importado em app/layout.tsx
src/components/EventCard.tsx
src/components/EventCard.module.scss   # e assim para cada componente/página
```

- Cada componente e cada página com estilo próprio ganha um
  `Nome.module.scss` ao lado. As páginas usam `page.module.scss` na própria
  pasta.
- Os módulos usam `@use '@/styles/tokens' as *` (ou caminho relativo) para
  pegar as cores. **Nenhum hex fica fora de `_tokens.scss`.**
- Os tokens também ficam disponíveis como variáveis CSS (`--cor-fundo` etc.)
  em `:root`, para o que precisa ser trocado em tempo de execução.
- Nomes de variáveis em português claro (`$cor-rosa`, `$cor-texto-suave`),
  porque quem vai editar é a usuária. Isso vale só para o SCSS; os
  identificadores de código continuam em inglês.
- O Tailwind (`tailwindcss`, `@tailwindcss/turbopack`, a regra no
  `next.config.ts`, o `@theme` do `globals.css`) é removido no fim, quando
  nenhuma classe utilitária restar. O pacote `sass` entra como dependência.

### 7.2 Paleta e uso das cores

| Papel | Cor | Uso |
|---|---|---|
| fundo | `#10101C` | fundo da página |
| superfície | derivada do fundo, um pouco mais clara (ex.: `#1A1830`) | cartões, tabelas, campos |
| texto | `#F5F5FA` | texto principal |
| texto suave | derivada do claro com opacidade/tonalidade, contraste ≥ 4.5:1 | datas secundárias, legendas |
| roxo `#7027F5` | **só como fundo** (faixa do topo, botões primários) com texto claro | nunca como cor de texto |
| ciano `#00D9FF` | links, datas, linhas do cabeçalho, foco visível, sombra do botão | |
| rosa `#FF3DAE` | títulos de seção, linhas laterais dos títulos, botão secundário (texto escuro), rodapé | |
| erro/sucesso | tons claros legíveis no fundo escuro (mantidos do tema atual) | mensagens |

- Todo par texto/fundo deve passar 4.5:1, e bordas de campo 3:1.

### 7.3 Tipografia

- Títulos, menu, botões e números do placar: uma fonte display grossa em
  caixa alta, **Russo One** via `next/font/google`.
- Texto corrido: **Nunito**, que já está no projeto.
- Baloo 2 sai.

### 7.4 Estrutura das páginas públicas

1. **Faixa do topo** (fundo roxo, texto claro, caixa alta, pequena)
   - Mostra "Próximo desfile • {nome} • {data}", com link para o evento.
   - Sem evento futuro, mostra o nome do site.
2. **Cabeçalho**
   - Logo em texto display: "Desfiles" em rosa, "Cosplay" em ciano, o resto
     em claro.
   - Menu Início / Eventos / Placar.
   - No celular, o menu vira um botão ☰ que abre uma lista. O botão tem
     `aria-expanded` e o menu fecha com Esc. A partir de ~768 px, os links
     ficam em linha.
   - Linha ciano de 2 px embaixo.
   - Fica fixo no topo ao rolar.
3. **Página inicial**
   - **Banner** largo:
     - Mostra fotos do último desfile com fotos. Usa a capa e até ~5 fotos
       desse evento, passando sozinho a cada ~5 s.
     - Tem setas e bolinhas. A troca automática pausa no hover e no foco, e
       fica desligada com `prefers-reduced-motion`.
     - Título por cima, com degradê escuro embaixo.
     - Sem fotos no site: um banner estático com degradê roxo→ciano e o nome
       do site como `h1`.
     - Só um `h1` por página, regra que já vale hoje.
   - **Atalhos**: uma fileira com ícone + rótulo: Eventos, Placar, Fotos. "Fotos"
     leva à faixa de fotos recentes.
   - **O QUE / QUANDO / ONDE** do próximo evento:
     - cada bloco tem ícone e título rosa entre linhas laterais;
     - O QUE: nome e descrição curta;
     - QUANDO: data e hora em ciano, display;
     - ONDE: local, endereço e botão rosa "Ver no mapa";
     - botão roxo "Ver evento";
     - no celular os blocos empilham, a partir de ~768 px ficam em 3 colunas;
     - sem evento futuro, uma mensagem amigável no lugar.
   - Demais próximos eventos em cartões, se houver mais de um.
   - **Fotos recentes**: faixa de miniaturas com borda roxa, com os mesmos
     dados de hoje.
   - **Placar do ano**: top 10 em tabela de linhas, posição em ciano display,
     botão "Ver placar completo".
   - **Últimos eventos**: cartões verticais com capa e o botton como broche
     (o card atual, reestilizado).
4. **Cartão de evento**
   - Mantém a estrutura atual: capa 4:3, degradê com 🌸 quando não há capa,
     botton como broche, nome, data, local e "Ver no mapa" fora do link.
   - Visual novo: bordas retas e borda sólida.
5. **Eventos** (`/eventos`): título display, calendário e listas com o novo
   visual. A navegação do calendário usa botões-carimbo.
6. **Evento** (`/eventos/[slug]`)
   - Capa grande no topo.
   - O QUE / QUANDO / ONDE no mesmo formato da página inicial.
   - Galeria e lightbox com o novo visual.
   - Lista de participantes e aviso de remoção de foto, como hoje.
7. **Placar** e **Pessoa**: abas e tabela com o novo visual; os bottons da
   coleção em grade.
8. **Rodapé**
   - Fundo rosa, texto escuro display: "Desfiles Cosplay Cuiabá ✨".
   - Abaixo, uma linha pequena com o link "Área das organizadoras" para
     `/admin`.
9. **404 e erro**: no novo visual, com botão-carimbo "Voltar ao início".

### 7.5 Admin

- Mesmo cabeçalho, mesmas cores e mesmos botões-carimbo.
- Prioridade é praticidade no celular:
  - formulários com campos grandes, rótulos legíveis e foco ciano visível;
  - tabelas/listas simples;
  - a barra fixa "Salvar presenças" continua fixa.
- Sem banner nem atalhos. Não aparece a faixa de próximo desfile; no lugar
  dela, "Área das organizadoras".

### 7.6 Botão-carimbo (mixin)

- Fundo sólido e borda de 2 px na cor do fundo da página.
- Sombra deslocada de 3 px × 3 px sem desfoque: ciano no botão roxo, claro no
  botão rosa.
- Caixa alta em display e altura mínima de 44 px.
- Ao pressionar, o botão desloca 3 px e a sombra some, simulando um carimbo.
- Desabilitado: opacidade reduzida e sem sombra.

### 7.7 Preservar

- Tudo o que já está nos testes e nas regras:
  - Cache Components;
  - os 404 reais pelo proxy;
  - nenhum `loading.tsx` acima de `[slug]`;
  - "Ver no mapa" fora do `<Link>`;
  - alvos de toque ≥ 44 px;
  - foco visível que não é cortado por `overflow`;
  - textos em pt-BR.
- A mudança é **só de apresentação**: nenhuma regra de dados, ação de
  servidor ou consulta muda. Exceções:
  - a página inicial passa a ler as fotos do evento do banner, com as funções
    de `photos.ts` que já existem;
  - a página inicial e a do evento leem o próximo evento para a faixa do topo
    e para O QUE / QUANDO / ONDE.

## 8. Decisões do construtor (podem ser revistas)

- **Russo One** como fonte display, por ser grossa, geométrica e de
  licença livre. A usuária pode trocar depois em `_tokens.scss`.
- Superfície `#1A1830` e texto suave derivados da paleta, porque a paleta da
  usuária não tem essas cores.
- O roxo nunca é usado como texto, por contraste.
- Atalhos: Eventos, Placar, Fotos. Não há uma página só de "Bottons", então o
  atalho não existe.
- O banner usa as fotos do último desfile com fotos, que é o mesmo critério
  do destaque de hoje.
- O link discreto "Área das organizadoras" fica no rodapé.
- O menu vira ☰ no celular, como no Anime NYC.
- Migração em etapas: base SCSS e tokens primeiro, depois componentes, depois
  páginas públicas, depois admin, e por fim a remoção do Tailwind. O site
  continua funcionando a cada etapa.
- O admin tem cabeçalho e rodapé próprios dentro do `app/admin/layout.tsx`.
  O layout público fica num grupo de rotas, ou é escolhido pelo caminho; a
  decisão é do plano, com a mesma aparência.
- A faixa "Próximo desfile" usa leitura cacheada dentro de Suspense. Se a
  leitura falhar, ela mostra o nome do site, para que 404 e páginas de erro
  sempre apareçam.
- As cores das medalhas (ouro, prata, bronze) e do botton também ficam em
  `_tokens.scss`, ajustadas ao fundo novo.
- O atalho "Fotos" some quando o site ainda não tem fotos.
- Âncoras como `#fotos` ganham `scroll-margin-top` para não ficarem embaixo do
  cabeçalho fixo.
- O menu ☰ fecha ao trocar de página.

## 9. Em aberto

- Nome e logo do site, que continua "Desfiles Cosplay Cuiabá" em texto
  estilizado.
- Depende da migração `0004` aplicada no Supabase. O envio de fotos precisa
  dela; o visual não.
