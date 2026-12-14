# Vibestuck

Local webcomic-style viewer for Claude's deliverables to Zeugh. One idea per page: pixel-art panel on top, short text below, a "> next command" link. The last page is a command panel (choices, free text, per-page notes) with a **COPIAR RESPOSTA** button. Zeugh pastes that text back into the chat. Nothing is connected on purpose: no backend, no fetch, runs from `file://`.

## Vibestuck mode (on/off)

- **Off by default.** Turns on when Zeugh asks for it ("modo vibestuck", "manda em vibestuck", or answers with a pasted `[vibestuck ...]` block).
- **Sticky.** Once on, keep delivering in episodes until Zeugh says to stop. Don't drift back to long chat replies.
- **Scope.** "nessa sessão" (or unspecified) = this conversation only. "nesse projeto" = persist it: add the line `Vibestuck mode: ON` to that project's CLAUDE.md, and remove it when told to stop.
- **What goes in an episode:** anything beyond a couple of sentences (results, plans, analyses, questions with options). Short confirmations and one-line answers stay in chat.
- While on, the chat reply is one or two lines: episode title, page count, whether it waits for an answer.

## Delivering an episode

Episodes are **gitignored** (they can hold sensitive project content). Only `000-boot.js` and `manifest.example.js` are tracked. Never commit an episode, never `git add -f` one.

1. If `episodes/manifest.js` doesn't exist, copy it from `manifest.example.js`.
2. Create `episodes/<NNN-slug>.js` (next number after the last one in `episodes/manifest.js`).
3. Append the id to `episodes/manifest.js`.
4. Syntax-check: `node -e "new Function(require('fs').readFileSync('episodes/<id>.js','utf8'))"`.
5. Open it: `osascript -e "open location \"file://$PWD/index.html?ep=<id>\""` (`open` drops the query string).
6. In chat, reply with one line: episode title + how many pages + whether it waits for an answer.

When the user pastes back a `[vibestuck <id>] ...` block, that's their answer to that episode's ask.

## Writing rules

- Content in PT-BR, casual. Sarcastic and retro, never mean. No em-dashes.
- **Max ~80 words of prose per page.** More content means more pages, not bigger pages.
- `cmd` is the page title in imperative webcomic style: `Zeugh: Leia o relatório.`, `Claude: Confesse o bug.`, `Examine o gráfico.`
- Images don't need to be narrative. A chart or a checklist with an attitude caption is fine.
- Put decisions in `ask`, not scattered in prose. Multi-part decisions = multiple `questions`.

## Episode schema

```js
VS.episode({
  id: '001-slug', title: 'Title', date: 'YYYY-MM-DD',
  project: 'other-repo-name',                 // optional; set when delivering for another project
  tldr: 'one line shown on the index',
  pages: [{
    cmd: 'Zeugh: Faça X.',
    art: { scene: 'operator', ... },          // see scenes below
    text: [
      'paragraph with **bold**, `code`, ==highlight==, [link](https://...)',  // no *italic*: renders literally
      { list: ['item', 'item'] },
      { code: 'raw code block' },
      { kv: [['chave', 'valor'], ...] },
      { tldr: 'boxed summary' },
    ],
    log: [ { who: 'ZEUGH'|'CLAUDE'|'TESTS'|'SYSTEM'|any, say: '...' }, 'plain italic system line' ],
    logClosed: false,                          // log starts open unless true
  }],
  ask: {                                       // optional; renders on the last page
    title: 'AGUARDANDO SEU COMANDO',
    questions: [{ id: 'slug', q: 'Pergunta?', multi: false,
      options: [{ key: 'A', label: 'Opção', hint: 'detalhe' }] }],
    freeHint: 'placeholder for the free-text box',
  },
});
```

## Scenes (`engine/art.js`, 160x100 pixel grid)

| scene | params |
|---|---|
| `operator` | `mood`: neutral/smug/tired/panic/happy, `say` (speech bubble), `color` (hoodie: m/g/c/y or hex), `sticker`, `caption` |
| `terminal` | `lines` (≤8, ≤33 chars; prefix `!` red, `?` yellow, `#` grey), `caption` |
| `alert` | `title`, `caption` |
| `chart` | `title`, `data: [[label, value, colorKey?]]` (≤6), `unit`, `caption` |
| `checklist` | `title`, `items: [['x'|' '|'~'|'!', 'label ≤24 chars']]` (≤6) |
| `fork` | `doors: [['A','label']]` (2-4), `caption` |
| `bigtext` | `title`, `sub`, `caption` |
| `bug` | `severity`, `say`, `color`, `caption` |
| `ship` | `say`, `caption` |
| raw | `{ svg: '<svg ...>' }` or `{ img: 'assets/x.png', alt }` |

Palette keys: `g` green, `m` magenta, `c` cyan, `y` yellow, `r` red, `w` white. New scenes go in `engine/art.js` and get a row here.
