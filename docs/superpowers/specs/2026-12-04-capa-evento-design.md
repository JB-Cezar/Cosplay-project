# Imagem de capa do evento — design curto

**Por quê:** a capa hoje só pode ser uma foto do desfile, e fotos só entram a partir do dia do evento; eventos futuros ficam sempre com a flor 🌸.

## Decidido com a usuária (opção A)
- Campo próprio **"Imagem de capa"** no formulário do evento (criar/editar), aceito a qualquer momento (cartaz, panfleto).
- Fotos do desfile continuam liberadas só a partir do dia (galeria, "Fotos recentes" e carrossel só mostram fotos reais).
- Qual capa aparece: **foto marcada "Usar como capa" > imagem de capa > primeira foto do desfile > flor**.

## Abordagens
- **Escolhida (A):** coluna `events.cover_image` (texto, caminho no bucket público `badges`), mesmo fluxo do botton (reduz no navegador, valida no servidor, troca apaga a antiga, excluir evento apaga a imagem).
- Descartada (B): liberar fotos antes da data — o cartaz viraria "foto do desfile" na galeria, nas fotos recentes e no carrossel.

## Minhas decisões
- Lado maior até 1600 px (cartões e topo da página do evento).
- Caixa "Remover imagem de capa" quando já existe uma.
- Na tela de fotos do admin, o selo "Capa" só aparece numa foto quando ela é de fato a capa (escolhida, ou a primeira se não houver imagem de capa).
- Banco: `supabase/migrations/0005_event_cover_image.sql` (rodar no SQL Editor antes de usar o código novo).
