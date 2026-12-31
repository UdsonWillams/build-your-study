# Como editar o curso de russo

O curso fica em `russo-do-zero/`: uma pasta por módulo e um arquivo por tópico. Abra o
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

- **Tipos:** `text` (digitar), `quiz` (escolher), `audio` (ouvir e escrever), `speak` (falar).
- `P:` é o enunciado e `R:` a resposta, cada um em uma linha só. O corretor ignora maiúsculas,
  pontuação e a diferença entre е e ё.
- `Aceita:` (opcional) é outra resposta certa de um `text` ou `audio`. Pode repetir, uma por linha,
  logo depois de `R:`.
- No quiz, marque com `[x]` a única alternativa certa.
- `Áudio:` (opcional) é o texto lido em voz alta, quando a pontuação difere de `R:`.
- `Voz:` (opcional) força a voz, como `pt-BR`. Sem ela, o app escolhe pelo alfabeto.

## Cuidados

- **Não mude o `slug`:** é por ele que o app lembra do seu progresso.
- O número no começo do nome do arquivo define a ordem.
- Se algo estiver escrito errado, o app não inicia e mostra o arquivo e a linha.

## Voltar ao formato antigo

Apague (ou tire daqui) a pasta `russo-do-zero/` e reinicie: o app volta a usar o
`russo-do-zero.json`. O que for corrigido nos arquivos novos não passa para o JSON.
