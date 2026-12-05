# Pódio na página inicial — design curto

**Por quê:** a pessoa organizadora quer destacar os 3 primeiros do ano na página inicial e deixar a lista completa só na página Placar.

## Decidido com a usuária
- **Contagem de empate "sem pular número"** (1º, 2º, 2º, 3º) — vale no site todo (pódio e página Placar).
- **Pódio** no lugar da tabela da página inicial: degraus 2º (esquerda), 1º (meio, mais alto), 3º (direita). Cada degrau lista todos os nomes daquela posição, com a quantidade de bottons; nome leva para a página da pessoa.
- Só aparecem degraus que têm alguém; ano sem bottons mostra "Ainda ninguém tem bottons neste ano".
- "Ver placar completo" continua embaixo do pódio.
- Página Placar: tabela completa, incluindo os 3 primeiros.

## Abordagens
- **Escolhida:** contagem densa dentro de `rank()` + helper puro `podiumSteps(rows)` + componente `Podium`. Uma regra de contagem só, testada.
- Descartada: contar diferente só no pódio — pódio e placar se contradiriam.
- Descartada: sempre 3 nomes com desempate alfabético — a usuária quer que empatados dividam o degrau.

## Fica a critério de quem constrói (minhas decisões)
- No celular os degraus ficam lado a lado (nomes quebram linha); ordem de leitura para leitor de tela é 1º, 2º, 3º (a ordem visual 2-1-3 é só CSS).
- Cores dos degraus: borda/detalhe em ouro, prata e bronze (tokens existentes); texto claro sobre superfície.
- Fora do escopo: foto de perfil no pódio.
