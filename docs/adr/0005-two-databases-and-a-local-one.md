# Two databases online, a local one for work

A Neon branch copies the data of its parent, so a preview branched off production would carry the author's book. There are therefore two Neon databases. `willowia-production` is connected to Vercel's production environment only. `willowia-previews` holds nothing private and gives every preview a branch of its own. No preview is ever given a password that opens production. As a second guard, the migration step refuses to run for production from any branch but `main`.

Both are created from Vercel, so nobody copies a password by hand. The price: removing the Neon integration from Vercel deletes both. Until the daily private copy exists, the author's main material stays in Word.

Work and tests on a computer use neither. The package `embedded-postgres` runs a real Postgres 18, the version Neon gives a new database, in a folder of the worktree itself. It needs no Docker, account, network or secret, and worktrees cannot disturb one another.

Kysely runs the queries and applies migrations, which are plain SQL files named by time. It finds pending ones by name, so a migration merged late is still applied.

Rejected:

- **One database with an empty parent branch for previews**: free, but a single setting in a console would stand between previews and the book.
- **Production in a second Neon account**: survives the removal of the integration, but its password would be copied by hand.
- **Neon branches for tests**: need a secret and a network, and the free plan has ten.
- **PGlite**: allows one connection only, so edits at the same time cannot be tested.
- **Drizzle**: its stable version silently skips a migration that is older than the last one applied, which happens whenever tickets are built in parallel.
- **Prettier**: breaks parameters over lines and moves the body of a short `if`, both against `docs/code-style.md`. ESLint formats instead.
- **TypeScript 7**: the linter cannot read it yet.

`embedded-postgres` has one maintainer and calls every release a beta, so its version is fixed. If it is abandoned, only the script that starts the local database changes.
