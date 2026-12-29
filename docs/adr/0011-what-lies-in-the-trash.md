# What lies in the trash

A deleted book, section, card or text stays in its table and gets the time in `removed_at`. `docs/design.md` says what the author sees of it. This is how it works.

**Only what was deleted carries the time.** What it holds goes along without one: a card is out of sight when it, its section or its book has the time. So a section comes back with exactly what it held when it went, and a card deleted before it stays apart, with its own row and its own days. A card taken back out of a deleted section brings the section along. The others it had taken with it then get its time, and so a row each and the days that were left.

**A later kind of thing joins in one of two ways.** A part of a card, such as a field or a picture, names its card and goes with it (`on delete cascade`); it needs nothing for the trash. A thing with a row of its own, such as a link or a board, gets the column `removed_at` and is added in these places: to the tables that are purged (`src/operations/purge.ts`), to what the trash reads (`listTrash` in `src/operations/trash.ts`), and to its kinds (`src/books/trash.ts`). A test refuses a table with the column that nobody purges. Once the kind is there, the compiler asks for the rest: how it is deleted and taken back on the site (`src/app/trash/removable.ts`), and its icon and second line in the list (`src/app/trash/trash-row.tsx`). A link asks for both its cards: it is out of sight while one of them is, without a time of its own.

**Whatever reads or writes asks for things that are there.** The operations that find a book, a section or a card refuse one in the trash as if it did not exist. Only deleting and taking back do not, as long as the book is there: asked for the second time they change nothing and answer as they did at first, because whoever asks again had no answer or an old page, and would otherwise read "Not saved" about what is done. The places in a list are kept: moving a card counts those in the trash too, so that one that comes back stands among its old neighbours.

**The words of a card are the exception**, as those of a removed text are in [0009](0009-how-a-card-is-saved.md). They can still be on their way, from the page that has just deleted the card or from another window, and are kept with it in the trash. Refused, they would stand under "Not saved" on every page for good.

**After thirty days things go for good.** Vercel asks for `/purge` once a day, at an hour in the night, on the site only and not on previews. The address is open to everyone and needs no secret: it takes only what has had its time, at whatever hour and however often it is asked, and tells nothing. So a call that comes twice does no harm, and one that Vercel leaves out is made up for on the next day. Until then the thing lies in the trash with "disappears tomorrow" and can still be taken back. The purge does not take the book first, as other writes do, so a thing can go while it is being taken back; taking back then says that it is not there.

**A page is left before it is read again.** An action of Next.js brings the open page along with its answer, and the page of a thing just deleted would say that nothing is there. So deleting answers alone; the page moves on to the section, to the first section or to the shelf, and is read after that. The new page stands in the history in the place of the old one, and Back does not lead to where nothing is. The settings open over a page are a step of their own ([0010](0010-the-address-changes-without-nextjs.md)), so when something is deleted there, that step is taken back first. After a section they stay open and become a step of the new page once it has come: Back closes them there, and closed or turned to another pane while it is on its way they stay so.

Other steps to the page of a deleted thing stay in the history, and the page says that nothing is there: one from an earlier visit; one that lies ahead, since a browser takes no such step away, unless the settings have taken its place on the new page; and the one behind if the page was loaded again with the settings open, since it then no longer knows that they are a step of its own.

Two more things are left as they are while the new page is on its way, a fraction of a second in which nothing is lost by them. Settings opened then close when it comes, and Back leads to the old page. And Back to the very page that is coming finds the settings open there.

**An address of a thing in the trash says that nothing is there**, with the status 404. Next.js keeps such a page until the address changes, whatever is read again. So the page tries once more whenever the trash of the book has changed, and the thing shows as soon as it is taken back, here or in another window.

Rejected:

- **A time on everything that goes**, on a section and on each of its cards: a card deleted before the section could not be told from one deleted with it.
- **A table of its own for the trash**, into which rows are moved: every link to a card would have to be moved and put back, for each kind of thing anew.
- **Views without the trash** in place of the tables: Kysely would need both under two names, and a moved card has to be counted among those in the trash anyway.
- **To purge when the author opens the trash or the shelf**: what an author deletes and never looks at again would stay for ever, though the page about privacy promises that it goes.
- **`pg_cron`**: Neon lets a database sleep when nobody uses it, and nothing runs in it then.
- **A secret for `/purge`** (`CRON_SECRET`): a person would have to make one and keep it, and it would guard nothing.
