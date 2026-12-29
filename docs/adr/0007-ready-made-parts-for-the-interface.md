# Ready-made parts for the interface

The site is built with the parts of the mockup the author approved:

- **Tailwind CSS 4** for styles, with the colours of `docs/design.md` as its variables. Next.js takes it in through `@tailwindcss/turbopack`.
- **shadcn/ui on Base UI** (`@base-ui/react`) for dialogs, menus, lists and fields. Its components are copied into the repository, where they are ours to change. It brings `class-variance-authority`, `cn` and `cmdk` along; `tw-animate-css` stays out, because a transition between the states Base UI marks does the same without a package.
- **`lucide-react`** for icons, free to use under the ISC licence. `docs/design.md` names each icon that is used.
- **React Flow** (`@xyflow/react`) for boards.
- **Tiptap** (`@tiptap/core`, `pm`, `react`, `starter-kit`, `extension-mention`, `suggestion`) with `@tiptap/markdown` for writing, and `@floating-ui/dom` to place the list of cards after `@`.
- **The same `@tiptap/markdown` for reading.** It needs no browser, so the server reads the text, and a card that is only read does not load the editor.
- **`fflate`** for the archive of a book.

Rejected:

- **Styles and dialogs of our own**: fewer packages, but focus, Escape, screen readers and small screens have to be solved again for every window.
- **A second reader of Markdown**, such as `marked` alone: the rules for mentions, HTML and links would stand in two places, and a text could read one way and open for writing another.
- **Vite**: the mockup runs on it, the site stays on Next.js.

## What a text may hold

Texts are Markdown. The editor offers bold, italic and two kinds of lists; a heading is the name of the text itself. Anything else that an assistant or a paste brings in, such as a table, a dividing line, a link or the box of a list with ticks, is shown and kept as the words it was written in. The same holds for HTML: it never becomes part of the page, and it never disappears.

A backslash before a sign is Markdown's own way to say that the sign is a word, so it is not shown, except in what is kept as it was written, such as a quote or a table. Words that would be read as markup, such as a line of dialogue that begins with a hyphen, are stored with one. Only the paragraph or the list that needs it gets any, and the others too only where one of them would take in those after it. Keeping every backslash in sight was tried and rejected: `- Hello` typed by the author came back as `\- Hello`.

A text is read at every opening of its card, and some would keep the parser busy for seconds or minutes: from every sign of emphasis that is never closed it looks through the rest of the text. So what a text cannot hold anyway is not looked for, such as mail addresses, the lines that continue a heading, and what stands inside quotes and tables. The rest is counted while it is done, and a text that goes past the limit is shown as plain words. The count decides and not the time, so a text is read, or is not, the same way on every machine. An estimate made before the reading was tried twice and rejected, as it has to know the rules of the parser as well as the parser does. It refused ordinary dialogue, where 354 lines in one paragraph lost their bold, and let through a text that took 22 seconds. Now the longest text of such lines is read in less than half a second, and the slowest of 2,700 texts of signs drawn by lot took a little over two. Given up is a text with about a thousand signs in one paragraph that begin emphasis which never ends.

What is copied from a page or a document comes as its words with their bold, italic and lists. The address behind a link and the pictures do not come along, and each row of a table becomes a line, with the paragraphs of a cell joined by spaces and the caption, if there is one, as a line before the rows.

## The code of the mockup

The mockup stays private, because it holds the author's book. A part of its code may be carried over when it fits: it is then read like new code, brought to `docs/code-style.md`, and searched for the author's names before it is committed. Its storage is not carried over, since it keeps the books in the browser.
