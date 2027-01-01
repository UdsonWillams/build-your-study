---
slug: xadrez-rei-e-peao
titulo: Rei e peão
---

# Rei e peão

O **rei** é a peça que você precisa proteger, e o **peão** é a peça pequena que vai na frente das outras. Os dois andam pouco, mas têm regras só deles.

Vamos em quatro partes: como o rei anda, como o peão anda, dois lances especiais e o papel de cada um na partida.

## 1. O rei

O rei anda **uma casa** em qualquer direção e nunca pode ir para uma casa atacada, ou seja, uma casa que uma peça adversária alcança.

Neste diagrama estão as casas ao alcance dele:

```xadrez
8/8/8/8/3K4/8/8/8 w - - 0 1
casas: c3 c4 c5 d3 d5 e3 e4 e5
```

Os dois reis nunca podem ficar em casas vizinhas, porque um estaria entrando na casa atacada pelo outro.

## 2. O peão

O peão anda **uma casa para a frente**. No primeiro lance dele, pode andar **duas**. E captura diferente: **uma casa na diagonal**, para a frente.

Veja o andar e a captura:

```xadrez
8/8/8/8/8/3n4/4P3/8 w - - 0 1
setas: e2d3
casas: e3 e4 d3
```

O peão nunca anda para trás. Se houver uma peça bem na frente dele, fica parado.

O peão que chega à última fileira vira outra peça, quase sempre uma **dama**. Isso se chama **promoção**.

## 3. Roque e en passant

O **roque** é o único lance que mexe duas peças. O rei anda **duas casas** na direção da torre, e a torre passa para o outro lado dele. Aqui no tabuleiro, basta mover o rei.

As setas mostram o movimento das duas peças:

```xadrez
4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1
setas: e1g1 h1f1
```

Só vale se:

- o rei e a torre ainda não se mexeram;
- não há peças entre eles;
- o rei não está em xeque (atacado), nem passa por casa atacada, nem para em uma.

Há dois roques. O **pequeno** é para o lado da torre mais próxima, a de h1. O **grande** é para o lado da torre de a1, e também leva o rei duas casas. O pequeno é mais comum porque pede menos preparação: basta tirar o cavalo e o bispo daquele lado.

Já o **en passant** (expressão francesa para "de passagem") é uma captura especial. Se um peão adversário anda duas casas e para **ao lado do seu**, você pode capturá-lo como se ele tivesse andado uma só. Mas só no lance seguinte.

O diagrama mostra essa captura:

```xadrez
4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1
setas: e5d6
casas: d6
```

## 4. Na partida

Enquanto há muitas peças no tabuleiro, o rei se esconde. Quando sobram poucas, ele vira uma peça de ataque e vai ao centro.

Um peão vale pouco sozinho, mas é a única peça que se **transforma**. Você pode ter duas damas na mesma partida. Também é a única que captura de um jeito e anda de outro, e isso confunde no começo: para a frente ele anda, na diagonal ele captura.

## Para lembrar

- O rei anda uma casa e não entra em casa atacada.
- O peão anda para a frente e captura na diagonal.
- No roque, o rei anda duas casas.

# Exercícios

## casas
P: Para onde o rei pode ir?
Posição: 8/8/8/8/8/8/3PPP2/4K3 w - - 0 1
R: d1 f1

## casas
P: Toque em todas as casas para onde o peão pode ir, contando a captura.
Posição: 8/8/8/8/8/1n6/2P5/8 w - - 0 1
R: c3 c4 b3

## xadrez
P: Capture a peça mais valiosa com o peão.
Posição: 4k3/8/8/3p1n2/4P3/8/8/4K3 w - - 0 1
R: exf5

## xadrez
P: Leve o peão até o fim.
Posição: 8/4P3/8/8/8/1k6/8/6K1 w - - 0 1
R: e8=D

## xadrez
P: Faça o roque.
Posição: 4k3/pppp4/8/8/8/8/5PPP/4K2R w K - 0 1
R: O-O

## xadrez
P: O peão preto acabou de andar de d7 para d5. Capture **en passant**.
Posição: 4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1
R: exd6
