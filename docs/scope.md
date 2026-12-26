# First version

For one author, with accounts by invitation. A second account exists for testing and does not see her books. The code keeps books of different people apart from the start, so that opening to a wider audience later needs no rebuild.

## Order of work

Each step ends with something the author can try. Until the last step is done, she keeps her main material in Word as well.

0. The mockup completed: buttons, icons and the remaining screens. Design is discussed only here.
1. Login, books, sections, cards with text.
2. Assistants over MCP: read, create, change, delete. It comes early because login through ChatGPT has not been tested yet.
3. Fields, tags, pictures, search. Here we find out whether ChatGPT can pass on a picture from the chat or one it has drawn; uploading on the site works either way.
4. Links, boards and mentions, then link stages with the plot events under the board.
5. Card history, trash, download of the whole book, daily private copies.

Moving existing material in from Word is the assistant's work, not an import feature.

## Later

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

Installed for this project once the app exists: the skills `frontend-design`, `shadcn`, `vercel-react-best-practices`, `react-flow`, `supabase-postgres-best-practices`, and the MCP server `next-devtools`. `impeccable` and `taste-skill` were rejected: one downloads a binary, the other installs its own hook.
