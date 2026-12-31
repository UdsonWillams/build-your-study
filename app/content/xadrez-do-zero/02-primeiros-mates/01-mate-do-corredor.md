---
slug: xadrez-mate-do-corredor
titulo: Mate do corredor
---

# Mate do corredor

O rei costuma ficar atrás de três peões depois do roque. Isso protege, mas também prende: se uma torre ou dama chega à **última fileira**, ele não tem para onde ir.

```xadrez
3R2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1
setas: d8g8
casas: f7 g7 h7
```

## Quando há um defensor

Se uma torre adversária guarda a última fileira, some mais peças do que ele tem para defender. Você troca na casa e a segunda peça dá o mate.

```xadrez
r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1
setas: d2d8
```

## Como evitar

Avance um peão na frente do rei, quase sempre **h3** (ou h6, com as pretas). O rei ganha uma casa de fuga.

## Passo a passo do mate em dois

Na posição acima, as pretas têm duas torres para defender a última fileira:

1. A dama captura em d8, **com xeque**. Parece perder a dama.
2. As pretas são obrigadas a recapturar com a outra torre.
3. A torre branca captura em d8, e agora ninguém mais defende. Mate.

Você deu uma dama e ganhou a partida. Vale aprender a contar: **quantas peças minhas** chegam à casa e **quantas dele** a defendem? Se você tem o mesmo número de atacantes, começa capturando e a última captura é sua.

## Quando desconfiar

Rei no roque, três peões sem mexer e torres fora da última fileira: se você vê essas três coisas, procure o corredor, tanto para atacar quanto para se defender.

> Nos Extras: **Capablanca: a dama no meio das brancas** usa este tema em uma partida de verdade.

# Exercícios

## xadrez
P: Dê o mate na última fileira.
Posição: 6k1/5ppp/8/1Q6/8/8/5PPP/6K1 w - - 0 1
R: De8#

## xadrez
P: Agora com as pretas.
Posição: 3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1
R: Td1#

## xadrez
P: As pretas têm duas torres na defesa. Mate em dois.
Posição: r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1
R: Dxd8+ Txd8 Txd8#

## quiz
P: As pretas ameaçam o mate do corredor. Qual lance evita?
Posição: 3r2k1/5ppp/8/8/8/8/P4PPP/2R3K1 w - - 0 1
- [x] h3, abrindo uma casa para o rei
- [ ] a3, ganhando espaço
- [ ] Tc7, atacando na sétima

## quiz
P: Por que os peões na frente do rei ajudam nesse mate?
- [x] Eles ocupam as casas de fuga
- [ ] Eles atacam o próprio rei
- [ ] Eles não podem ser capturados
