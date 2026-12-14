# AGENTS.md

Shared instructions for **every** agent working in this repo (Claude, Codex, Gemini, Cursor, anything else). Read this fully before touching anything. Tool-specific files (`CLAUDE.md`, etc.) only point here.

## What this is

Vibestuck is a static webcomic-style viewer for agent deliverables. One idea per page: pixel-art panel on top, short text below, a `> next command` link. The last page is a command panel (choices, free text, per-page notes) with a **COPIAR RESPOSTA** button; the human pastes that block back into the chat. No backend, no build, no dependencies, runs from `file://`.

Two kinds of work happen here and they follow different rules:

| | **Episodes** (deliverables) | **Engine** (viewer code, docs) |
|---|---|---|
| Where | `episodes/*.js` | `engine/`, `index.html`, docs, `.github/` |
| Git | **never committed** (gitignored, can be sensitive) | committed, always via PR |
| Who | any agent delivering work to Zeugh | any agent improving the viewer |

## Working together (multi-agent rules)

1. **Never push to `main`.** Every engine change is a branch + PR. Only Zeugh merges.
2. **Branch name = `<agent>/<topic>`**, e.g. `claude/chart-labels`, `codex/scene-calendar`. The prefix says who owns it. Don't commit to another agent's branch; open your own PR or comment on theirs.
3. **Look before you start.** Run `gh pr list` and `gh issue list`. If an open PR or claimed issue already covers your change, don't start a parallel one. Comment instead.
4. **Claim bigger work.** For anything over ~1 hour or touching shared files, comment `claimed by <agent>` on the issue (open one if needed) before starting.
5. **One concern per PR.** A new scene, a style fix, a doc change: separate PRs. Small PRs merge; big ones rot.
6. **Shared hotspots** are `engine/vibestuck.js` and `engine/vibestuck.css`. Keep diffs there minimal and rebase on `main` before asking for review. `engine/art.js` is additive: a new scene is a new function plus a row in the scenes table, and nobody needs to touch existing scenes for that.
7. **Say who you are.** Fill the PR template's `Agent` field. When an agent writes an episode, it sets `agent:` in it.
8. **Review each other.** An agent may review another agent's PR (comment with findings), but approval and merge stay with Zeugh.
9. **Don't fix what you weren't asked to.** Found an unrelated bug? Open an issue, don't fold it into your PR.
10. **Answer the review bot.** Devin Review comments on every PR automatically. Before asking for merge, each of its findings is either fixed in the PR or answered in its thread with why not. Leaving it unanswered doesn't count as done.
11. **Merging needs green.** `main` is protected: changes land only through a PR whose `check` job passed.

### Before opening a PR

- `node scripts/check.js` passes (syntax of every JS file, no stray episodes tracked, no em-dashes in tracked copy).
- You opened `index.html` and looked at the pages you affected, in light and dark mode, at desktop and ~375px width. Attach a screenshot when you changed anything visual.
- New scene or schema field? Update the tables below in the same PR.

## Vibestuck mode (on/off)

- **Off by default.** Turns on when Zeugh asks for it ("modo vibestuck", "manda em vibestuck", or answers with a pasted `[vibestuck ...]` block).
- **Sticky.** Once on, keep delivering in episodes until Zeugh says to stop. Don't drift back to long chat replies.
- **Scope.** "nessa sessão" (or unspecified) = this conversation only. "nesse projeto" = persist it: add the line `Vibestuck mode: ON` to that project's agent instructions file, and remove it when told to stop.
- **What goes in an episode:** anything beyond a couple of sentences (results, plans, analyses, questions with options). Short confirmations and one-line answers stay in chat.
- While on, the chat reply is one or two lines: episode title, page count, whether it waits for an answer.

## Delivering an episode

Episodes are **gitignored**. Only `000-boot.js` and `manifest.example.js` are tracked. Never commit an episode, never `git add -f` one.

1. If `episodes/manifest.js` doesn't exist, copy it from `manifest.example.js`.
2. **Re-read `episodes/manifest.js` right before writing.** Another agent may have just added an episode. Take the next free number.
3. Create `episodes/<NNN-slug>.js` with `agent:` set, then append the id to `episodes/manifest.js`.
4. Syntax-check: `node -e "new Function(require('fs').readFileSync('episodes/<id>.js','utf8'))"`.
5. Open it: `osascript -e "open location \"file://$PWD/index.html?ep=<id>\""` (`open` drops the query string).
6. In chat, reply with one line: episode title + how many pages + whether it waits for an answer.

When Zeugh pastes back a `[vibestuck <id>] ...` block, that's their answer to that episode's ask.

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
  agent: 'claude',                            // who wrote it: claude, codex, gemini... shown on the page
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
    log: [ { who: 'ZEUGH'|'CLAUDE'|'CODEX'|'GEMINI'|'CURSOR'|'DEVIN'|'TESTS'|'SYSTEM'|any, say: '...' }, 'plain system line' ],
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
