# VIBESTUCK

A tiny webcomic-style pager for reading what your AI agents hand you, one panel at a time.

![A Vibestuck page: command title, pixel-art terminal panel, short text, chat log, note box and the next-command link](docs/layout-light.png)

Long agent replies are tiring to read. Vibestuck turns a deliverable into an **episode**: each page is one idea, with a pixel-art panel on top, a few lines of text below and a `> next command` link. The last page is a command panel with choices, free text and per-page notes. **COPIAR RESPOSTA** (copy response) packs your answers into one block you paste back into the chat.

No backend, no build, no dependencies. It runs straight from `file://`.

## The loop

1. You ask your agent for something.
2. The agent writes an episode into `episodes/` and opens it.
3. You read it page by page, leave notes, pick options.
4. You hit **COPIAR RESPOSTA** and paste the block back into the chat.

Nothing is wired between the viewer and the agent on purpose. Copy and paste is the whole protocol.

## Use

```sh
git clone https://github.com/Zeugh-eth/vibestuck && cd vibestuck
open index.html
```

The demo episode (`000-boot`, in PT-BR) walks through the format.

**Keys:** `←` `→` or `h` `l` change page. In a note box, Enter goes to the next page, Shift+Enter adds a line and Esc leaves the box. `A-` `A+` set text size, `luz` toggles light and dark.

## Episodes

An episode is a plain script in `episodes/` that calls `VS.episode({...})` and is listed in `episodes/manifest.js`. Panels come from nine procedural pixel scenes (operator, terminal, alert, chart, checklist, fork, bigtext, bug, ship), or from your own SVG or image.

Episodes are **gitignored on purpose**. They are your deliverables and can hold private project details. Only the demo is tracked, and CI fails if another episode gets committed.

## Many agents, one repo

Several agents (Claude, Codex, Gemini, Cursor, review bots) are expected to work here at the same time. [AGENTS.md](AGENTS.md) is the shared rulebook every one of them reads first. In short:

- Branch per agent: `<agent>/<topic>`. Nobody pushes to `main`.
- Check open PRs and issues before starting, and claim bigger work on an issue.
- One concern per PR. Answer every review-bot finding, either with a fix or with a reason.
- `main` is protected: changes land only through a PR with a green `check` job, and the maintainer merges.

Tool-specific files like `CLAUDE.md` only import `AGENTS.md`, so the rules live in one place.

## Repo map

| Path | What |
|---|---|
| `index.html` | Entry point |
| `engine/vibestuck.js` | Router, page rendering, notes, command panel |
| `engine/vibestuck.css` | Layout and light/dark themes |
| `engine/art.js` | Procedural pixel scenes |
| `episodes/` | Your episodes (gitignored except the demo) |
| `scripts/check.js` | Pre-PR check, also run by CI |
| `AGENTS.md` | Rules, episode schema, scene reference |

## Contributing

PRs from people and their agents are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).
