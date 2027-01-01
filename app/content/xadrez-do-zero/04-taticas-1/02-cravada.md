---
slug: xadrez-cravada
titulo: Cravada
---

# Cravada

Uma peça está **cravada** quando não pode sair do lugar porque há algo mais valioso atrás dela. Se ela sair, a peça de trás fica exposta ao ataque.

Quem crava é uma peça que anda em linha: torre, bispo ou dama. Ela ataca a peça da frente e, na mesma linha, mira a de trás.

Vamos em quatro partes: os dois tipos de cravada, como aproveitar, por que ela é tão forte e como sair dela.

## 1. Absoluta ou relativa

O tipo depende de quem está atrás.

- **Absoluta:** atrás está o rei. Sair é ilegal.
- **Relativa:** atrás está uma peça valiosa. Sair é permitido, mas custa caro.

Neste diagrama, o bispo branco crava a torre preta, e atrás dela está o rei:

```xadrez
4k3/3r1ppp/8/1B6/8/8/5PPP/6K1 w - - 0 1
setas: b5e8
casas: d7
```

A torre não pode sair da diagonal nem capturar o bispo. Ela está perdida.

> ⚠️ Não confie demais na cravada relativa. Se atrás está a dama, a peça cravada **pode** sair, e às vezes sai com xeque ou com mate. Foi assim que nasceu o mate de Légal, que você viu na partida famosa do módulo 3.

## 2. Ataque quem está cravado

A peça cravada não foge. Então some atacantes nela, de preferência um **peão**, que vale menos do que ela.

## 3. Por que ela é tão forte

A peça cravada continua no tabuleiro, mas perdeu parte da função. Um cavalo cravado no rei **não defende** nada de verdade, porque não pode sair para recapturar. Sempre que vir uma cravada absoluta, confira o que aquela peça fingia defender.

## 4. Como sair de uma cravada

Quando a peça cravada é sua, há quatro saídas. Todas mexem com a linha entre quem crava e a peça valiosa.

- Mova a peça valiosa que está **atrás**.
- Coloque outra peça **no meio** da linha.
- **Ataque** quem crava, por exemplo com o peão da torre.
- Capture quem crava, se puder.

> Nos Extras: **Tal: o cavalo por um ataque** usa este tema em uma partida de verdade.

## Para lembrar

- Torre, bispo e dama cravam.
- Com o rei atrás, a cravada é absoluta, e sair é ilegal.
- Peça cravada é alvo: ataque-a de novo, de preferência com um peão.

# Exercícios

## xadrez
P: Crave a torre no rei.
Posição: 4k3/3r1ppp/8/8/8/8/5PPP/5BK1 w - - 0 1
R: Bb5

## xadrez
P: Crave a dama no rei.
Posição: 4k3/4q3/8/8/8/8/3B1PPP/R5K1 w - - 0 1
R: Te1

## xadrez
P: O cavalo está cravado. Ataque-o com um peão.
Posição: 4k3/pp3ppp/4n3/8/5P2/8/6PP/4R1K1 w - - 0 1
R: f5

## casas
P: A torre preta está cravada. Para quais casas ela pode ir?
Posição: 4k3/8/8/4r3/8/8/8/4R1K1 b - - 0 1
R: e7 e6 e4 e3 e2 e1

## quiz
P: Qual cravada torna ilegal mover a peça?
- [x] A absoluta, com o rei atrás
- [ ] A relativa, com a dama atrás
- [ ] Nenhuma
