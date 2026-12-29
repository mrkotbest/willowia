# Willowia

A workspace for everything around a novel: its characters, plot, world, terms and notes. In Russian and English.

**Status:** just started. At <https://willowia.vercel.app> an invited author signs in, keeps books on a shelf, sets up the sections in them, writes cards there and takes back what she has deleted, and ChatGPT and Claude Code can list, read and add books for her; the rest of what follows is designed, not built yet.

## What it will do

- **Cards** for anything worth keeping track of, in sections the author sets up
- **Links** between any two cards, which can change as the story goes on
- **Boards** that show cards and their links, at any point of the plot
- **Assistants:** ChatGPT, Claude and other AI agents can read and edit a book over MCP

The manuscript itself stays where the author writes it.

## Running it

You need Node.js 24 and nothing else: no Docker, no accounts, no passwords.

```
npm ci
npm run dev
```

Then open the address it prints, usually <http://localhost:3000>. To sign in, enter any address that ends with `@invited.test`: on your computer a small stand-in answers instead of the real login. The first start takes a little longer, because it sets up a Postgres database inside the project folder. It lives in `.postgres/`, which git ignores; delete that folder to start over.

`npm run check` runs everything a pull request must pass: formatting, types, tests, a build and browser tests. The browsers for the last step are installed once:

```
npx playwright install chromium webkit
```

Every git worktree has its own database, so a new one needs only `npm ci` and `npm run dev`, and no settings to copy. On Windows, use a terminal without administrator rights and a folder path in Latin letters: Postgres refuses to start otherwise.

## Documents

- [Glossary](GLOSSARY.md): what the words mean here
- [Spec](https://github.com/mrkotbest/willowia/issues/2): what the first version does, with its tickets
- [Scope](docs/scope.md): what shaped the order of work, and what comes later
- [Design](docs/design.md): how it looks and behaves
- [Decisions](docs/adr): what was chosen, and what was rejected
- [Code style](docs/code-style.md): how the code is written
- [Going online](docs/setup.md): the accounts and settings behind the public address

## Licence

There is no licence yet: you can read the code, but not reuse it.
