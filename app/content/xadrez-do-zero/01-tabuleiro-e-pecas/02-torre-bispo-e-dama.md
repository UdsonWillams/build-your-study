---
slug: xadrez-torre-bispo-e-dama
titulo: Torre, bispo e dama
---

# Torre, bispo e dama

A **torre**, o **bispo** e a **dama** são as três peças que andam em linha reta, quantas casas quiserem, até encontrar algo no caminho.

A diferença entre elas é a direção da linha. Saber isso mostra o que cada uma ataca.

Vamos em três partes: como cada uma anda, o que acontece com peças no caminho e quanto cada uma vale.

## 1. Como cada uma anda

A **torre** anda na **coluna** (em pé) e na **fileira** (deitada). As casas marcadas mostram até onde ela chega:

```xadrez
8/8/8/8/3R4/8/8/8 w - - 0 1
casas: d1 d2 d3 d5 d6 d7 d8 a4 b4 c4 e4 f4 g4 h4
```

O **bispo** anda na **diagonal**, a linha inclinada. Por isso, passa a partida inteira em casas da mesma cor.

Veja as diagonais dele:

```xadrez
8/8/8/8/3B4/8/8/8 w - - 0 1
casas: a1 b2 c3 e5 f6 g7 h8 a7 b6 c5 e3 f2 g1
```

A **dama** junta a torre e o bispo. É a peça mais forte.

Ela alcança todas estas casas:

```xadrez
8/8/8/8/3Q4/8/8/8 w - - 0 1
casas: d1 d2 d3 d5 d6 d7 d8 a4 b4 c4 e4 f4 g4 h4 a1 b2 c3 e5 f6 g7 h8 a7 b6 c5 e3 f2 g1
```

## 2. Peças no caminho

Nenhuma das três pula. Peça **sua** no caminho bloqueia. Peça **do adversário** pode ser capturada: você ocupa a casa dela e para ali.

Neste exemplo, há peças no caminho da torre:

```xadrez
8/8/3p4/8/1P1R4/8/8/8 w - - 0 1
setas: d4d6
casas: d5 d6 c4 e4 f4 g4 h4 d3 d2 d1
```

A torre pode capturar o peão em d6, mas não passa dele. Do lado esquerdo, para em c4.

Antes de mover, pense assim:

1. Siga a linha da peça com os olhos, casa por casa, até bater em algo.
2. Se bateu em peça sua, pare **antes** dela.
3. Se bateu em peça adversária, você pode parar **nela**, capturando.

## 3. Valor e uso de cada peça

Cada peça tem um valor em pontos, que ajuda a decidir trocas. Antes de capturar, veja se a peça está **defendida** (protegida por outra): se estiver, a sua será capturada de volta.

A tabela traz os valores:

| Peça | Valor |
|---|---|
| Dama | 9 |
| Torre | 5 |
| Bispo | 3 |
| Cavalo | 3 |
| Peão | 1 |

A **torre** precisa de espaço. No começo da partida ela fica presa atrás dos peões e só entra no jogo quando uma coluna se abre. O **bispo** gosta de diagonais longas, e os dois juntos cobrem as casas claras e as escuras. A **dama** faz de tudo, mas, por valer tanto, precisa fugir de qualquer peça que a ataque. Por isso não convém sair com ela cedo.

> ⚠️ Não capture só porque dá para capturar. Antes, olhe quem **defende** a casa de chegada. Trocar uma dama por um peão defendido é o jeito mais rápido de perder uma partida.

## Para lembrar

- Torre: coluna e fileira. Bispo: diagonal. Dama: as duas coisas.
- Nenhuma das três pula peças.
- Antes de capturar, veja quem defende.

# Exercícios

## casas
P: Toque em todas as casas para onde a torre pode ir.
Posição: 8/8/3p4/8/3R1P2/8/8/8 w - - 0 1
R: d5 d6 d3 d2 d1 c4 b4 a4 e4

## casas
P: Toque em todas as casas para onde o bispo pode ir.
Posição: 8/8/8/8/8/4P3/8/2B5 w - - 0 1
R: b2 a3 d2

## xadrez
P: Capture a torre com o bispo.
Posição: 6k1/5ppp/8/8/1r6/8/3B1PPP/6K1 w - - 0 1
R: Bxb4

## xadrez
P: Capture com a torre a peça que está **sem defesa**.
Posição: 6k1/2p2ppp/3p4/8/n2R4/8/5PPP/6K1 w - - 0 1
R: Txa4

## xadrez
P: Capture a torre com a dama.
Posição: 6k1/5pp1/7p/8/r7/8/5PPP/3Q2K1 w - - 0 1
R: Dxa4

## quiz
P: Um bispo que começa em casa clara pode chegar a uma casa escura?
- [x] Nunca
- [ ] Sim, em dois lances
- [ ] Só quando captura
