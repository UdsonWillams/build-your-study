---
slug: xadrez-mate-do-corredor
titulo: Mate do corredor
---

# Mate do corredor

O **mate do corredor** é o xeque-mate em que o rei fica preso pelos próprios peões e é atacado pela **última fileira**, a fileira deitada do fundo do tabuleiro.

Ele é comum depois do roque, quando o rei costuma ficar atrás de três peões.

Vamos em três partes: como é o mate, o que fazer quando há defensor e como se proteger.

## 1. Como é o mate

Os três peões protegem o rei, mas também o prendem. Se uma torre ou dama chega à última fileira, ele não tem para onde ir.

Neste diagrama, a torre dá o mate:

```xadrez
3R2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1
setas: d8g8
casas: f7 g7 h7
```

## 2. Quando há um defensor

Se uma torre adversária guarda a última fileira, some mais peças do que ele tem para defender. Você troca na casa (captura e é recapturado) e a segunda peça dá o mate.

Aqui, as pretas têm duas torres para defender a última fileira:

```xadrez
r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1
setas: d2d8
```

O mate vem em dois lances seus:

1. A dama captura em d8, **com xeque**. Parece perder a dama.
2. As pretas são obrigadas a recapturar com a outra torre.
3. A torre branca captura em d8, e agora ninguém mais defende. Mate.

Você deu uma dama e ganhou a partida. Vale aprender a contar: **quantas peças minhas** chegam à casa e **quantas dele** a defendem, contando a que está nela? Se você tem o mesmo número de atacantes, começa capturando e a última captura é sua.

## 3. Como evitar e quando desconfiar

Avance um peão na frente do rei, quase sempre **h3** (ou h6, com as pretas). O rei ganha uma casa de fuga.

> 💡 Rei no roque, três peões sem mexer e torres fora da última fileira: se você vê essas três coisas, procure o corredor, tanto para atacar quanto para se defender.

> Nos Extras: **Capablanca: a dama no meio das brancas** usa este tema em uma partida de verdade.

## Para lembrar

- O rei preso atrás dos peões não tem fuga.
- Conte quem ataca e quem defende a casa.
- Um peão avançado abre uma saída.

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
