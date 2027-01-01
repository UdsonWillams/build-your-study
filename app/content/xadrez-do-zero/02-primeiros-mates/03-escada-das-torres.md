---
slug: xadrez-escada-das-torres
titulo: Mate com duas torres
---

# Mate com duas torres

O **mate com duas torres** é um xeque-mate em que elas empurram o rei adversário até a borda do tabuleiro, sem precisar da ajuda do seu rei.

Elas se revezam, como quem sobe uma escada.

Vamos em três partes: a ideia da escada, a sequência completa e os cuidados.

## 1. A ideia da escada

Uma torre **corta** uma fileira, ou seja, impede o rei de passar por ela. A outra dá xeque na fileira seguinte. Depois trocam de papel.

Este é o desenho:

```xadrez
8/5k2/1R6/R7/8/8/8/6K1 w - - 0 1
setas: a5a7
casas: a6 b6 c6 d6 e6 f6 g6 h6
```

A torre em b6 não deixa o rei descer. A outra dá xeque na sétima e empurra o rei para a borda.

## 2. A sequência completa

Agora imagine outra posição, com o rei preto em g6 e as torres em a5 e b4. A escada fica assim:

1. **Tb6+**: a torre de b4 dá xeque. A de a5 corta a fileira 5, então o rei só pode subir.
2. **Ta7+**: agora é a outra que sobe, enquanto a de b6 corta a fileira 6.
3. **Tb8#**: o rei está na borda, e a torre de a7 corta a fileira 7.

Repare que uma torre nunca dá xeque duas vezes seguidas nessa sequência. Elas se revezam.

## 3. Os cuidados

Se o rei atacar uma torre, leve-a para o **outro lado** do tabuleiro, na mesma fileira. Ela continua cortando o rei e fica longe dele.

> ⚠️ Não dê xeque com a torre que está **cortando**. Isso abre a passagem, o rei desce, e a escada precisa recomeçar. Antes de cada xeque, veja qual torre segura o rei e mexa na outra.

## Para lembrar

- Uma torre corta, a outra dá xeque.
- Torre atacada vai para o outro lado.
- Não mexa na torre que segura o rei.

# Exercícios

## xadrez
P: Suba a escada: mate em três lances.
Posição: 8/8/6k1/R7/1R6/8/8/6K1 w - - 0 1
R: Tb6+ Rf7 Ta7+ Re8 Tb8#

## xadrez
P: A escada também funciona nas colunas. Mate em um.
Posição: 8/8/8/7k/8/6R1/8/K4R2 w - - 0 1
R: Th1#

## quiz
P: O rei preto atacou a torre em a6. O que fazer?
Posição: 8/1k6/R7/7R/8/8/8/6K1 w - - 0 1
- [x] Levar a torre para g6, na mesma fileira
- [ ] Defender a torre com o rei
- [ ] Trocar a torre pelo rei preto

## quiz
P: Qual é o papel da torre que não dá xeque?
- [x] Cortar a fileira para o rei não descer
- [ ] Proteger o próprio rei
- [ ] Capturar peões
