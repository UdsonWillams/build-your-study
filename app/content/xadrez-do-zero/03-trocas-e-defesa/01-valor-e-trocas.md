---
slug: xadrez-valor-e-trocas
titulo: Valor das peças e trocas
---

# Valor das peças e trocas

Uma **troca** é quando você captura uma peça e o adversário captura uma sua em seguida. Para saber se ela foi boa, cada peça recebe um valor em pontos.

A conta ajuda a evitar erros grandes.

Vamos em três partes: a conta antes de capturar, quando há vários defensores e quando os números enganam.

## 1. A conta antes de capturar

Os valores são os desta tabela:

| Peça | Valor |
|---|---|
| Dama | 9 |
| Torre | 5 |
| Bispo e cavalo | 3 |
| Peão | 1 |

O rei não tem valor: perdê-lo é perder a partida.

Some o que você ganha e tire o que perde. Capturar uma torre com um cavalo e ser recapturado rende 5 − 3 = **+2**.

Neste diagrama, o cavalo pode fazer essa troca:

```xadrez
6k1/p1p2ppp/1r6/3N4/8/8/PPP2PPP/6K1 w - - 0 1
setas: d5b6 a7b6
```

Trocar a sua torre por um bispo ou cavalo se chama **perder a qualidade**.

## 2. Vários defensores

Se várias peças atacam e defendem a mesma casa, conte a sequência inteira, da **menor** peça para a maior. Quem começa quer capturar com a peça mais barata, para arriscar menos.

Por exemplo, você ataca um cavalo com um bispo e uma torre, e ele é defendido por um peão. Se capturar com o bispo e o peão recapturar, você deu 3 e ganhou 3. Aí a torre captura o peão e o saldo fica **+1**, se ninguém mais defende.

## 3. Os números são um guia

O valor muda com a posição. Um cavalo no centro pode render mais que uma torre presa, e um peão prestes a virar dama vale muito mais que 1. Use a conta para evitar erros grandes, e a posição para decidir as trocas parecidas.

Bispo e cavalo valem quase o mesmo. O bispo costuma ser melhor com o tabuleiro **aberto**, sem muitos peões no centro. O cavalo gosta de posições **fechadas**, porque pula.

> 🎯 Se você tem mais peças, trocar as que sobraram costuma facilitar a vitória. Quem está atrás prefere evitar trocas.

> Nos Extras: **Sindarov: a torre que ninguém pediu** usa este tema em uma partida de verdade.

## Para lembrar

- Dama 9, torre 5, bispo e cavalo 3, peão 1.
- Conte a troca inteira antes de capturar.
- Com peças a mais, trocar costuma ajudar.

# Exercícios

## xadrez
P: Faça a captura que mais rende.
Posição: 6k1/p1p2ppp/1r6/3N4/8/8/PPP2PPP/6K1 w - - 0 1
R: Cxb6

## casas
P: Toque nas peças pretas que a torre pode capturar.
Posição: 8/3p2n1/8/1n1R2b1/8/8/3P4/2b5 w - - 0 1
R: d7 b5 g5

## quiz
P: Você dá uma torre e recebe um bispo e um peão. Como ficou a conta?
- [x] Perdeu 1 ponto
- [ ] Ficou igual
- [ ] Ganhou 1 ponto

## quiz
P: Você está com uma torre a mais. O que costuma ajudar?
- [x] Trocar peças
- [ ] Evitar qualquer troca
- [ ] Trocar só os peões

## xadrez
P: A dama ataca duas peças. Capture a que não está defendida.
Posição: 6k1/3p1ppp/2n5/8/8/8/2Q2PPP/2b3K1 w - - 0 1
R: Dxc1
