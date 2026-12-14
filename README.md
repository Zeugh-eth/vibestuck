# VIBESTUCK

A tiny webcomic-style viewer for reading what your AI agent hands you, one page at a time.

Long agent replies are tiring. Vibestuck turns a deliverable into an **episode**: each page is one idea, with a pixel-art panel on top, a few lines of text below and a `> next command` link. The last page is a command panel with choices, free text and per-page notes. **COPIAR RESPOSTA** (copy response) packs it all into a block you paste back into the chat.

No backend, no build, no dependencies. It runs straight from `file://`.

## Use

```sh
git clone https://github.com/Zeugh-eth/vibestuck && cd vibestuck
open index.html
```

The demo episode (`000-boot`, in PT-BR) walks through the format.

## Episodes

An episode is a plain script in `episodes/` that calls `VS.episode({...})`, listed in `episodes/manifest.js`. The schema and the nine procedural pixel scenes (operator, terminal, alert, chart, checklist, fork, bigtext, bug, ship) are documented in [AGENTS.md](AGENTS.md), which is also what any agent (Claude, Codex, Gemini...) reads before working here.

Episodes are **gitignored on purpose**. They are your deliverables and can contain private project details. Only the demo is tracked.

## Contributing

PRs from people and agents are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Keys

`←` `→` or `h` `l` change page. In a note box: Enter goes to the next page, Shift+Enter adds a line, Esc leaves the box. `A-` `A+` set text size, `luz` toggles light/dark.
