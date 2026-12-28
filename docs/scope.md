# First version

For one author, with accounts by invitation. A second account exists for testing and does not see her books. The code keeps books of different people apart from the start, so that opening to a wider audience later needs no rebuild.

## Order of work

The tickets under [the spec](https://github.com/mrkotbest/willowia/issues/2) hold the work and what blocks what. Each ends with something the author can try. Until the last one is done, she keeps her main material in Word as well.

Four choices shaped that order:

- **The mockup is completed first**, and design is discussed only there. The foundation, login and the ChatGPT connection do not wait for it.
- **Signing in through ChatGPT comes before the interface**, because it is the largest unknown. If it fails, little has been built on it.
- **Trash and history come before assistants touch cards**, because an assistant edits without asking.
- **Daily private copies can start as soon as pictures exist**, and must run before the author moves her material in.

Tickets #3 to #6 and #25 are built one at a time with `/implement`, because each needs a person. The rest runs with `/implement-spec`, except #13 and #23: the private copy needs the live site and a private repository, and accepting is the author's.

Moving existing material in from Word is the assistant's work, not an import feature.

## Later

- Boards as a full construction kit: shapes and notes of their own, groups, frames, more kinds of lines and layouts
- Who knows which secret, and when the reader learns it
- Shared access to a book
- Chapters written in Willowia
- Listing in the ChatGPT plugin directory
- A domain of our own; until then the free Vercel address

## Working offline

Not planned: synchronising changes would complicate everything else.

## Repository

- Public, `mrkotbest/willowia`, without a licence for now: the code can be read but not reused. MIT and AGPL-3.0 were considered; the choice waits until the product's future is clear.
- README and description in English.
- Dependabot weekly, updates grouped into one pull request.
- Checks and tests run on every pull request; `main` is protected.
- Issue and pull request templates.

## Development tools

Installed for this project, with their sources in `docs/agents/skills.md`: the skills `frontend-design`, `shadcn`, `vercel-react-best-practices`, `react-flow`, `supabase-postgres-best-practices`, the other skills of Vercel and Next.js, and the MCP server `next-devtools`. `impeccable` and `taste-skill` were rejected: one downloads a binary, the other installs its own hook.
