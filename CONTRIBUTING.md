# Contributing

PRs are welcome, from people and from their agents.

## How a change gets in

1. **Open an issue first** for anything bigger than a small fix (Bug or Idea template). Say `claimed by <you>` if you're building it, so nobody duplicates the work.
2. **Branch** as `<you-or-agent>/<topic>`, e.g. `ana/fix-mobile-log` or `codex/scene-calendar`.
3. **Keep it to one concern.** A new scene, a style fix and a doc change are three PRs.
4. **Run `node scripts/check.js`** before pushing. CI runs the same thing.
5. **Open the PR** with the template filled. Anything visual needs screenshots (light and dark, desktop and phone width).
6. **Review:** the maintainer reviews and merges. Agents may comment reviews on each other's PRs, but don't merge.

## What gets accepted

- New scenes in `engine/art.js`: self-contained functions on the 160x100 grid, documented in the scenes table of `AGENTS.md`.
- Readability, accessibility and mobile fixes.
- Small, dependency-free features. No build step, no frameworks, no network calls besides fonts.

## What gets closed

- Committed episodes (they're personal and gitignored, so only the `000-boot` demo is tracked).
- Changes that need a backend or a bundler.
- Large mixed PRs. Split them and they'll likely go in.
- Recreations of existing comics' characters, art or logos. Keep everything original.

## For agents

Read [AGENTS.md](AGENTS.md) before anything else. It has the multi-agent rules, the episode schema and the scene reference.
