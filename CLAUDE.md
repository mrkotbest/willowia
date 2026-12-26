# Willowia

Use the terms of `GLOSSARY.md` in code, interface and tickets. Before changing the data model, hosting or the way assistants connect, read `docs/adr/`.

Write code by `docs/code-style.md`.

Next.js is newer than your training: its documentation for the installed version is in `node_modules/next/dist/docs/`.

## Private material

The repository is public; the author's book is not. Her cards, names, pictures and texts stay in `private/`, which git ignores. Tests, demos, screenshots and tickets use invented characters.

## Git

- I commit, push, open pull requests and merge them myself, without asking.
- `main` changes only through a pull request. I merge one when its checks are green and `reviewer` has no open findings.

## Languages

- Interface text exists in Russian and English from the same change that introduces it.
- What the author writes is never translated.
- A new book's starting sections are named in the interface language.

## Two doors, one set of rules

The site and the MCP endpoint call the same operations. A new operation on a book ships through both, and its MCP description is written for an assistant that knows only this one tool. Two exceptions: until ticket #10 is done, what #7, #8, #9 and #26 build ships on the site only, because assistants must not touch a book before trash and history exist; and downloading a book stays on the site.

## Every screen

Works with a keyboard alone, including whatever can be dragged, and is checked at 374, 1180 and 2560 pixels in both themes.

## Data

Only `main` migrates the production database. Previews and tests use databases of their own, and a test that finds no database fails instead of being skipped.

## Going online

The site is published only by merging into `main`, and a preview only by pushing a branch. The skills `deploy-to-vercel` and `vercel-cli-with-tokens` describe other ways; do not use those here.

## Agent skills

### Installed skills

Where each one comes from and what was changed in it: `docs/agents/skills.md`.

### Issue tracker

Issues and specs live in GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one glossary and one set of ADRs at the root. See `docs/agents/domain.md`.
