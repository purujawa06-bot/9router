# AGENTS.md — repo-level working rules

## Release process (manual, via Actions)

- NEVER create or push git tags (`v*`) automatically. Commits go to `master`
  only; releases are cut via Actions > Release > Run workflow
  (`.github/workflows/release.yml` — the only release workflow), which in
  one run creates the tag + GitHub Release with AI-written bilingual notes,
  then publishes `@rikipurpur/9router` to npm and the Docker image to
  GHCR — so a Release run IS the release.
- Version bumps (`package.json`, `cli/package.json`) only when explicitly
  asked; keep both files in sync. `release.yml` reads the version from
  `cli/package.json` and refuses to run if the tag already exists.
- npm scope is `@rikipurpur/9router` (token owner `rikipurpur`). GitHub/GHCR
  refs stay `purujawa06-bot/9router`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
