---
slug: xadrez-xeque-e-xeque-mate
titulo: Xeque e xeque-mate
---

# Xeque e xeque-mate

**Xeque** é o ataque ao rei. **Xeque-mate** é o xeque sem saída, que acaba a partida. Dar o mate é o objetivo do jogo.

Quem leva um xeque precisa resolvê-lo antes de qualquer outra coisa.

Vamos em três partes: como sair do xeque, o que é o mate e os empates.

## 1. Como sair do xeque

O rei está em **xeque** quando uma peça adversária o ataca. Quem está em xeque precisa resolver na hora. Só há três jeitos:

1. **Capturar** a peça que ataca.
2. **Bloquear** o caminho, colocando uma peça no meio.
3. **Fugir** com o rei para uma casa segura.

Neste diagrama, a torre preta ataca o rei branco:

```xadrez
4r2k/8/8/8/8/8/3B4/4K3 w - - 0 1
setas: e8e1 d2e3
```

Aqui, o bispo pode bloquear em e3. O rei também pode sair da coluna.

Quando receber um xeque, pergunte sempre nesta ordem:

1. Posso **capturar** quem me ataca, sem perder algo maior?
2. Posso **bloquear** com uma peça que eu queria mesmo desenvolver (tirar do lugar inicial)?
3. Se não, para onde o rei vai com mais segurança?

Essa ordem existe por um motivo: mover o rei tira o direito ao roque.

## 2. O xeque-mate

Se nenhum dos três jeitos funciona, é **xeque-mate** e a partida acaba.

Este é um exemplo de mate:

```xadrez
3R2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1
setas: d8g8
```

É o **mate do corredor**: a torre ataca pela última fileira e os próprios peões prendem o rei.

Dar xeque por dar pode ajudar o adversário: ele sai do xeque com um lance útil, e a sua peça ficou no lugar errado. Um bom xeque **ganha algo**: uma peça, um tempo (um lance de vantagem) ou o próprio mate.

## 3. Os empates

**Empate** é quando ninguém ganha. Se quem deve jogar **não está em xeque**, mas não tem nenhum lance possível, é o **afogamento**, e a partida empata.

> ⚠️ Cuidado com o afogamento quando estiver ganhando.

A partida também empata por acordo, quando a mesma posição se repete três vezes, quando ninguém tem peças para dar mate, ou quando passam 50 lances de cada lado sem captura nem movimento de peão.

## Para lembrar

- Xeque: capture, bloqueie ou fuja.
- Sem saída, é xeque-mate.
- Sem lance e sem xeque, é empate.

# Exercícios

## casas
P: O rei está em xeque. Para quais casas ele pode fugir?
Posição: 4r2k/8/8/8/4K3/8/8/8 w - - 0 1
R: d3 d4 d5 f3 f4 f5

## xadrez
P: Você está em xeque. Capture a torre que ataca o rei.
Posição: 6k1/5ppp/8/8/8/8/3B1PPP/4r1K1 w - - 0 1
R: Bxe1

## xadrez
P: Dê xeque-mate em um lance.
Posição: 6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1
R: Td8#

## xadrez
P: Uma torre já prende o rei. Dê o mate com a outra.
Posição: 4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1
R: Tb8#

## xadrez
P: O seu rei ajuda. Dê o mate com a dama.
Posição: 6k1/8/6K1/8/8/8/8/3Q4 w - - 0 1
R: Dd8#

## quiz
P: É a vez das pretas. O que aconteceu?
Posição: 7k/5Q2/6K1/8/8/8/8/8 b - - 0 1
- [x] Empate por afogamento
- [ ] Xeque-mate
- [ ] Xeque
- [ ] As pretas ainda podem jogar

## xadrez
P: Mate em dois lances. Feche o rei com uma torre e termine com a outra.
Posição: 8/4k3/R7/8/8/8/8/1R4K1 w - - 0 1
R: Tb7+ Re8 Ta8#
