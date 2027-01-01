---
slug: xadrez-o-tabuleiro
titulo: O tabuleiro
---

# O tabuleiro

O **tabuleiro** é o quadro de 64 casas onde se joga xadrez. Cada casa tem um nome, feito de uma letra e um número, como um endereço.

Com esses nomes, uma partida pode ser escrita e lida depois.

Vamos em três partes: o nome das casas, como montar as peças e como escrever os lances.

## 1. O nome das casas

As **colunas** são as filas de casas em pé, e vão de **a** até **h**. As **fileiras** são as filas deitadas, e vão de **1** a **8**. Juntando as duas, cada casa ganha um nome: primeiro a letra, depois o número.

Veja a casa marcada neste tabuleiro:

```xadrez
8/8/8/8/8/8/8/8 w - - 0 1
casas: e4
```

A casa marcada é **e4**: coluna **e**, fileira **4**.

Para ler uma casa sem errar, faça duas perguntas: em que **coluna** ela está? Em que **fileira**? A resposta é sempre letra e depois número. As letras ficam embaixo do tabuleiro, e os números, do lado esquerdo.

A numeração é do ponto de vista das **brancas**: a fileira 1 é a delas, e a 8 é a das pretas. Por isso, quando você joga de pretas, vê o tabuleiro virado, com a fileira 8 perto de você. O nome das casas não muda.

## 2. A posição inicial

No começo da partida, cada peça tem seu lugar. Dos cantos para o centro, a ordem é torre, cavalo e bispo. No meio ficam a dama e o rei. Os oito peões vão na frente.

Este é o tabuleiro montado:

```xadrez
rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1
```

Duas dicas para montar sem errar:

- A casa do canto direito de cada jogador é sempre **clara**.
- A dama começa na casa da **própria cor**: a branca em d1 (clara), a preta em d8 (escura).

As brancas fazem o primeiro lance (uma jogada). Depois, cada lado joga uma vez, e não dá para passar a vez.

## 3. Como escrever os lances

Toda partida de xadrez pode ser escrita com os nomes das casas. É assim que você vai ler partidas famosas, entender explicações e contar o que aconteceu na sua.

Neste curso, as peças são abreviadas por uma letra: **R** rei, **D** dama, **T** torre, **B** bispo e **C** cavalo. O peão não tem letra. Assim, **Cf3** quer dizer "cavalo para f3", e **e4**, "peão para e4".

Outros sinais vão aparecer. **x** é captura (tirar uma peça do adversário), **+** é xeque (o rei está atacado), **#** é xeque-mate (o ataque ao rei que não tem saída) e **O-O** é o roque (um lance especial do rei com a torre).

## Para lembrar

- O nome da casa é letra e depois número.
- A dama começa na casa da própria cor.
- As brancas jogam primeiro.

# Exercícios

## casas
P: Toque na casa **e4**.
Posição: 8/8/8/8/8/8/8/8 w - - 0 1
R: e4

## casas
P: Toque em todas as casas da coluna **d**.
Posição: 8/8/8/8/8/8/8/8 w - - 0 1
R: d1 d2 d3 d4 d5 d6 d7 d8

## quiz
P: Em que casa está o cavalo?
Posição: 8/8/8/8/8/5N2/8/8 w - - 0 1
- [x] f3
- [ ] c3
- [ ] f6
- [ ] g3

## casas
P: Onde ficam as duas torres brancas no começo da partida?
Posição: 8/8/8/8/8/8/8/8 w - - 0 1
R: a1 h1

## quiz
P: Em que casa a dama branca começa?
- [x] d1
- [ ] e1
- [ ] d8
- [ ] c1
