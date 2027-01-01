---
slug: xadrez-mates-em-tres
titulo: Mates em três
---

# Mates em três

Um **mate em três** é quando o xeque-mate chega no seu terceiro lance, contra qualquer resposta. Um lance a mais que no mate em dois muda pouco a ideia e muito o esforço.

O segredo é **não calcular tudo**: siga só as linhas em que o adversário tem poucas respostas.

Vamos em três partes: como organizar o cálculo, um exemplo e como lembrar as peças.

## 1. Como organizar

Pense em uma árvore. O seu primeiro xeque é o tronco. Cada resposta possível é um galho. Se um xeque deixa cinco respostas, ele é ruim para calcular. Se deixa uma, é o primeiro que você deve seguir.

## 2. Exemplo

Aqui as brancas começam com a torre e depois usam um peão:

```xadrez
8/2R5/k6p/B2R4/p5p1/P1P5/1K5P/5r2 w - - 0 1
setas: d5d6 c3c4
casas: a6 b5
```

**1. Td6+ Rb5 2. c4+ Rxa5 3. Tc5#**

O primeiro xeque empurra o rei para b5. O **peão** dá o segundo e obriga o rei a capturar o bispo. O bispo foi entregue de propósito: em a5, o rei fica preso na borda, com o próprio peão atrás. A torre termina.

## 3. Guarde a posição na cabeça

A dificuldade é lembrar onde as peças estão depois de dois lances. Ajuda dizer para si mesmo só o que **mudou**: "o rei está em a5, o peão está em c4, o bispo sumiu". O resto do tabuleiro continua igual.

## Para lembrar

- Siga primeiro os xeques com poucas respostas.
- Repita para si mesmo o que mudou.

# Exercícios

## xadrez
P: Brancas jogam. Mate em três.
Posição: 8/2R5/k6p/B2R4/p5p1/P1P5/1K5P/5r2 w - - 0 1
R: Td6+ Rb5 c4+ Rxa5 Tc5#

## xadrez
P: Brancas jogam. Mate em três.
Posição: 2k5/1r3P2/2pB4/P6p/3p1p2/2P5/5PPP/1R4K1 w - - 0 1
R: f8=D+ Rd7 De7+ Rc8 De8#

## xadrez
P: Brancas jogam. Mate em três.
Posição: 7k/rp2n3/3p3p/3BpN1Q/P3Pq2/3P4/5PP1/1R3RK1 w - - 0 1
R: De8+ Rh7 Df7+ Rh8 Dg7#

## xadrez
P: Brancas jogam. Mate em três.
Posição: 8/p5p1/2Q5/5pq1/3kr3/5R2/P5PP/R6K w - - 0 1
R: Td1+ Dd2 Txd2+ Re5 Td5#

## xadrez
P: Brancas jogam. Mate em três, com a dama se aproximando.
Posição: 5k2/pR3pp1/5np1/q2p2N1/3P2n1/P3Q3/5PKb/2B2R2 w - - 0 1
R: De7+ Rg8 Dxf7+ Rh8 Dxg7#
