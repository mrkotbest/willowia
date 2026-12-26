# Willowia

Use the terms of `GLOSSARY.md` in code, interface and tickets. Before changing the data model, hosting or the way assistants connect, read `docs/adr/`.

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

The site and the MCP endpoint call the same operations. A new operation on a book ships through both, and its MCP description is written for an assistant that knows only this one tool.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one glossary and one set of ADRs at the root. See `docs/agents/domain.md`.
