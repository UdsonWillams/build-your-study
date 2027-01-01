---
slug: xadrez-mate-sufocado
titulo: Mate sufocado
---

# Mate sufocado

O **mate sufocado** é o xeque-mate dado por um cavalo num rei que está **cercado pelas próprias peças** e não tem para onde ir.

Só o cavalo consegue, porque ele pula.

Vamos em três partes: como é o mate, a sequência clássica e o que precisa existir.

## 1. Como é o mate

As peças do próprio rei ocupam as casas vizinhas. O cavalo salta por cima delas e ataca.

Neste diagrama, o mate já aconteceu:

```xadrez
6rk/5Npp/8/8/8/8/8/6K1 w - - 0 1
setas: f7h8
casas: g8 g7 h7
```

Se a casa ao lado do rei está livre, há um truque: **dê a dama** nela. A torre é obrigada a capturar e ocupa a última saída.

A seta mostra a dama se entregando:

```xadrez
r4r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1
setas: d5g8
```

## 2. A sequência clássica

Ela tem quatro lances seus e aparece em partidas há séculos. O xeque duplo é o ataque ao rei por duas peças de uma vez.

1. **Cf7+**: o rei sai do canto.
2. **Ch6+**: é um **xeque duplo**, do cavalo e da dama. Capturar não adianta, e o rei volta para o canto.
3. **Dg8+**: a dama se entrega. O cavalo a protege, então só a torre pode capturar.
4. **Cf7#**: a torre ocupou a última casa livre. O rei está sufocado.

## 3. O que precisa existir

Para o truque dar certo, o desenho precisa ter estas peças:

- O rei no **canto**, com os peões na frente.
- Uma torre ao alcance de g8.
- A sua dama na diagonal que chega a **g8**.
- O cavalo perto de f7.

Se faltar uma dessas peças, ainda pode haver um bom ataque, mas o truque não funciona. Vale guardar o desenho na memória, porque ele se repete igual.

## Para lembrar

- O rei é preso pelas próprias peças.
- A dama em g8 obriga a torre a fechar a saída.
- O cavalo dá o mate em f7.

# Exercícios

## xadrez
P: Mate em um.
Posição: 6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1
R: Cf7#

## xadrez
P: Entregue a dama e sufoque o rei.
Posição: r4r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1
R: Dg8+ Txg8 Cf7#

## xadrez
P: A sequência completa. Repare no xeque duplo.
Posição: 5r1k/1p4pp/8/6N1/2Q5/8/6PP/6K1 w - - 0 1
R: Cf7+ Rg8 Ch6+ Rh8 Dg8+ Txg8 Cf7#

## quiz
P: Por que só o cavalo dá esse mate?
- [x] Porque ele pula as peças em volta do rei
- [ ] Porque ele vale 3 pontos
- [ ] Porque ele muda de cor
