# Como editar os cursos em pasta

Os cursos de russo e de xadrez ficam em `russo-do-zero/` e `xadrez-do-zero/`: uma pasta por
módulo e um arquivo por tópico. Abra o
arquivo do tópico, corrija, salve e reinicie o app.

## Um tópico

```
---
slug: gde-vs-kuda
titulo: Где ou куда?
---

Aqui vai a lição, em Markdown normal.

# Exercícios

## text
P: Traduza (use ты): Para onde você vai?
R: куда ты идёшь
Aceita: ты куда идёшь

## quiz
P: Complete: "___ ты живёшь?"
- [x] Где
- [ ] Куда
- [ ] Когда

## audio
P: Escute e transcreva:
R: где ты
```

- **Tipos:** `text` (digitar), `quiz` (escolher), `audio` (ouvir e escrever), `speak` (falar),
  `xadrez` (jogar no tabuleiro) e `casas` (tocar em casas do tabuleiro).
- `P:` é o enunciado e `R:` a resposta, cada um em uma linha só. O corretor ignora maiúsculas,
  pontuação e a diferença entre е e ё.
- `Aceita:` (opcional) é outra resposta certa de um `text` ou `audio`. Pode repetir, uma por linha,
  logo depois de `R:`.
- No quiz, marque com `[x]` a única alternativa certa.
- `Áudio:` (opcional) é o texto lido em voz alta, quando a pontuação difere de `R:`.
- `Voz:` (opcional) força a voz, como `pt-BR`. Sem ela, o app escolhe pelo alfabeto.

## O molde de uma lição

Toda lição nova, de qualquer curso, segue esta ordem. O modelo é "O alfabeto cirílico", do
curso de russo.

1. **Resumo:** a primeira frase diz o que é o assunto e explica os nomes do título. Depois vem
   para que serve e em quantas partes a lição vai.
2. **Grupos numerados** (2 a 5): cada um explica primeiro. A tabela e os exemplos vêm depois.
3. **Atenção:** só se houver um erro comum, dentro do grupo em que ele acontece.
4. **Para lembrar:** 2 a 4 linhas no fim.

Para copiar:

```
# Título

**Assunto** é ... (o que é, em palavras do dia a dia).

Serve para ... Em português, a gente ...

Vamos em duas partes: ... e ...

## 1. Primeiro grupo

O que é e quando usar.

| ... | ... |
| --- | --- |
| ... | ... |

## 2. Segundo grupo

O que muda em relação ao primeiro.

Nas frases:

- **...** tradução

> ⚠️ O erro comum deste grupo.

## Para lembrar

- ...
- ...
```

- Não comece a lição nem um grupo com exemplo, tabela ou "Veja como...".
- Não suponha que a pessoa conhece gramática ou termos técnicos. Diga com palavras simples e
  ponha o nome técnico junto: "a palavra que diz como a coisa é (**adjetivo**)".
- Frases curtas e uma ideia por vez.

## Xadrez

````
```xadrez
6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1
setas: d1d8
casas: f7 g7 h7
```

# Exercícios

## xadrez
P: Mate em dois lances.
Posição: r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1
R: Dxd8+ Txd8 Txd8#

## casas
P: Para onde o cavalo pode ir?
Posição: 8/8/8/8/8/8/8/N7 w - - 0 1
R: b3 c2
````

- O bloco `xadrez` no meio da lição vira um diagrama. `setas:` e `casas:` são opcionais.
- `Posição:` é a posição no formato FEN. Em `quiz` ela é opcional e mostra o tabuleiro.
- Em `xadrez`, `R:` traz os lances na notação brasileira (R, D, T, B, C), alternando aluno e
  adversário, e termina com um lance do aluno. `Aceita:` traz outra sequência inteira. Se a
  resposta termina em mate, qualquer mate no último lance vale.
- Depois de mexer, rode `pip install chess` (uma vez) e `python tools/conferir_xadrez.py`: ele
  confere se as posições e os lances são possíveis.

## Cuidados

- **Não mude o `slug`:** é por ele que o app lembra do seu progresso.
- O número no começo do nome do arquivo define a ordem.
- Se algo estiver escrito errado, o app não inicia e mostra o arquivo e a linha.

## Voltar o russo ao formato antigo

Apague (ou tire daqui) a pasta `russo-do-zero/` e reinicie: o app volta a usar o
`russo-do-zero.json`. O que for corrigido nos arquivos novos não passa para o JSON.

## Caixas de destaque na lição

Uma citação que começa com um destes símbolos vira uma caixa com ícone e nome:

- `> 💡 texto`: Dica
- `> 🎯 texto`: Ponto-chave
- `> ⚠️ texto`: Atenção

Cada título `##` da lição vira um bloco separado.

## Vídeos nas lições

Os vídeos ficam em `videos/`, um arquivo por curso e uma linha por vídeo:

`- lição | link do YouTube | duração | canal | título`

A lição é o `slug` dela e aceita um vídeo só. A duração pode ficar vazia. Se o vídeo
for em inglês, ponha `en` depois da duração (`12:30 en`): a lição mostra a bandeira. O vídeo toca direto do
YouTube, com o nome do canal; nada é baixado. Para trocar, mude a linha e reinicie o app.
`python tools/conferir_videos.py` avisa se algum saiu do ar.
